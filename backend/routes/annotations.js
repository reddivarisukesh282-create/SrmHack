import express from "express";
const router = express.Router();
import crypto from "crypto";
import insforge from "../db.js";
import { authMiddleware, doctorMiddleware, companyMiddleware } from "../middleware/auth.js";

function hashAnnotation(data) {
  return "0x" + crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

function mapAnnotation(a) {
  return {
    ...a,
    _id: a.id,
    taskId: a.task_id,
    doctorAddress: a.doctor_address,
    annotationHash: a.annotation_hash,
    txHash: a.tx_hash,
    createdAt: a.created_at
  };
}

// POST /api/annotations - Submit annotation
router.post("/", authMiddleware, doctorMiddleware, async (req, res) => {
  try {
    const { taskId, annotations } = req.body;

    if (!taskId || !annotations || annotations.length === 0) {
      return res.status(400).json({ error: "Task ID and annotations required" });
    }

    const { data: task, error: taskError } = await insforge.from("tasks").select("*").eq("id", taskId).single();
    if (taskError || !task) return res.status(404).json({ error: "Task not found" });
    if (task.status === "completed") return res.status(400).json({ error: "Task already completed" });

    // Check existing
    const { data: existing } = await insforge
      .from("annotations")
      .select("id")
      .eq("task_id", taskId)
      .eq("doctor_address", req.user._id)
      .single();
      
    if (existing) {
      return res.status(400).json({ error: "Already submitted for this task" });
    }

    const annotationHash = hashAnnotation(annotations);

    const { data: annotation, error: insertError } = await insforge
      .from("annotations")
      .insert([{
        task_id: taskId,
        doctor_address: req.user._id,
        annotations: annotations,
        annotation_hash: annotationHash,
      }])
      .select()
      .single();
    
    if (insertError) throw insertError;

    const newCount = (task.annotation_count || 0) + 1;
    await insforge.from("tasks").update({ status: "in-progress", annotation_count: newCount }).eq("id", taskId);

    res.status(201).json({ annotation: mapAnnotation(annotation), annotationHash });
  } catch (err) {
    console.error("Submit annotation error:", err);
    res.status(500).json({ error: "Failed to submit annotation" });
  }
});

// GET /api/annotations/task/:taskId - Get annotations for a task
router.get("/task/:taskId", authMiddleware, async (req, res) => {
  try {
    const { data, error } = await insforge
      .from("annotations")
      .select("*")
      .eq("task_id", req.params.taskId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data.map(mapAnnotation));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch annotations" });
  }
});

// GET /api/annotations/doctor/me - Get annotations by current doctor
router.get("/doctor/me", authMiddleware, doctorMiddleware, async (req, res) => {
  try {
    // Support nested populate task mapping
    const { data, error } = await insforge
      .from("annotations")
      .select("*, tasks(*)")
      .eq("doctor_address", req.user._id)
      .order("created_at", { ascending: false });
      
    if (error) throw error;
    
    const transformed = data.map(a => {
        const mapped = mapAnnotation(a);
        if (a.tasks) {
           mapped.taskId = { 
               ...a.tasks, 
               _id: a.tasks.id, 
               imageUrl: a.tasks.image_url, 
               rewardDisplay: a.tasks.reward_display 
            }; 
        }
        return mapped;
    });
    
    res.json(transformed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch current doctor annotations" });
  }
});

// PATCH /api/annotations/:id/approve - Approve
router.patch("/:id/approve", authMiddleware, companyMiddleware, async (req, res) => {
  try {
    const { data: annotation, error: annError } = await insforge.from("annotations").select("*").eq("id", req.params.id).single();
    if (annError || !annotation) return res.status(404).json({ error: "Annotation not found" });

    const { data: task } = await insforge.from("tasks").select("*").eq("id", annotation.task_id).single();

    const { data: updatedAnn } = await insforge.from("annotations").update({ status: "approved" }).eq("id", annotation.id).select().single();
    await insforge.from("tasks").update({ status: "completed" }).eq("id", annotation.task_id);

    // Update doctor rep
    const { data: doc } = await insforge.from("users").select("*").eq("id", annotation.doctor_address).single();
    if (doc) {
      await insforge.from("users").update({
        rep_completed: doc.rep_completed + 1,
        rep_score: doc.rep_score + 5
      }).eq("id", doc.id);
    }

    res.json(mapAnnotation(updatedAnn));
  } catch (err) {
    console.error("Approve error:", err);
    res.status(500).json({ error: "Failed to approve annotation" });
  }
});

// PATCH /api/annotations/:id/reject - Reject
router.patch("/:id/reject", authMiddleware, companyMiddleware, async (req, res) => {
  try {
    const { feedback } = req.body;

    const { data: annotation, error: annError } = await insforge.from("annotations").select("*").eq("id", req.params.id).single();
    if (annError || !annotation) return res.status(404).json({ error: "Annotation not found" });

    const { data: task } = await insforge.from("tasks").select("*").eq("id", annotation.task_id).single();

    const { data: updatedAnn } = await insforge.from("annotations").update({ status: "rejected", feedback: feedback || "" }).eq("id", annotation.id).select().single();

    const newCount = Math.max(0, (task.annotation_count || 0) - 1);
    await insforge.from("tasks").update({ status: "open", annotation_count: newCount }).eq("id", annotation.task_id);

    // Penalize doctor rep
    const { data: doc } = await insforge.from("users").select("*").eq("id", annotation.doctor_address).single();
    if (doc) {
      await insforge.from("users").update({
        rep_rejected: doc.rep_rejected + 1,
        rep_score: doc.rep_score - 3
      }).eq("id", doc.id);
    }

    res.json(mapAnnotation(updatedAnn));
  } catch (err) {
    res.status(500).json({ error: "Failed to reject annotation" });
  }
});

export default router;

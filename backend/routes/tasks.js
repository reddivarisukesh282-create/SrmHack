import express from "express";
const router = express.Router();
import insforge from "../db.js";
import { authMiddleware, companyMiddleware, doctorMiddleware } from "../middleware/auth.js";

// Convert InsForge snake_case task to Mongoose camelCase format expected by frontend
function mapTask(t) {
  return {
    ...t,
    _id: t.id,
    imageUrl: t.image_url,
    imageHash: t.image_hash,
    rewardDisplay: t.reward_display,
    createdBy: t.created_by,
    assignedTo: t.assigned_to,
    onChainTaskId: t.on_chain_task_id,
    annotationCount: t.annotation_count,
    createdAt: t.created_at
  };
}

// GET /api/tasks - List all tasks
router.get("/", async (req, res) => {
  try {
    const { status, category } = req.query;
    let query = insforge.from("tasks").select("*").order("created_at", { ascending: false });
    
    if (status) query = query.eq("status", status);
    if (category) query = query.eq("category", category);

    const { data: tasks, error } = await query;
    if (error) throw error;

    res.json(tasks.map(mapTask));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// GET /api/tasks/doctor/tasks - List tasks created by current doctor
router.get("/doctor/tasks", authMiddleware, doctorMiddleware, async (req, res) => {
  try {
    const { data: tasks, error } = await insforge
      .from("tasks")
      .select("*")
      .eq("created_by", req.user._id)
      .order("created_at", { ascending: false });
      
    if (error) throw error;
    res.json(tasks.map(mapTask));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch doctor tasks" });
  }
});

// GET /api/tasks/:id - Get task details
router.get("/:id", async (req, res) => {
  try {
    const { data: task, error } = await insforge
      .from("tasks")
      .select("*")
      .eq("id", req.params.id)
      .single();
      
    if (error || !task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(mapTask(task));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch task" });
  }
});

// POST /api/tasks - Create task (doctor only)
router.post("/", authMiddleware, doctorMiddleware, async (req, res) => {
  try {
    const { title, description, imageUrl, reward, rewardDisplay, category, imageHash, onChainTaskId } = req.body;

    const { data: task, error } = await insforge
      .from("tasks")
      .insert([{
        title,
        description,
        image_url: imageUrl,
        reward: reward || "0",
        reward_display: rewardDisplay || "Waitlist Priority",
        category: category || "xray",
        image_hash: imageHash || "",
        on_chain_task_id: onChainTaskId || null,
        created_by: req.user._id,
      }])
      .select()
      .single();

    if (error) throw error;
    
    console.log(`📋 Doctor uploaded Task: ${title}`);
    res.status(201).json(mapTask(task));
  } catch (err) {
    console.error("Create task error:", err);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PATCH /api/tasks/:id - Update task
router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    // Mapping camelCase to snake_case for the update
    const updateData = {};
    if (req.body.status) updateData.status = req.body.status;
    if (req.body.annotationCount !== undefined) updateData.annotation_count = req.body.annotationCount;
    // ...other fields if needed...

    const { data: task, error } = await insforge
      .from("tasks")
      .update(updateData)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(mapTask(task));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// DELETE /api/tasks/:id - Delete task
router.delete("/:id", authMiddleware, doctorMiddleware, async (req, res) => {
  try {
    const { data: task, error: findError } = await insforge
      .from("tasks")
      .select("id")
      .eq("id", req.params.id)
      .eq("created_by", req.user._id)
      .single();
      
    if (findError || !task) return res.status(404).json({ error: "Task not found or forbidden" });
    
    const { error: deleteError } = await insforge
      .from("tasks")
      .delete()
      .eq("id", req.params.id);

    if (deleteError) throw deleteError;
    
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;

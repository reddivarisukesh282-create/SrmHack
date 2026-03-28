import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Stage, Layer, Rect, Image as KonvaImage, Text, Group } from "react-konva";
import { useWallet } from "../context/AuthContext";
import { api } from "../utils/api";

const LABELS = [
  { value: "tumor", label: "Tumor", color: "#ef4444" },
  { value: "fracture", label: "Fracture", color: "#f59e0b" },
  { value: "lesion", label: "Lesion", color: "#8b5cf6" },
  { value: "normal", label: "Normal", color: "#10b981" },
  { value: "inflammation", label: "Inflammation", color: "#ec4899" },
  { value: "other", label: "Other", color: "#06b6d4" },
];

export default function AnnotatePage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user, isConnected, isConnecting } = useWallet();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [boxes, setBoxes] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [newBox, setNewBox] = useState(null);
  const [selectedBox, setSelectedBox] = useState(null);
  const [currentLabel, setCurrentLabel] = useState("tumor");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const containerRef = useRef(null);
  const stageRef = useRef(null);

  // Load task
  useEffect(() => {
    const loadTask = async () => {
      try {
        const data = await api.getTask(taskId);
        setTask(data);
      } catch (err) {
        console.error("Failed to load task:", err);
      }
      setLoading(false);
    };
    loadTask();
  }, [taskId]);

  // Load image
  useEffect(() => {
    if (!task?.imageUrl) return;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      // Calculate stage size to fit container while maintaining aspect ratio
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const scale = containerWidth / img.width;
        const height = Math.min(img.height * scale, 700);
        const width = Math.min(containerWidth, img.width * (height / img.height));
        setStageSize({ width, height });
      }
    };
    img.src = task.imageUrl;
  }, [task]);

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && image) {
        const containerWidth = containerRef.current.offsetWidth;
        const scale = containerWidth / image.width;
        const height = Math.min(image.height * scale, 700);
        setStageSize({ width: containerWidth, height });
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [image]);

  // Drawing handlers
  const handleMouseDown = useCallback((e) => {
    const isStage = e.target === e.target.getStage();
    const isImage = e.target.name() === 'backgroundImage';

    if (!isStage && !isImage) {
      // Clicked on a shape, not the stage or background image
      return;
    }
    setSelectedBox(null);
    const pos = e.target.getStage().getPointerPosition();
    setIsDrawing(true);
    setNewBox({
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0,
    });
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDrawing || !newBox) return;
      const stage = e.target.getStage();
      const pos = stage.getPointerPosition();
      setNewBox({
        ...newBox,
        width: pos.x - newBox.x,
        height: pos.y - newBox.y,
      });
    },
    [isDrawing, newBox]
  );

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !newBox) return;
    setIsDrawing(false);

    // Only add if box is large enough
    if (Math.abs(newBox.width) > 10 && Math.abs(newBox.height) > 10) {
      // Normalize negative width/height
      const normalized = {
        x: newBox.width < 0 ? newBox.x + newBox.width : newBox.x,
        y: newBox.height < 0 ? newBox.y + newBox.height : newBox.y,
        width: Math.abs(newBox.width),
        height: Math.abs(newBox.height),
        label: currentLabel,
        color: LABELS.find((l) => l.value === currentLabel)?.color || "#06b6d4",
        id: `box-${Date.now()}`,
      };
      setBoxes((prev) => [...prev, normalized]);
    }
    setNewBox(null);
  }, [isDrawing, newBox, currentLabel]);

  const deleteBox = (id) => {
    setBoxes((prev) => prev.filter((b) => b.id !== id));
    setSelectedBox(null);
  };

  const updateBoxLabel = (id, labelValue) => {
    const color = LABELS.find((l) => l.value === labelValue)?.color || "#06b6d4";
    setBoxes((prev) => prev.map((b) => (b.id === id ? { ...b, label: labelValue, color } : b)));
  };

  // Submit
  const handleSubmit = async () => {
    if (boxes.length === 0) {
      alert("Please draw at least one annotation");
      return;
    }

    setSubmitting(true);
    try {
      // Convert pixel coordinates to relative (0-1) for storage
      const relativeBoxes = boxes.map((b) => ({
        x: b.x / stageSize.width,
        y: b.y / stageSize.height,
        width: b.width / stageSize.width,
        height: b.height / stageSize.height,
        label: b.label,
        color: b.color,
        id: b.id,
      }));

      await api.submitAnnotation(
        { taskId, annotations: relativeBoxes }
      );

      setSubmitted(true);
    } catch (err) {
      alert(err.message || "Failed to submit annotation");
    }
    setSubmitting(false);
  };

  if (isConnecting) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "#64748b", fontSize: "1.2rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}>
           ⏳ Verifying Doctor Credentials...
        </div>
      </div>
    );
  }

  if (!isConnected || user?.role !== "doctor" || !user?.isVerified) {
    return (
       <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", maxWidth: 450 }}>
          <div style={{ fontSize: "4rem", marginBottom: 24 }}>🛡️</div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 12 }}>Access Denied</h2>
          <p style={{ color: "#94a3b8", marginBottom: 28 }}>Only verified doctors can annotate medical scans.</p>
          <button onClick={() => navigate("/")} className="btn-primary" style={{ padding: "14px 32px" }}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "40px 24px" }}>
        <div className="skeleton" style={{ height: 40, width: 300, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 600 }} />
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="glass-card animate-fade-in" style={{ padding: "60px 40px", textAlign: "center", maxWidth: 500 }}>
          <div style={{ fontSize: "4rem", marginBottom: 24 }}>✅</div>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 12 }}>
            <span className="gradient-text">Annotation Submitted!</span>
          </h2>
          <p style={{ color: "#94a3b8", marginBottom: 12 }}>
            Your annotation with <strong style={{ color: "#e2e8f0" }}>{boxes.length} regions</strong> has been submitted for review.
          </p>
          <p style={{ color: "#64748b", marginBottom: 32, fontSize: "0.9rem" }}>
            You'll be paid automatically when the admin approves your work.
          </p>
          <button onClick={() => navigate("/doctor")} className="btn-primary" style={{ padding: "14px 32px" }}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px" }}>
      {/* Header */}
      <div className="animate-fade-in" style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <button
            onClick={() => navigate("/doctor")}
            style={{ background: "none", border: "none", color: "#3b82f6", cursor: "pointer", fontSize: "0.9rem", marginBottom: 8, fontWeight: 600 }}
          >
            ← Back to Dashboard
          </button>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>{task?.title}</h1>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginTop: 4 }}>{task?.description}</p>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span
            style={{
              padding: "8px 16px",
              borderRadius: 10,
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.2)",
              color: "#10b981",
              fontWeight: 700,
              fontSize: "0.9rem",
            }}
          >
            💰 {task?.rewardDisplay || "0.1 MATIC"}
          </span>
          <button
            onClick={handleSubmit}
            disabled={submitting || boxes.length === 0}
            className="btn-success"
            style={{
              padding: "12px 28px",
              opacity: boxes.length === 0 ? 0.5 : 1,
            }}
          >
            {submitting ? "Submitting..." : `Submit (${boxes.length} regions)`}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {/* Canvas */}
        <div ref={containerRef} style={{ flex: 1, minWidth: 500 }}>
          <div
            className="glass-card"
            style={{
              overflow: "hidden",
              position: "relative",
              cursor: "crosshair",
            }}
          >
            {/* Toolbar */}
            <div
              style={{
                padding: "12px 16px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600, marginRight: 8 }}>LABEL:</span>
              {LABELS.map((label) => (
                <button
                  key={label.value}
                  onClick={() => setCurrentLabel(label.value)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: `2px solid ${currentLabel === label.value ? label.color : "transparent"}`,
                    background: currentLabel === label.value ? `${label.color}20` : "rgba(255,255,255,0.05)",
                    color: label.color,
                    cursor: "pointer",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: label.color }} />
                  {label.label}
                </button>
              ))}
            </div>

            {/* Canvas Stage */}
            <Stage
              ref={stageRef}
              width={stageSize.width}
              height={stageSize.height}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
            >
              <Layer>
                {/* Medical Image */}
                {image && (
                  <KonvaImage
                    image={image}
                    width={stageSize.width}
                    height={stageSize.height}
                    name="backgroundImage"
                  />
                )}

                {/* Existing Boxes */}
                {boxes.map((box) => (
                  <Group key={box.id}>
                    <Rect
                      x={box.x}
                      y={box.y}
                      width={box.width}
                      height={box.height}
                      stroke={box.color}
                      strokeWidth={selectedBox === box.id ? 3 : 2}
                      fill={`${box.color}15`}
                      cornerRadius={4}
                      onClick={() => setSelectedBox(box.id)}
                      onTap={() => setSelectedBox(box.id)}
                    />
                    {/* Label Tag */}
                    <Rect
                      x={box.x}
                      y={box.y - 22}
                      width={box.label.length * 9 + 16}
                      height={22}
                      fill={box.color}
                      cornerRadius={[4, 4, 0, 0]}
                    />
                    <Text
                      x={box.x + 8}
                      y={box.y - 18}
                      text={box.label.toUpperCase()}
                      fontSize={11}
                      fontStyle="bold"
                      fill="#fff"
                    />
                  </Group>
                ))}

                {/* Currently Drawing Box */}
                {isDrawing && newBox && (
                  <Rect
                    x={newBox.width < 0 ? newBox.x + newBox.width : newBox.x}
                    y={newBox.height < 0 ? newBox.y + newBox.height : newBox.y}
                    width={Math.abs(newBox.width)}
                    height={Math.abs(newBox.height)}
                    stroke={LABELS.find((l) => l.value === currentLabel)?.color || "#ef4444"}
                    strokeWidth={2}
                    dash={[8, 4]}
                    fill={`${LABELS.find((l) => l.value === currentLabel)?.color || "#ef4444"}10`}
                  />
                )}
              </Layer>
            </Stage>

            {/* Info Bar */}
            <div
              style={{
                padding: "10px 16px",
                borderTop: "1px solid rgba(255,255,255,0.06)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "0.8rem",
                color: "#64748b",
              }}
            >
              <span>Click and drag to draw bounding boxes</span>
              <span>{boxes.length} annotation{boxes.length !== 1 ? "s" : ""}</span>
            </div>
          </div>
        </div>

        {/* Sidebar - Annotations List */}
        <div style={{ width: 280, flexShrink: 0 }}>
          <div className="glass-card" style={{ position: "sticky", top: 92 }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Annotations ({boxes.length})</h3>
            </div>

            <div style={{ maxHeight: 500, overflowY: "auto", padding: "8px" }}>
              {boxes.length === 0 ? (
                <div style={{ padding: "32px 16px", textAlign: "center" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 8 }}>✏️</div>
                  <p style={{ color: "#64748b", fontSize: "0.85rem" }}>Draw bounding boxes on the image to annotate regions.</p>
                </div>
              ) : (
                boxes.map((box, i) => (
                  <div
                    key={box.id}
                    style={{
                      padding: "12px",
                      borderRadius: 10,
                      marginBottom: 6,
                      background: selectedBox === box.id ? "rgba(59,130,246,0.1)" : "transparent",
                      border: `1px solid ${selectedBox === box.id ? "rgba(59,130,246,0.3)" : "transparent"}`,
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onClick={() => setSelectedBox(box.id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: box.color }} />
                        <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>Region {i + 1}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteBox(box.id);
                        }}
                        style={{
                          background: "rgba(239,68,68,0.1)",
                          border: "none",
                          color: "#ef4444",
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    <select
                      value={LABELS.some(l => l.value === box.label) ? box.label : "other"}
                      onChange={(e) => updateBoxLabel(box.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        width: "100%",
                        padding: "6px 10px",
                        borderRadius: 6,
                        background: "var(--color-dark-700)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#e2e8f0",
                        fontSize: "0.8rem",
                        cursor: "pointer",
                        outline: "none",
                      }}
                    >
                      {LABELS.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>

                    {(!LABELS.some(l => l.value === box.label) || box.label === "other") && (
                      <input
                        type="text"
                        placeholder="Describe the issue..."
                        value={box.label === "other" ? "" : box.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBoxes((prev) => prev.map((b) => (b.id === box.id ? { ...b, label: val || "other" } : b)));
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          marginTop: 8,
                          width: "100%",
                          padding: "6px 10px",
                          borderRadius: 6,
                          background: "var(--color-dark-800)",
                          border: "1px solid rgba(6, 182, 212, 0.4)",
                          color: "#e2e8f0",
                          fontSize: "0.8rem",
                          outline: "none",
                        }}
                      />
                    )}

                    <div style={{ marginTop: 6, fontSize: "0.7rem", color: "#475569" }}>
                      ({Math.round(box.x)}, {Math.round(box.y)}) — {Math.round(box.width)}×{Math.round(box.height)}
                    </div>
                  </div>
                ))
              )}
            </div>

            {boxes.length > 0 && (
              <div style={{ padding: "12px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <button
                  onClick={() => { setBoxes([]); setSelectedBox(null); }}
                  className="btn-secondary"
                  style={{ width: "100%", padding: "8px", fontSize: "0.85rem" }}
                >
                  Clear All
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

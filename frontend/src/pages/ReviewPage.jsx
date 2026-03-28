import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Stage, Layer, Rect, Image as KonvaImage, Text, Group } from "react-konva";
import { useWallet } from "../context/AuthContext";
import { api } from "../utils/api";

const LABEL_COLORS = {
  tumor: "#ef4444",
  fracture: "#f59e0b",
  lesion: "#8b5cf6",
  normal: "#10b981",
  inflammation: "#ec4899",
  other: "#06b6d4",
};

export default function ReviewPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user, isConnected, isConnecting } = useWallet();

  const [task, setTask] = useState(null);
  const [annotations, setAnnotations] = useState([]);
  const [selectedAnnotation, setSelectedAnnotation] = useState(null);
  const [image, setImage] = useState(null);
  const [stageSize, setStageSize] = useState({ width: 700, height: 500 });
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [taskData, annsData] = await Promise.all([
        api.getTask(taskId),
        api.getTaskAnnotations(taskId),
      ]);
      setTask(taskData);
      setAnnotations(annsData);
      if (annsData.length > 0) setSelectedAnnotation(annsData[0]);
    } catch (err) {
      console.error("Failed to load:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  // Load image
  useEffect(() => {
    if (!task?.imageUrl) return;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      const maxW = 700;
      const scale = maxW / img.width;
      setStageSize({ width: maxW, height: img.height * scale });
    };
    img.src = task.imageUrl;
  }, [task]);

  const handleApprove = async (annId) => {
    setProcessing(true);
    try {
      await api.approveAnnotation(annId, null);
      loadData();
    } catch (err) {
      console.error("Approve failed", err);
      alert("Failed to approve");
    }
    setProcessing(false);
  };

  const handleReject = async (annId) => {
    const feedback = prompt("Rejection feedback (optional):");
    setProcessing(true);
    try {
      await api.rejectAnnotation(annId, feedback || "");
      loadData();
    } catch (err) {
      console.error("Reject failed", err);
      alert("Failed to reject");
    }
    setProcessing(false);
  };

  if (isConnecting) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "#64748b", fontSize: "1.2rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}>
           ⏳ Verifying Company Credentials...
        </div>
      </div>
    );
  }

  if (!isConnected || user?.role !== "company") {
    return (
       <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", maxWidth: 450 }}>
          <div style={{ fontSize: "4rem", marginBottom: 24 }}>🔒</div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 12 }}>Access Denied</h2>
          <p style={{ color: "#94a3b8", marginBottom: 28 }}>Only authorized <strong>Company</strong> accounts can review the medical consensus marketplace.</p>
          <button onClick={() => navigate("/")} className="btn-primary" style={{ padding: "14px 32px" }}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "40px 24px" }}>
        <div className="skeleton" style={{ height: 40, width: 300, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 500 }} />
      </div>
    );
  }

  // Convert relative boxes to pixel coordinates
  const displayBoxes = selectedAnnotation?.annotations?.map((box) => ({
    ...box,
    x: box.x * stageSize.width,
    y: box.y * stageSize.height,
    width: box.width * stageSize.width,
    height: box.height * stageSize.height,
    color: LABEL_COLORS[box.label] || "#3b82f6",
  })) || [];

  // Consensus Calculation
  const calculateConsensus = () => {
    if (annotations.length === 0) return null;
    
    const counts = {};
    let total = 0;
    
    annotations.forEach(ann => {
        // We count unique labels per doctor to find "agreement"
        const uniqueLabels = new Set(ann.annotations?.map(a => a.label?.toLowerCase()));
        uniqueLabels.forEach(label => {
            counts[label] = (counts[label] || 0) + 1;
            total++;
        });
    });

    return Object.entries(counts)
        .map(([label, count]) => ({
            label,
            percentage: Math.round((count / annotations.length) * 100),
            count
        }))
        .sort((a, b) => b.percentage - a.percentage);
  };

  const consensusData = calculateConsensus();

  return (
    <div style={{ maxWidth: 1300, margin: "0 auto", padding: "24px" }}>
      {/* Header */}
      <div className="animate-fade-in" style={{ marginBottom: 24 }}>
        <button
          onClick={() => navigate("/company")}
          style={{ background: "none", border: "none", color: "#8b5cf6", cursor: "pointer", fontSize: "0.9rem", marginBottom: 8, fontWeight: 600 }}
        >
          ← Back to Marketplace
        </button>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>
          Review: <span className="gradient-text">{task?.title}</span>
        </h1>
        <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginTop: 4 }}>{annotations.length} submission(s)</p>
      </div>

      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        {/* Canvas Preview */}
        <div style={{ flex: 1, minWidth: 500 }}>
          <div className="glass-card" style={{ overflow: "hidden" }}>
            <Stage width={stageSize.width} height={stageSize.height}>
              <Layer>
                {image && <KonvaImage image={image} width={stageSize.width} height={stageSize.height} />}
                {displayBoxes.map((box, i) => (
                  <Group key={i}>
                    <Rect
                      x={box.x}
                      y={box.y}
                      width={box.width}
                      height={box.height}
                      stroke={box.color}
                      strokeWidth={2}
                      fill={`${box.color}20`}
                      cornerRadius={4}
                    />
                    <Rect
                      x={box.x}
                      y={box.y - 22}
                      width={(box.label?.length || 5) * 9 + 16}
                      height={22}
                      fill={box.color}
                      cornerRadius={[4, 4, 0, 0]}
                    />
                    <Text
                      x={box.x + 8}
                      y={box.y - 18}
                      text={(box.label || "unknown").toUpperCase()}
                      fontSize={11}
                      fontStyle="bold"
                      fill="#fff"
                    />
                  </Group>
                ))}
              </Layer>
            </Stage>
          </div>
        </div>

        {/* Submissions Sidebar */}
        <div style={{ width: 320, flexShrink: 0 }}>
          <div className="glass-card">
            <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>Submissions</h3>
            </div>

            <div style={{ maxHeight: 600, overflowY: "auto" }}>
              {annotations.map((ann) => (
                <div
                  key={ann._id}
                  onClick={() => setSelectedAnnotation(ann)}
                  style={{
                    padding: "16px 20px",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    cursor: "pointer",
                    background: selectedAnnotation?._id === ann._id ? "rgba(59,130,246,0.08)" : "transparent",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#e2e8f0" }}>
                      {ann.doctorAddress?.slice(0, 6)}...{ann.doctorAddress?.slice(-4)}
                    </span>
                    <span className={`badge badge-${ann.status}`}>{ann.status}</span>
                  </div>

                  <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                    {ann.annotations?.map((box, i) => (
                      <span
                        key={i}
                        style={{
                          padding: "2px 8px",
                          borderRadius: 4,
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          background: `${LABEL_COLORS[box.label] || "#3b82f6"}20`,
                          color: LABEL_COLORS[box.label] || "#3b82f6",
                        }}
                      >
                        {box.label}
                      </span>
                    ))}
                  </div>

                  <div style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: 12 }}>
                    {ann.annotations?.length || 0} regions • {new Date(ann.createdAt).toLocaleDateString()}
                  </div>

                  {ann.status === "pending" && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApprove(ann._id);
                        }}
                        disabled={processing}
                        className="btn-success"
                        style={{ flex: 1, padding: "8px", fontSize: "0.8rem" }}
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReject(ann._id);
                        }}
                        disabled={processing}
                        className="btn-danger"
                        style={{ flex: 1, padding: "8px", fontSize: "0.8rem" }}
                      >
                        ❌ Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Consensus AI Analytics Card */}
          {consensusData && consensusData.length > 0 && (
            <div className="glass-card" style={{ marginTop: 16, padding: "20px", border: "1px solid rgba(139,92,246,0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: "1.2rem" }}>🧬</span>
                <h3 style={{ fontWeight: 800, fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Consensus <span className="gradient-text" style={{ backgroundImage: "linear-gradient(135deg, #8b5cf6, #3b82f6)" }}>AI Analyzer</span>
                </h3>
              </div>
              
              <div style={{ display: "grid", gap: 14 }}>
                {consensusData.map((item, idx) => (
                  <div key={idx}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.85rem" }}>
                      <span style={{ fontWeight: 700, textTransform: "capitalize", color: "#e2e8f0" }}>{item.label}</span>
                      <span style={{ fontWeight: 800, color: item.percentage > 50 ? "#10b981" : "#94a3b8" }}>{item.percentage}% Confidence</span>
                    </div>
                    <div style={{ height: 8, width: "100%", background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" }}>
                       <div 
                         style={{ 
                            height: "100%", 
                            width: `${item.percentage}%`, 
                            background: `linear-gradient(90deg, ${LABEL_COLORS[item.label] || "#3b82f6"}, ${LABEL_COLORS[item.label] || "#3b82f6"}aa)`,
                            boxShadow: `0 0 10px ${LABEL_COLORS[item.label] || "#3b82f6"}50`,
                            transition: "width 1s ease-out"
                         }} 
                       />
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: 4 }}>
                       Agreed upon by {item.count} out of {annotations.length} specialists
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                 <p style={{ fontSize: "0.75rem", color: "#94a3b8", lineHeight: 1.5, fontStyle: "italic" }}>
                    "The high degree of consensus indicates a {consensusData[0]?.percentage}% probability of {consensusData[0]?.label}. Ideal for AI training data."
                 </p>
              </div>
            </div>
          )}

          {/* Annotation Hash Info */}
          {selectedAnnotation && (
            <div className="glass-card" style={{ marginTop: 16, padding: "16px 20px" }}>
              <h4 style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: 8, color: "#64748b" }}>
                🔗 On-Chain Reference
              </h4>
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 8,
                  background: "var(--color-dark-700)",
                  fontSize: "0.75rem",
                  fontFamily: "monospace",
                  color: "#94a3b8",
                  wordBreak: "break-all",
                }}
              >
                {selectedAnnotation.annotationHash || "Hash not generated"}
              </div>
              {selectedAnnotation.txHash && (
                <div style={{ marginTop: 8 }}>
                  <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Tx: </span>
                  <span style={{ fontSize: "0.75rem", fontFamily: "monospace", color: "#10b981" }}>
                    {selectedAnnotation.txHash}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

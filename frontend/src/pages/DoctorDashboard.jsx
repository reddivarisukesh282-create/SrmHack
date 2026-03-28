import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useWallet as useAuth } from "../context/AuthContext";
import { api } from "../utils/api";

export default function DoctorDashboard() {
  const { user, isConnected, isConnecting } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [myAnnotations, setMyAnnotations] = useState([]);
  const [myUploadedTasks, setMyUploadedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form state
  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    reward: "0.1",
    rewardDisplay: "Priority Access",
    category: "xray",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [allTasksData, annotationsData, myTasksData] = await Promise.all([
        api.getTasks(),
        api.getDoctorAnnotations(),
        api.getMyUploadedTasks(),
      ]);
      setTasks(allTasksData);
      setMyAnnotations(annotationsData);
      setMyUploadedTasks(myTasksData);
    } catch (err) {
      console.error("Failed to load data:", err);
    }
    setLoading(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = await api.uploadImage(file);
      setForm({ ...form, imageUrl: data.imageUrl });
    } catch (err) {
      console.error("Upload failed", err);
      alert("Upload failed");
    }
    setUploading(false);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.imageUrl) {
      alert("Please fill all required fields");
      return;
    }

    try {
      await api.createTask({
        ...form,
        rewardDisplay: form.rewardDisplay || `Priority Access`,
      });
      setShowCreate(false);
      setForm({ title: "", description: "", imageUrl: "", reward: "0.1", category: "xray" });
      loadData();
    } catch (err) {
      alert(err.message || "Failed to create task");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isConnected && user?.role === "doctor") loadData();
    else setLoading(false);
  }, [isConnected, user]);

  if (isConnecting) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "#64748b", fontSize: "1.2rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}>
           ⏳ Entering Doctor Environment...
        </div>
      </div>
    );
  }

  if (!isConnected || user?.role !== "doctor") {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", maxWidth: 500, border: "1px solid rgba(59,130,246,0.3)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
          <div style={{ fontSize: "4rem", marginBottom: 24, textShadow: "0 0 20px rgba(59,130,246,0.5)" }}>🔒</div>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 12 }}>Doctor Portal</h2>
          <p style={{ color: "#94a3b8", marginBottom: 28, fontSize: "1.05rem" }}>You are viewing a restricted area. Please login as a <strong>Doctor</strong> to view patient tasks.</p>
        </div>
      </div>
    );
  }

  const isVerified = user?.isVerified;

  const filteredTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    return t.status === filter;
  });

  const completedCount = myAnnotations.filter((a) => a.status === "approved").length;
  const pendingCount = myAnnotations.filter((a) => a.status === "pending").length;
  const totalEarnings = user?.totalEarnings || "0";

  const statusBadge = (status) => {
    const map = {
      open: { class: "badge-open", label: "Open" },
      "in-progress": { class: "badge-progress", label: "In Progress" },
      completed: { class: "badge-completed", label: "Completed" },
    };
    const s = map[status] || { class: "badge-open", label: status };
    return <span className={`badge ${s.class}`}>{s.label}</span>;
  };

  const categoryIcon = (cat) => {
    const icons = { xray: "🩻", mri: "🧠", "ct-scan": "💿", ultrasound: "📡", pathology: "🔬", other: "📷" };
    return icons[cat] || "📷";
  };

  return (
    <div style={{ maxWidth: 1300, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div className="animate-fade-in" style={{ marginBottom: 40, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>
            Doctor <span className="gradient-text">Dashboard</span>
          </h1>
          <p style={{ color: "#94a3b8" }}>Browse tasks, annotate images, or upload new scans.</p>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button onClick={() => setShowCreate(true)} className="btn-primary" style={{ padding: "12px 28px", background: "linear-gradient(135deg, #3b82f6, #0ea5e9)", boxShadow: "0 4px 14px rgba(59,130,246,0.3)" }}>
            + Upload New Scan
          </button>
        </div>
        
        {/* Verification Alert */}
        {!isVerified && (
          <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", padding: "12px 20px", borderRadius: "12px", display: "flex", alignItems: "center", gap: 12 }}>
             <span style={{ fontSize: "1.2rem" }}>⚠️</span>
             <div>
               <h4 style={{ color: "#f59e0b", fontSize: "0.9rem", fontWeight: 700, margin: 0 }}>Pending Verification</h4>
               <p style={{ color: "#94a3b8", fontSize: "0.8rem", margin: 0, marginTop: 2 }}>You cannot annotate tasks until your ID is verified.</p>
             </div>
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div
        className="animate-fade-in stagger-1"
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 40, opacity: 0 }}
      >
        {[
          { label: "Completed", value: completedCount, icon: "✅", color: "#10b981" },
          { label: "Pending Review", value: pendingCount, icon: "⏳", color: "#f59e0b" },
          {
            label: "Total Earnings",
            value: totalEarnings === "0" ? "0 MATIC" : `${(parseInt(totalEarnings) / 1e18).toFixed(4)} MATIC`,
            icon: "💰",
            color: "#8b5cf6",
          },
          { label: "Reputation", value: `${user?.reputation?.score || 100}/100`, icon: "⭐", color: "#3b82f6" },
        ].map((stat, i) => (
          <div key={i} className="glass-card" style={{ padding: "24px", display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: `${stat.color}15`,
                border: `1px solid ${stat.color}30`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.3rem",
                flexShrink: 0,
              }}
            >
              {stat.icon}
            </div>
            <div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {["all", "open", "in-progress", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "8px 20px",
              borderRadius: 10,
              border: "1px solid",
              borderColor: filter === f ? "#3b82f6" : "rgba(255,255,255,0.1)",
              background: filter === f ? "rgba(59,130,246,0.15)" : "transparent",
              color: filter === f ? "#3b82f6" : "#94a3b8",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: 600,
              textTransform: "capitalize",
              transition: "all 0.2s ease",
            }}
          >
            {f === "all" ? "All Tasks" : f === "in-progress" ? "In Progress" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Task Grid */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 280 }} />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="glass-card" style={{ padding: 60, textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>📋</div>
          <p style={{ color: "#94a3b8" }}>No tasks available. Check back later!</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
          {filteredTasks.map((task, i) => {
            const alreadyAnnotated = myAnnotations.some(
              (a) => (a.taskId?._id || a.taskId) === task._id
            );
            return (
              <div
                key={task._id}
                className="glass-card animate-fade-in"
                style={{ overflow: "hidden", animationDelay: `${i * 0.08}s`, opacity: 0 }}
              >
                {/* Image */}
                <div
                  style={{
                    height: 180,
                    background: `url(${task.imageUrl}) center/cover`,
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    position: "relative",
                  }}
                >
                  <div style={{ position: "absolute", top: 12, left: 12 }}>{statusBadge(task.status)}</div>
                  <div
                    style={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      padding: "4px 10px",
                      borderRadius: 8,
                      background: "rgba(0,0,0,0.6)",
                      backdropFilter: "blur(8px)",
                      fontSize: "1.1rem",
                    }}
                  >
                    {categoryIcon(task.category)}
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: "20px" }}>
                  <h3 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 8, lineHeight: 1.3 }}>
                    {task.title}
                  </h3>
                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "0.85rem",
                      marginBottom: 16,
                      lineHeight: 1.5,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {task.description}
                  </p>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                     <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: "#10b981", fontWeight: 700, fontSize: "1rem" }}>
                        {task.rewardDisplay || "0.1 MATIC"}
                      </span>
                      <span style={{ color: "#64748b", fontSize: "0.75rem" }}>reward</span>
                    </div>

                    {task.status === "open" && !alreadyAnnotated && isVerified ? (
                      <Link
                        to={`/annotate/${task._id}`}
                        className="btn-primary"
                        style={{ textDecoration: "none", padding: "8px 20px", fontSize: "0.85rem" }}
                      >
                        Annotate →
                      </Link>
                    ) : alreadyAnnotated ? (
                      <span className="badge badge-pending">Submitted</span>
                    ) : !isVerified ? (
                       <span style={{ color: "#f59e0b", fontSize: "0.85rem", fontWeight: 600 }}>Verify ID Next</span>
                    ) : (
                      <span style={{ color: "#64748b", fontSize: "0.85rem" }}>Not Available</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* My Submissions section ends here */}

      {/* My Uploaded Scans */}
      {myUploadedTasks.length > 0 && (
        <div style={{ marginTop: 60 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 24 }}>
            My <span className="gradient-text" style={{ backgroundImage: "linear-gradient(135deg, #3b82f6, #0ea5e9)" }}>Uploaded Scans</span>
          </h2>
          <div className="glass-card" style={{ overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Title", "Status", "Annotations", "Date"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "14px 20px",
                        textAlign: "left",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        color: "#64748b",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myUploadedTasks.map((task) => (
                  <tr key={task._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "14px 20px", fontSize: "0.9rem", fontWeight: 600 }}>{task.title}</td>
                    <td style={{ padding: "14px 20px" }}>
                      <span className={`badge badge-${task.status === "in-progress" ? "progress" : task.status === "completed" ? "completed" : "open"}`}>
                        {task.status}
                      </span>
                    </td>
                    <td style={{ padding: "14px 20px", color: "#94a3b8" }}>{task.annotationCount || 0} reviewers</td>
                    <td style={{ padding: "14px 20px", color: "#64748b", fontSize: "0.85rem" }}>
                      {new Date(task.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreate && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: 24,
          }}
          onClick={() => setShowCreate(false)}
        >
          <div
            className="glass-card animate-fade-in"
            style={{ maxWidth: 550, width: "100%", padding: 36, maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: 24 }}>
              Upload <span className="gradient-text">Medical Scan</span>
            </h2>

            <form onSubmit={handleCreateTask}>
              <div style={{ display: "grid", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 6, color: "#94a3b8" }}>
                    Study Title *
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Lung CT Analysis Request"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 6, color: "#94a3b8" }}>
                    Clinical Context / Symptoms *
                  </label>
                  <textarea
                    className="input-field"
                    rows={3}
                    placeholder="Describe clinical findings..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    style={{ resize: "vertical" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 6, color: "#94a3b8" }}>
                    Medical Image (DICOM/JPG/PNG) *
                  </label>
                  {form.imageUrl ? (
                    <div style={{ position: "relative" }}>
                      <img
                        src={form.imageUrl}
                        alt="Preview"
                        style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)" }}
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: "" })}
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          background: "rgba(239,68,68,0.9)",
                          border: "none",
                          color: "white",
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          cursor: "pointer",
                          fontWeight: 700,
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <label
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 8,
                        padding: "36px 24px",
                        borderRadius: 12,
                        border: "2px dashed rgba(255,255,255,0.1)",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        background: "rgba(255,255,255,0.02)",
                      }}
                    >
                      <span style={{ fontSize: "2rem" }}>{uploading ? "⏳" : "📸"}</span>
                      <span style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
                        {uploading ? "Uploading..." : "Click to select a medical image"}
                      </span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} disabled={uploading} />
                    </label>
                  )}
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 6, color: "#94a3b8" }}>
                    Category
                  </label>
                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="xray">X-Ray</option>
                    <option value="mri">MRI</option>
                    <option value="ct-scan">CT Scan</option>
                    <option value="ultrasound">Ultrasound</option>
                    <option value="pathology">Pathology</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1, background: "linear-gradient(135deg, #3b82f6, #0ea5e9)" }}>
                    Submit and Post Task
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

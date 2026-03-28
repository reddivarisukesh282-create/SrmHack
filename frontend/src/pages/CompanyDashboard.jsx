import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useWallet as useAuth } from "../context/AuthContext";
import { api } from "../utils/api";

export default function CompanyDashboard() {
  const { user, isConnected, isConnecting } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    setLoading(true);
    try {
      // Companies view all tasks available on the platform
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      console.error("Failed to load tasks:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isConnected && user?.role === "company") loadTasks();
    else setLoading(false);
  }, [isConnected, user]);

  if (isConnecting) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "#64748b", fontSize: "1.2rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}>
           ⏳ Loading Company Environment...
        </div>
      </div>
    );
  }

  if (!isConnected || user?.role !== "company") {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", maxWidth: 500, border: "1px solid rgba(139,92,246,0.3)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
          <div style={{ fontSize: "4rem", marginBottom: 24, textShadow: "0 0 20px rgba(139,92,246,0.5)" }}>🏢</div>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 12 }}>Company Portal</h2>
          <p style={{ color: "#94a3b8", marginBottom: 28, fontSize: "1.05rem" }}>Please login as a <strong>Company</strong> to access the medical AI training data marketplace.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1300, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div className="animate-fade-in" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>
            Company <span className="gradient-text" style={{ backgroundImage: "linear-gradient(135deg, #8b5cf6, #3b82f6)" }}>Portal</span>
          </h1>
          <p style={{ color: "#94a3b8" }}>Acquire high-accuracy annotated datasets to train your medical AI models.</p>
        </div>
      </div>

      {/* Stats */}
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 40 }}
      >
        {[
          { label: "Available Datasets", value: tasks.length, icon: "📦", color: "#8b5cf6" },
          { label: "High Consensus", value: tasks.filter(t => t.annotationCount > 2).length, icon: "🎯", color: "#10b981" },
          { label: "Awaiting Review", value: tasks.filter(t => t.status === "in-progress").length, icon: "⏳", color: "#f59e0b" },
          { label: "Active Nodes", value: "24", icon: "🌐", color: "#3b82f6" },
        ].map((stat, i) => (
          <div key={i} className="glass-card" style={{ padding: "24px", display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: `${stat.color}15`,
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
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tasks Table */}
      <div className="glass-card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontWeight: 700, fontSize: "1.1rem" }}>Available Medical Datasets</h3>
          <span style={{ fontSize: "0.8rem", color: "#10b981", fontWeight: 600 }}>● Live Market Feed</span>
        </div>

        {loading ? (
          <div style={{ padding: 40 }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: 60, marginBottom: 12 }} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ padding: 60, textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: 16 }}>📋</div>
            <p style={{ color: "#94a3b8" }}>No datasets available on the marketplace yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Preview", "Title", "Category", "Annotators", "Consensus", "Action"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 16px",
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
                {tasks.map((task) => (
                  <tr key={task._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.2s" }}>
                    <td style={{ padding: "12px 16px" }}>
                      <img
                        src={task.imageUrl}
                        alt=""
                        style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover", border: "1px solid rgba(255,255,255,0.1)" }}
                      />
                    </td>
                    <td style={{ padding: "12px 16px", fontWeight: 600, fontSize: "0.9rem", maxWidth: 250 }}>
                      {task.title}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#94a3b8", textTransform: "uppercase", fontSize: "0.8rem" }}>
                      {task.category}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#cbd5e1" }}>
                        <span style={{ fontWeight: 700 }}>{task.annotationCount || 0}</span> Specialists
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {task.annotationCount > 0 ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                           <div style={{ width: 60, height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden" }}>
                              <div style={{ width: `${Math.min(100, (task.annotationCount * 33))}%`, height: "100%", background: "#10b981" }} />
                           </div>
                           <span style={{ fontSize: "0.75rem", color: "#10b981", fontWeight: 700 }}>Calculating...</span>
                        </div>
                      ) : (
                        <span style={{ color: "#475569", fontSize: "0.75rem" }}>Insufficient Data</span>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <Link
                        to={`/review/${task._id}`}
                        style={{
                          color: "#8b5cf6",
                          background: "rgba(139,92,246,0.1)",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          fontWeight: 600,
                          fontSize: "0.85rem",
                          textDecoration: "none",
                        }}
                      >
                        {task.annotationCount > 0 ? "Review Consensus →" : "View Scan →"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

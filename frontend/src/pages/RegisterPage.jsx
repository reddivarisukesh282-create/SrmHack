import { useState } from "react";
import { useWallet as useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("doctor");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    verificationId: "",
  });
  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const resp = await register({ ...formData, role });
      if (resp.role === "doctor") {
        navigate("/doctor");
      } else {
        navigate("/company");
      }
    } catch (err) {
      setError(err.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 80px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div className="glass-card animate-fade-in" style={{ maxWidth: 480, width: "100%", padding: "48px 36px", position: "relative", zIndex: 10 }}>
        
        <div style={{ position: "absolute", top: -50, left: -50, width: 150, height: 150, background: "rgba(16,185,129,0.3)", filter: "blur(60px)", borderRadius: "50%", zIndex: -1 }} />
        <div style={{ position: "absolute", bottom: -50, right: -50, width: 150, height: 150, background: "rgba(59,130,246,0.3)", filter: "blur(60px)", borderRadius: "50%", zIndex: -1 }} />

        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h2 style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: 8 }}>
            Create <span className="gradient-text">Account</span>
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>Join the MedAnnotate decentralized platform</p>
        </div>

        {/* Role Toggle */}
        <div style={{ display: "flex", background: "rgba(15, 23, 42, 0.6)", borderRadius: "16px", padding: "6px", marginBottom: "28px", border: "1px solid rgba(255,255,255,0.06)" }}>
          <button
            type="button"
            onClick={() => setRole("doctor")}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "12px",
              border: "none",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              background: role === "doctor" ? "linear-gradient(135deg, #3b82f6, #0ea5e9)" : "transparent",
              color: role === "doctor" ? "#fff" : "#94a3b8",
              boxShadow: role === "doctor" ? "0 4px 12px rgba(59,130,246,0.3)" : "none",
            }}
          >
            🧑‍⚕️ Start as Doctor
          </button>
          <button
            type="button"
            onClick={() => setRole("company")}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "12px",
              border: "none",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              background: role === "company" ? "linear-gradient(135deg, #10b981, #34d399)" : "transparent",
              color: role === "company" ? "#fff" : "#94a3b8",
              boxShadow: role === "company" ? "0 4px 12px rgba(16,185,129,0.3)" : "none",
            }}
          >
            🏢 Start as Company
          </button>
        </div>

        {error && (
          <div style={{ padding: "12px", borderRadius: "10px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#ef4444", fontSize: "0.85rem", marginBottom: 20, textAlign: "center", fontWeight: 600 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: 8 }}>Full Name</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Dr. John Doe" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required 
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: 8 }}>Email Address</label>
              <input 
                type="email" 
                className="input-field" 
                placeholder="doc@hospital.com" 
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required 
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: 8 }}>Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="••••••••" 
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required 
            />
          </div>

          <div style={{ 
            height: role === "doctor" ? "auto" : 0, 
            opacity: role === "doctor" ? 1 : 0, 
            overflow: "hidden", 
            transition: "all 0.4s ease" 
          }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: 8 }}>Medical License / Verification ID</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. MED-AB-12345" 
              value={formData.verificationId}
              onChange={(e) => setFormData({ ...formData, verificationId: e.target.value })}
              required={role === "doctor"} 
            />
            <p style={{ fontSize: "0.75rem", color: "#64748b", marginTop: 8 }}>Required for doctors before annotating scans</p>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ padding: "14px", fontSize: "1.05rem", marginTop: "12px", width: "100%", opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? "Registering..." : `Create ${role === "doctor" ? "Doctor" : "Company"} Account →`}
          </button>
        </form>

        <div style={{ marginTop: 28, textAlign: "center", fontSize: "0.9rem", color: "#64748b" }}>
          Already have an account? <Link to="/login" style={{ color: "#3b82f6", fontWeight: 700, textDecoration: "none" }}>Log in here</Link>
        </div>
      </div>
    </div>
  );
}

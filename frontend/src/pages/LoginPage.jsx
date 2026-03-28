import { useState } from "react";
import { useWallet as useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);
    try {
      const profile = await login(email, password);
      if (profile.role === "doctor") {
        navigate("/doctor");
      } else {
        navigate("/company");
      }
    } catch (err) {
      setError(err.message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 80px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div className="glass-card animate-fade-in" style={{ maxWidth: 440, width: "100%", padding: "48px 36px", position: "relative", zIndex: 10 }}>
        
        {/* Orbs background just for auth box */}
        <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, background: "rgba(59,130,246,0.3)", filter: "blur(60px)", borderRadius: "50%", zIndex: -1 }} />
        <div style={{ position: "absolute", bottom: -50, left: -50, width: 150, height: 150, background: "rgba(139,92,246,0.3)", filter: "blur(60px)", borderRadius: "50%", zIndex: -1 }} />

        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h2 style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: 8 }}>
            Welcome <span className="gradient-text">Back</span>
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>Login to your MedAnnotate account</p>
        </div>

        {error && (
          <div style={{ padding: "12px", borderRadius: "10px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#ef4444", fontSize: "0.85rem", marginBottom: 20, textAlign: "center", fontWeight: 600 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "20px" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: 8 }}>Email Address</label>
            <input 
              type="email" 
              className="input-field" 
              placeholder="doc@hospital.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8", marginBottom: 8 }}>Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ padding: "14px", fontSize: "1.05rem", marginTop: "12px", width: "100%", opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Login Securely →"}
          </button>
        </form>

        <div style={{ marginTop: 28, textAlign: "center", fontSize: "0.9rem", color: "#64748b" }}>
          Don't have an account? <Link to="/register" style={{ color: "#3b82f6", fontWeight: 700, textDecoration: "none" }}>Sign up</Link>
        </div>
      </div>
    </div>
  );
}

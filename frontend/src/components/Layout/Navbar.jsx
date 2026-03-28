import { Link, useLocation, useNavigate } from "react-router-dom";
import { useWallet as useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, isConnected, logout, isConnecting } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLinks = [
    { path: "/", label: "Home", showAlways: true },
    { path: "/doctor", label: "Doctor Dashboard", reqRole: "doctor" },
    { path: "/company", label: "Company Dashboard", reqRole: "company" },
  ].filter(link => link.showAlways || (isConnected && user?.role === link.reqRole));

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        background: "rgba(10, 14, 26, 0.85)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        transition: "all 0.3s ease",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "80px",
        }}
      >
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px", transition: "transform 0.2s ease" }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "14px",
              background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.4rem",
              boxShadow: "0 4px 20px rgba(59, 130, 246, 0.3)"
            }}
          >
            🧬
          </div>
          <div>
            <span
              style={{
                fontSize: "1.3rem",
                fontWeight: 900,
                background: "linear-gradient(135deg, #e2e8f0, #94a3b8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "-0.5px"
              }}
            >
              MedAnnotate
            </span>
            <span style={{ 
              fontSize: "0.75rem", 
              color: "#3b82f6", 
              fontWeight: 800, 
              marginLeft: 6,
              background: "rgba(59, 130, 246, 0.15)",
              padding: "2px 6px",
              borderRadius: "6px"
            }}>AI</span>
          </div>
        </Link>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "6px", borderRadius: "16px", border: "1px solid transparent" }}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                textDecoration: "none",
                padding: "8px 18px",
                borderRadius: "12px",
                fontSize: "0.95rem",
                fontWeight: 600,
                color: isActive(link.path) ? "#fff" : "#94a3b8",
                background: isActive(link.path) ? "linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))" : "transparent",
                border: isActive(link.path) ? "1px solid rgba(139,92,246,0.3)" : "1px solid transparent",
                boxShadow: isActive(link.path) ? "0 4px 15px rgba(59, 130, 246, 0.1)" : "none",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              onMouseEnter={(e) => {
                if (!isActive(link.path)) {
                  e.currentTarget.style.color = "#e2e8f0";
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(link.path)) {
                  e.currentTarget.style.color = "#94a3b8";
                  e.currentTarget.style.background = "transparent";
                }
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth Section */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {isConnecting ? (
             <span style={{ color: "#64748b", fontSize: "0.85rem", animation: "pulse 2s infinite" }}>⏳ Loading...</span>
          ) : isConnected ? (
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  padding: "5px 12px",
                  borderRadius: "8px",
                  background: user.role === "company" ? "rgba(16,185,129,0.12)" : "rgba(59,130,246,0.12)",
                  border: `1px solid ${user.role === "company" ? "rgba(16,185,129,0.25)" : "rgba(59,130,246,0.25)"}`,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: user.role === "company" ? "#10b981" : "#3b82f6",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {user.role} {user.role === "doctor" && (user.isVerified ? "✓" : "(Pending)")}
              </div>

              <div style={{ color: "#cbd5e1", fontSize: "0.9rem", fontWeight: 600 }}>
                {user.name}
              </div>

              <button
                onClick={handleLogout}
                style={{
                  padding: "8px 16px",
                  borderRadius: "10px",
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  color: "#ef4444",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  transition: "all 0.2s ease",
                }}
              >
                Log Out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" style={{ color: "#e2e8f0", textDecoration: "none", fontSize: "0.95rem", fontWeight: 600 }}>Login</Link>
              <Link to="/register" className="btn-primary" style={{ padding: "10px 20px", fontSize: "0.9rem", textDecoration: "none" }}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

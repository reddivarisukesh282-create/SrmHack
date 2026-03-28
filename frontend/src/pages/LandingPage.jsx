import { useWallet as useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function LandingPage() {
  const { user, isConnected } = useAuth();
  const isCompany = user?.role === "company";

  const features = [
    {
      icon: "🧬",
      title: "AI-Powered Annotation",
      desc: "Draw bounding boxes, label regions, and contribute to medical AI training datasets that save lives.",
      color: "#3b82f6",
    },
    {
      icon: "⛓️",
      title: "Blockchain Transparency",
      desc: "Every contribution is optionally recorded on-chain. Immutable proof of your work with full audit trail.",
      color: "#8b5cf6",
    },
    {
      icon: "💰",
      title: "Instant Crypto Payments",
      desc: "Smart contracts automatically release payments when annotations are approved. No delays.",
      color: "#10b981",
    },
    {
      icon: "🏆",
      title: "Reputation System",
      desc: "Build your verified reputation. Higher quality work leads to more opportunities and rewards.",
      color: "#f59e0b",
    },
  ];

  const stats = [
    { value: "10K+", label: "Annotations" },
    { value: "500+", label: "Doctors" },
    { value: "99.2%", label: "Accuracy" },
    { value: "$50K+", label: "Allocated" },
  ];

  const workflow = [
    { step: "01", title: "Create Account", desc: "Sign up securely as an AI Training Company or a Research Doctor.", icon: "🔐" },
    { step: "02", title: "Contribute / Acquire", desc: "Doctors upload scans; Companies acquire high-accuracy datasets.", icon: "📋" },
    { step: "03", title: "Annotate", desc: "Doctors draw bounding boxes and label regions to build consensus.", icon: "✏️" },
    { step: "04", title: "Review Consensus", desc: "Companies review the aggregate diagnostics and pay for high-quality data.", icon: "💎" },
  ];

  return (
    <div style={{ overflow: "hidden" }}>
      {/* Hero */}
      <section
        style={{
          minHeight: "calc(100vh - 72px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          padding: "60px 24px",
        }}
      >
        {/* Background Orbs */}
        <div
          style={{
            position: "absolute",
            top: "-20%",
            right: "-10%",
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)",
            filter: "blur(60px)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-15%",
            left: "-10%",
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)",
            filter: "blur(60px)",
            pointerEvents: "none",
          }}
        />

        <div style={{ textAlign: "center", maxWidth: 900, position: "relative", zIndex: 1 }}>
          {/* Tag */}
          <div
            className="animate-fade-in stagger-1"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 20px",
              borderRadius: 50,
              background: "rgba(59,130,246,0.1)",
              border: "1px solid rgba(59,130,246,0.2)",
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "#3b82f6",
              marginBottom: 32,
            }}
          >
            ⛓️ Decentralized Medical Collaboration
          </div>

          {/* Heading */}
          <h1
            className="animate-fade-in stagger-2"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              fontWeight: 900,
              lineHeight: 1.1,
              marginBottom: 24,
              letterSpacing: "-0.02em",
            }}
          >
            Annotate Medical Images.
            <br />
            <span className="gradient-text">Enhance Diagnostics.</span>
          </h1>

          {/* Subtitle */}
          <p
            className="animate-fade-in stagger-3"
            style={{
              fontSize: "1.2rem",
              color: "#94a3b8",
              maxWidth: 650,
              margin: "0 auto 40px",
              lineHeight: 1.7,
            }}
          >
            A decentralized marketplace where medical professionals build high-accuracy datasets and companies acquire them for advanced AI training.
          </p>

          {/* CTA */}
          <div className="animate-fade-in stagger-4" style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", marginTop: "40px" }}>
            {!isConnected ? (
              <>
                <Link to="/register" className="btn-primary" style={{ textDecoration: "none", fontSize: "1.1rem", padding: "16px 40px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", display: "inline-flex", alignItems: "center", gap: "10px" }} onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"} onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                  Create Account 🚀
                </Link>
                <Link to="/login" className="btn-secondary" style={{ textDecoration: "none", fontSize: "1.1rem", padding: "16px 40px", borderRadius: "16px", transition: "all 0.3s ease", display: "inline-flex", alignItems: "center", gap: "10px", background: "rgba(255,255,255,0.05)", color: "#fff" }}>
                  Sign In
                </Link>
              </  >
            ) : (
                <Link to={isCompany ? "/company" : "/doctor"} className="btn-primary" style={{ textDecoration: "none", fontSize: "1.1rem", padding: "16px 40px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", display: "inline-flex", alignItems: "center", gap: "10px" }} onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"} onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                  {isCompany ? "🏢 Enter Company Portal" : "🧑‍⚕️ Enter Doctor Dashboard"}
                </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "40px 24px 80px" }}>
        <div
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 24,
          }}
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className="glass-card animate-fade-in"
              style={{
                padding: "28px",
                textAlign: "center",
                animationDelay: `${i * 0.1}s`,
                opacity: 0,
              }}
            >
              <div className="gradient-text" style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: 4 }}>
                {stat.value}
              </div>
              <div style={{ color: "#64748b", fontSize: "0.85rem", fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: 16 }}>
              Why <span className="gradient-text">MedAnnotate AI</span>?
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "1.1rem", maxWidth: 550, margin: "0 auto" }}>
              The future of medical AI training is decentralized, transparent, and fair.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 24,
            }}
          >
            {features.map((feature, i) => (
              <div
                key={i}
                className="glass-card animate-fade-in"
                style={{ padding: "32px", animationDelay: `${i * 0.15}s`, opacity: 0 }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    background: `${feature.color}15`,
                    border: `1px solid ${feature.color}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.6rem",
                    marginBottom: 20,
                  }}
                >
                  {feature.icon}
                </div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 10 }}>{feature.title}</h3>
                <p style={{ color: "#94a3b8", fontSize: "0.95rem", lineHeight: 1.6 }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: 16 }}>
              How It <span className="gradient-text">Works</span>
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
            {workflow.map((item, i) => (
              <div
                key={i}
                className="glass-card animate-fade-in"
                style={{
                  padding: "32px 24px",
                  textAlign: "center",
                  animationDelay: `${i * 0.15}s`,
                  opacity: 0,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    fontSize: "3rem",
                    marginBottom: 16,
                  }}
                >
                  {item.icon}
                </div>
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 16,
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    color: "#3b82f6",
                    opacity: 0.5,
                  }}
                >
                  {item.step}
                </div>
                <h3 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>{item.title}</h3>
                <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Bottom */}
      <section style={{ padding: "80px 24px 120px" }}>
        <div
          className="glass-card animate-pulse-glow"
          style={{
            maxWidth: 800,
            margin: "0 auto",
            padding: "60px 40px",
            textAlign: "center",
            background: "linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))",
            borderRadius: "24px",
            border: "1px solid rgba(139,92,246,0.2)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)"
          }}
        >
          <h2 style={{ fontSize: "2.4rem", fontWeight: 800, marginBottom: 16 }}>
            Ready to <span className="gradient-text">Make an Impact</span>?
          </h2>
          <p style={{ color: "#94a3b8", marginBottom: 36, fontSize: "1.1rem", lineHeight: 1.6 }}>
            Register today securely and seamlessly. Acquire professional datasets as a company, or contribute your expertise as a doctor.
          </p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", marginTop: "20px" }}>
            {!isConnected ? (
                <Link to="/register" className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", fontSize: "1.15rem", padding: "18px 48px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }} onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"} onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                  Create Free Account 🚀
                </Link>
            ) : (
                <Link to={isCompany ? "/company" : "/doctor"} className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", fontSize: "1.15rem", padding: "18px 48px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }} onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"} onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
                  Go to Portal →
                </Link>
            )}
           </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "32px 24px",
          textAlign: "center",
          color: "#475569",
          fontSize: "0.85rem",
        }}
      >
        <p>
          Built with ❤️ for <span style={{ color: "#8b5cf6" }}>SRM Hackathon</span> | Powered by Security
        </p>
      </footer>
    </div>
  );
}

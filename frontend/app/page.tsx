"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) redirectUser(user);
  }, [user, loading]);

  function redirectUser(u: { role: string; status: string }) {
    if (u.role === "admin") return router.push("/admin");
    if (u.status === "pending") return router.push("/pending");
    if (u.status === "rejected") return router.push("/rejected");
    if (u.role === "lecturer") return router.push("/lecturer");
    if (u.role === "student") return router.push("/student");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const u = await login(email, password);
      redirectUser(u);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", position: "relative", overflow: "hidden" }}>
      <div className="mesh-bg" />

      {/* Left hero panel */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", justifyContent: "center",
        padding: "60px", position: "relative", zIndex: 1
      }} className="hidden lg:flex">
        <div style={{ maxWidth: 480 }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 48 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: "linear-gradient(135deg,#6366f1,#06b6d4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 8px 32px rgba(99,102,241,0.4)", color: "#fff"
            }}><span className="material-symbols-outlined" style={{ fontSize: 26 }}>school</span></div>
            <div>
              <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 20, color: "#f9fafb" }}>AI SCHOOL</div>
              <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, fontSize: 13, color: "#6366f1", letterSpacing: 3 }}>ASSISTANT</div>
            </div>
          </div>

          <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: 48, fontWeight: 800, lineHeight: 1.15, marginBottom: 20 }}>
            Predict. Analyse.
            <br />
            <span className="gradient-text">Improve Learning.</span>
          </h1>
          <p style={{ fontSize: 16, color: "#9ca3af", lineHeight: 1.7, marginBottom: 48 }}>
            An intelligent platform that uses Machine Learning to predict student academic performance
            and generate personalised recommendations — empowering lecturers and students alike.
          </p>

          {/* Feature pills */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { icon: "smart_toy", label: "AI-Powered Predictions", desc: "Random Forest ML model predicts Pass, At Risk, or Fail" },
              { icon: "bar_chart", label: "Real-Time Analytics", desc: "Live dashboards for attendance, CAT scores & assignments" },
              { icon: "lightbulb", label: "Smart Recommendations", desc: "Personalised interventions tailored to each student" },
            ].map((f) => (
              <div key={f.label} style={{
                display: "flex", gap: 16, alignItems: "flex-start",
                padding: "16px 20px", borderRadius: 12,
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)"
              }}>
                <div style={{ flexShrink: 0, marginTop: 2 }}><span className="material-symbols-outlined" style={{ fontSize: 24 }}>{f.icon}</span></div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "#e5e7eb", marginBottom: 3 }}>{f.label}</div>
                  <div style={{ fontSize: 13, color: "#6b7280" }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div style={{
        width: "100%", maxWidth: 480,
        display: "flex", flexDirection: "column", justifyContent: "center",
        padding: "40px 48px", position: "relative", zIndex: 1,
        background: "rgba(17,24,39,0.9)", borderLeft: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(24px)",
      }}>
        {/* Mobile logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 40 }} className="lg:hidden">
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: "linear-gradient(135deg,#6366f1,#06b6d4)",
            display: "flex", alignItems: "center", justifyContent: "center", color: "#fff"
          }}><span className="material-symbols-outlined" style={{ fontSize: 22 }}>school</span></div>
          <div>
            <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 17 }}>AI SCHOOL ASSISTANT</div>
          </div>
        </div>

        <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 28, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
          Welcome back <span className="material-symbols-outlined" style={{ color: "#fbbf24" }}>waving_hand</span>
        </h2>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 32 }}>
          Sign in to your account to continue
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>warning</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="input-group">
            <label className="input-label">Email address</label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="you@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button id="login-submit" type="submit" className="btn btn-primary btn-lg" disabled={submitting}
            style={{ width: "100%", marginTop: 4 }}>
            {submitting ? <><div className="spinner" /> Signing in…</> : "Sign In →"}
          </button>
        </form>

        <div className="divider" />

        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 16 }}>Don&apos;t have an account?</p>
          <Link href="/register" className="btn btn-secondary" style={{ width: "100%" }}>
            Register as Lecturer or Student
          </Link>
        </div>

        {/* Demo credentials */}
        <div style={{
          marginTop: 32, padding: "14px 18px", borderRadius: 10,
          background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#a5b4fc", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>key</span> Admin Demo Access
          </div>
          <div style={{ fontSize: 13, color: "#9ca3af" }}>
            <div>Email: <span style={{ color: "#e5e7eb", fontFamily: "monospace" }}>admin@school.edu</span></div>
            <div>Password: <span style={{ color: "#e5e7eb", fontFamily: "monospace" }}>Admin@1234</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

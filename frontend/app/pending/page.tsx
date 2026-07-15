"use client";
import Link from "next/link";

export default function PendingPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative" }}>
      <div className="mesh-bg" />
      <div style={{ textAlign: "center", maxWidth: 480, position: "relative", zIndex: 1 }}>
        <div style={{
          width: 100, height: 100, borderRadius: "50%", margin: "0 auto 32px",
          background: "rgba(245,158,11,0.12)", border: "2px solid rgba(245,158,11,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b",
          animation: "pulse 2s ease-in-out infinite"
        }}><span className="material-symbols-outlined" style={{ fontSize: 48 }}>hourglass_empty</span></div>
        <h1 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 34, marginBottom: 12 }}>
          Awaiting Approval
        </h1>
        <p style={{ color: "#9ca3af", fontSize: 16, lineHeight: 1.7, marginBottom: 32 }}>
          Your account has been registered and is pending approval from the Administrator.
          You will be able to log in once your account is approved.
        </p>
        <div className="card" style={{ marginBottom: 24, textAlign: "left" }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: "#e5e7eb", marginBottom: 12 }}>What happens next?</div>
          {[
            "The admin reviews your registration details",
            "You receive approval (or you can check back later)",
            "Log in with your email and password",
            "Access your personalised dashboard",
          ].map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, color: "#a5b4fc"
              }}>{i + 1}</div>
              <div style={{ fontSize: 14, color: "#9ca3af", lineHeight: 1.5 }}>{step}</div>
            </div>
          ))}
        </div>
        <Link href="/" className="btn btn-primary">← Back to Login</Link>
      </div>
      <style>{`@keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }`}</style>
    </div>
  );
}

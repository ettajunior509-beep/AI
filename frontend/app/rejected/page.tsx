"use client";
import Link from "next/link";

export default function RejectedPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative" }}>
      <div className="mesh-bg" />
      <div style={{ textAlign: "center", maxWidth: 440, position: "relative", zIndex: 1 }}>
        <div style={{
          width: 100, height: 100, borderRadius: "50%", margin: "0 auto 32px",
          background: "rgba(239,68,68,0.1)", border: "2px solid rgba(239,68,68,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444"
        }}><span className="material-symbols-outlined" style={{ fontSize: 48 }}>block</span></div>
        <h1 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 34, marginBottom: 12 }}>Account Rejected</h1>
        <p style={{ color: "#9ca3af", fontSize: 15, lineHeight: 1.7, marginBottom: 32 }}>
          Your registration has been rejected by the administrator. Please contact the school administration
          for more information or register again with correct details.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Link href="/register" className="btn btn-primary">Register Again</Link>
          <Link href="/" className="btn btn-secondary">← Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

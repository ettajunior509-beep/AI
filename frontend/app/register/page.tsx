"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: "", email: "", password: "", confirmPassword: "",
    role: "student", department_id: "", student_id_number: "", phone: "",
  });
  const [departments, setDepartments] = useState<{ id: number; name: string; code: string }[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Load departments for selection
    fetch("http://localhost:8000/api/auth/departments")
      .then((r) => r.json())
      .then(setDepartments)
      .catch(() => {});
  }, []);

  function update(k: string, v: string) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match");
    }
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }
    setSubmitting(true);
    try {
      await api.register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
        department_id: form.department_id ? parseInt(form.department_id) : null,
        student_id_number: form.student_id_number || null,
        phone: form.phone || null,
      });
      setSuccess("Registration submitted! Please wait for admin approval.");
      setTimeout(() => router.push("/pending"), 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", position: "relative" }}>
      <div className="mesh-bg" />
      <div style={{ width: "100%", maxWidth: 560, position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18, margin: "0 auto 16px",
            background: "linear-gradient(135deg,#6366f1,#06b6d4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 8px 32px rgba(99,102,241,0.4)", color: "#fff"
          }}><span className="material-symbols-outlined" style={{ fontSize: 30 }}>school</span></div>
          <h1 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 30, marginBottom: 8 }}>
            Create your Account
          </h1>
          <p style={{ color: "#6b7280", fontSize: 14 }}>
            Register as a Lecturer or Student. Your account will be reviewed by an admin.
          </p>
        </div>

        <div className="card" style={{ padding: "36px 40px" }}>
          {error && <div className="alert alert-error" style={{ marginBottom: 20 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>warning</span> {error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 20 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>check_circle</span> {success}</div>}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Role selector */}
            <div>
              <label className="input-label">I am a…</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 6 }}>
                {["student", "lecturer"].map((r) => (
                  <button
                    key={r} type="button"
                    id={`role-${r}`}
                    onClick={() => update("role", r)}
                    style={{
                      padding: "12px", borderRadius: 10, border: "1.5px solid",
                      borderColor: form.role === r ? "#6366f1" : "rgba(255,255,255,0.08)",
                      background: form.role === r ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.03)",
                      color: form.role === r ? "#a5b4fc" : "#9ca3af",
                      fontWeight: 600, fontSize: 14, cursor: "pointer",
                      textTransform: "capitalize", transition: "all 0.15s",
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18, verticalAlign: "middle", marginRight: 4 }}>
                      {r === "student" ? "school" : "local_library"}
                    </span>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Full Name *</label>
              <input id="reg-fullname" className="input" placeholder="John Doe" required
                value={form.full_name} onChange={(e) => update("full_name", e.target.value)} />
            </div>

            <div className="input-group">
              <label className="input-label">Email Address *</label>
              <input id="reg-email" type="email" className="input" placeholder="you@school.edu" required
                value={form.email} onChange={(e) => update("email", e.target.value)} />
            </div>

            {form.role === "student" && (
              <div className="input-group">
                <label className="input-label">Student ID Number</label>
                <input id="reg-studentid" className="input" placeholder="e.g. STU/2024/001"
                  value={form.student_id_number} onChange={(e) => update("student_id_number", e.target.value)} />
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Department</label>
              <select id="reg-dept" className="input" value={form.department_id}
                onChange={(e) => update("department_id", e.target.value)}
                style={{ appearance: "none" }}>
                <option value="">-- Select Department --</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <input id="reg-phone" className="input" placeholder="+234 800 000 0000"
                value={form.phone} onChange={(e) => update("phone", e.target.value)} />
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div className="input-group">
                <label className="input-label">Password *</label>
                <input id="reg-password" type="password" className="input" placeholder="Min 6 chars" required
                  value={form.password} onChange={(e) => update("password", e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Confirm Password *</label>
                <input id="reg-confirm-password" type="password" className="input" placeholder="Repeat password" required
                  value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} />
              </div>
            </div>

            <button id="reg-submit" type="submit" className="btn btn-primary btn-lg"
              disabled={submitting} style={{ width: "100%", marginTop: 8 }}>
              {submitting ? <><div className="spinner" /> Submitting…</> : "Submit Registration →"}
            </button>
          </form>

          <div className="divider" />
          <p style={{ textAlign: "center", color: "#6b7280", fontSize: 13 }}>
            Already have an account?{" "}
            <Link href="/" style={{ color: "#a5b4fc", fontWeight: 600 }}>Sign in</Link>
          </p>

          <div style={{
            marginTop: 20, padding: "12px 16px", borderRadius: 10,
            background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)"
          }}>
            <div style={{ fontSize: 12, color: "#f59e0b", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>hourglass_empty</span> Approval Required
            </div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
              After registering, your account will be pending admin approval before you can log in.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

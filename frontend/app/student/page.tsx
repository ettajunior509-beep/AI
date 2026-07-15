"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api, StudentDashboard, ScoreRecord, PredictionItem, StudentProfile } from "@/lib/api";

type Tab = "dashboard" | "grades" | "predictions" | "profile";

function PredBadge({ label }: { label: string }) {
  const cls = label === "Pass" ? "badge-pass" : label === "At Risk" ? "badge-risk" : "badge-fail";
  const icon = label === "Pass" ? "check_circle" : label === "At Risk" ? "warning" : "cancel";
  return <span className={`badge ${cls}`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span className="material-symbols-outlined" style={{ fontSize: 14 }}>{icon}</span> {label}</span>;
}

function ScoreBar({ label, value, max = 100, color }: { label: string; value: number; max?: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
        <span style={{ color: "#9ca3af" }}>{label}</span>
        <span style={{ color: "#e5e7eb", fontWeight: 600 }}>{value}{max === 4 ? "" : "%"}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [dashData, setDashData] = useState<StudentDashboard | null>(null);
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [predictions, setPredictions] = useState<PredictionItem[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  useEffect(() => {
    if (!loading && (!user || user.role !== "student")) router.push("/");
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    api.getStudentDashboard().then(setDashData).catch(() => {});
    api.getMyScores().then(setScores).catch(() => {});
    api.getMyPredictions().then(setPredictions).catch(() => {});
    api.getStudentProfile().then(setProfile).catch(() => {});
  }, [user]);

  const navItems: { id: Tab; icon: string; label: string }[] = [
    { id: "dashboard", icon: "home", label: "My Dashboard" },
    { id: "grades", icon: "bar_chart", label: "My Grades" },
    { id: "predictions", icon: "smart_toy", label: "AI Predictions" },
    { id: "profile", icon: "person", label: "My Profile" },
  ];

  if (loading || !user) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#10b981,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><span className="material-symbols-outlined" style={{ fontSize: 20 }}>school</span></div>
            <div>
              <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 14 }}>AI SCHOOL</div>
              <div style={{ fontSize: 11, color: "#10b981", fontWeight: 600, letterSpacing: 2 }}>STUDENT</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((n) => (
            <button key={n.id} className={`sidebar-item ${tab === n.id ? "active" : ""}`}
              onClick={() => setTab(n.id)}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, verticalAlign: "middle" }}>{n.icon}</span> {n.label}
            </button>
          ))}
        </nav>

        {/* Latest AI badge in sidebar */}
        {dashData?.latest_prediction && (
          <div style={{ padding: "0 12px 12px" }}>
            <div className="card" style={{ padding: "14px 16px" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Latest AI Prediction</div>
              <PredBadge label={dashData.latest_prediction.label} />
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
                {dashData.latest_prediction.confidence}% confidence
              </div>
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(255,255,255,0.03)", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e5e7eb" }}>{user.full_name}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{user.email}</div>
            <span className="badge badge-student" style={{ marginTop: 6 }}>Student</span>
          </div>
          <button onClick={logout} className="btn btn-danger" style={{ width: "100%", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>logout</span> Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {/* ── Dashboard ──────── */}
        {tab === "dashboard" && (
          <div className="fade-in">
            <div className="topbar">
              <div>
                <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}>Welcome back! <span className="material-symbols-outlined" style={{ color: "#fbbf24" }}>waving_hand</span></h1>
                <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>
                  {dashData?.profile.full_name} · {dashData?.profile.student_id_number} · {dashData?.profile.department}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid-4" style={{ marginBottom: 24 }}>
              {[
                { icon: "calendar_today", label: "Avg Attendance", value: `${dashData?.stats.avg_attendance ?? 0}%`, color: "#6366f1" },
                { icon: "edit_document", label: "Avg CAT Score", value: `${dashData?.stats.avg_cat ?? 0}`, color: "#10b981" },
                { icon: "menu_book", label: "Enrolled Courses", value: dashData?.stats.courses_count ?? 0, color: "#06b6d4" },
                { icon: "smart_toy", label: "AI Predictions", value: dashData?.stats.predictions_count ?? 0, color: "#f59e0b" },
              ].map((s) => (
                <div key={s.label} className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: `${s.color}20`, border: `1px solid ${s.color}40`, color: s.color, display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-symbols-outlined" style={{ fontSize: 22 }}>{s.icon}</span></div>
                  <div><div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Outfit',sans-serif" }}>{s.value}</div><div style={{ fontSize: 12, color: "#6b7280" }}>{s.label}</div></div>
                </div>
              ))}
            </div>

            {/* Latest prediction card */}
            {dashData?.latest_prediction ? (
              <div className="grid-2">
                <div className="card" style={{
                  borderTop: `3px solid ${
                    dashData.latest_prediction.label === "Pass" ? "#10b981" :
                    dashData.latest_prediction.label === "At Risk" ? "#f59e0b" : "#ef4444"
                  }`
                }}>
                  <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="material-symbols-outlined">smart_toy</span> Latest AI Prediction
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                    <PredBadge label={dashData.latest_prediction.label} />
                    <span style={{ fontSize: 14, color: "#9ca3af" }}>
                      {dashData.latest_prediction.confidence}% confidence
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>auto_stories</span> Course: {dashData.latest_prediction.course}
                  </div>
                  <div className="progress-bar" style={{ marginBottom: 16 }}>
                    <div className="progress-fill" style={{
                      width: `${dashData.latest_prediction.confidence}%`,
                      background: dashData.latest_prediction.label === "Pass" ? "#10b981" :
                        dashData.latest_prediction.label === "At Risk" ? "#f59e0b" : "#ef4444"
                    }} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "#e5e7eb", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ fontSize: 16, color: "#fbbf24" }}>lightbulb</span> Recommendations:</div>
                  <ul style={{ paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                    {JSON.parse(dashData.latest_prediction.recommendations).slice(0, 3).map((r: string, i: number) => (
                      <li key={i} style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.5 }}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="material-symbols-outlined">bar_chart</span> Performance Summary
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <ScoreBar label="Average Attendance" value={dashData.stats.avg_attendance} color="#6366f1" />
                    <ScoreBar label="Average CAT Score" value={dashData.stats.avg_cat} color="#10b981" />
                    {scores[0] && <>
                      <ScoreBar label="Assignment Score" value={scores[0].assignment_score} color="#06b6d4" />
                      <ScoreBar label="Quiz Score" value={scores[0].quiz_score} color="#f59e0b" />
                    </>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="card" style={{ textAlign: "center", padding: 60 }}>
                <div style={{ marginBottom: 16 }}><span className="material-symbols-outlined" style={{ fontSize: 48, color: "#9ca3af" }}>hourglass_empty</span></div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>No predictions yet</div>
                <div style={{ color: "#6b7280", marginTop: 8 }}>Your lecturer hasn&apos;t uploaded scores yet. Check back soon!</div>
              </div>
            )}
          </div>
        )}

        {/* ── Grades ──────────── */}
        {tab === "grades" && (
          <div className="fade-in">
            <div className="topbar"><h1>My Grades</h1></div>
            {scores.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: 60 }}>
                <div style={{ marginBottom: 16 }}><span className="material-symbols-outlined" style={{ fontSize: 48, color: "#9ca3af" }}>bar_chart</span></div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>No grades uploaded yet</div>
                <div style={{ color: "#6b7280", marginTop: 8 }}>Your lecturer will upload your scores soon</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {scores.map((s) => (
                  <div key={s.course_id} className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 18, color: "#e5e7eb" }}>{s.course_name}</div>
                        <span className="badge badge-lecturer" style={{ marginTop: 4 }}>{s.course_code}</span>
                      </div>
                      <div style={{ color: "#a5b4fc" }}><span className="material-symbols-outlined" style={{ fontSize: 32 }}>auto_stories</span></div>
                    </div>
                    <div className="grid-3" style={{ gap: 16 }}>
                      <ScoreBar label="Attendance" value={s.attendance_percent} color="#6366f1" />
                      <ScoreBar label="Assignment" value={s.assignment_score} color="#10b981" />
                      <ScoreBar label="CAT Score" value={s.cat_score} color="#06b6d4" />
                      <ScoreBar label="Quiz Score" value={s.quiz_score} color="#f59e0b" />
                      <ScoreBar label="Practical" value={s.practical_score} color="#8b5cf6" />
                      {s.exam_score !== null ? (
                        <ScoreBar label="Exam Score" value={s.exam_score} color="#ef4444" />
                      ) : (
                        <div>
                          <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 6 }}>Exam Score</div>
                          <div style={{ fontSize: 14, color: "#f59e0b", display: "flex", alignItems: "center", gap: 4 }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>hourglass_empty</span> Pending</div>
                        </div>
                      )}
                    </div>
                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(31,41,55,0.5)" }}>
                      <span style={{ fontSize: 13, color: "#6b7280" }}>Previous GPA: </span>
                      <span style={{ fontWeight: 700, color: "#a5b4fc" }}>{s.previous_gpa.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Predictions ─────── */}
        {tab === "predictions" && (
          <div className="fade-in">
            <div className="topbar"><h1 style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="material-symbols-outlined" style={{ color: "#3b82f6" }}>smart_toy</span> My AI Predictions</h1></div>
            {predictions.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: 60 }}>
                <div style={{ marginBottom: 16 }}><span className="material-symbols-outlined" style={{ fontSize: 48, color: "#9ca3af" }}>smart_toy</span></div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>No predictions yet</div>
                <div style={{ color: "#6b7280", marginTop: 8 }}>Predictions will appear once your lecturer uploads your scores</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {predictions.map((p, i) => {
                  const recs: string[] = JSON.parse(p.recommendations);
                  const pColor = p.label === "Pass" ? "#10b981" : p.label === "At Risk" ? "#f59e0b" : "#ef4444";
                  return (
                    <div key={i} className="card" style={{ borderLeft: `3px solid ${pColor}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 18, color: "#e5e7eb", marginBottom: 6 }}>{p.course_name}</div>
                          <PredBadge label={p.label} />
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 28, fontWeight: 800, color: pColor }}>{p.confidence}%</div>
                          <div style={{ fontSize: 12, color: "#6b7280" }}>confidence</div>
                        </div>
                      </div>
                      <div className="progress-bar" style={{ marginBottom: 20 }}>
                        <div className="progress-fill" style={{ width: `${p.confidence}%`, background: pColor }} />
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: "#e5e7eb", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ color: "#fbbf24", fontSize: 18 }}>lightbulb</span> Personalised Recommendations</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {recs.map((r, ri) => (
                          <div key={ri} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                            <span style={{ color: pColor, flexShrink: 0 }}>→</span>
                            <span style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.5 }}>{r}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ marginTop: 14, fontSize: 12, color: "#4b5563" }}>
                        Generated: {p.created_at ? new Date(p.created_at).toLocaleString() : "—"}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Profile ──────────── */}
        {tab === "profile" && (
          <div className="fade-in">
            <div className="topbar"><h1>My Profile</h1></div>
            {profile && (
              <div style={{ maxWidth: 520 }}>
                <div className="card">
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
                    <div style={{
                      width: 72, height: 72, borderRadius: "50%", flexShrink: 0,
                      background: "linear-gradient(135deg,#10b981,#06b6d4)",
                      display: "flex", alignItems: "center", justifyContent: "center", color: "#fff"
                    }}><span className="material-symbols-outlined" style={{ fontSize: 32 }}>school</span></div>
                    <div>
                      <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 22 }}>{profile.full_name}</div>
                      <div style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>{profile.email}</div>
                      <span className="badge badge-approved" style={{ marginTop: 6 }}>Approved</span>
                    </div>
                  </div>
                  <div className="divider" />
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {[
                      { label: "Student ID", value: profile.student_id_number || "—" },
                      { label: "Department", value: profile.department || "—" },
                      { label: "Phone", value: profile.phone || "—" },
                      { label: "Email", value: profile.email },
                      { label: "Account Status", value: profile.status },
                    ].map((item) => (
                      <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid rgba(31,41,55,0.5)" }}>
                        <span style={{ fontSize: 13, color: "#6b7280" }}>{item.label}</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: "#e5e7eb" }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

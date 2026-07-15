"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api, Course, StudentRecord, AtRiskStudent } from "@/lib/api";

type Tab = "overview" | "students" | "upload" | "atrisk";

function PredBadge({ label }: { label: string }) {
  const cls = label === "Pass" ? "badge-pass" : label === "At Risk" ? "badge-risk" : "badge-fail";
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function LecturerDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [atRisk, setAtRisk] = useState<AtRiskStudent[]>([]);
  const [msg, setMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [scoreForm, setScoreForm] = useState({
    student_id: "", course_id: "",
    attendance_percent: "", assignment_score: "", cat_score: "",
    quiz_score: "", practical_score: "", exam_score: "",
    previous_gpa: "", participation: "", study_hours: "",
  });

  useEffect(() => {
    if (!loading && (!user || user.role !== "lecturer")) router.push("/");
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    api.getMyCourses().then(setCourses).catch(() => {});
  }, [user]);

  function flash(m: string, err = false) {
    if (err) { setErrMsg(m); setTimeout(() => setErrMsg(""), 4000); }
    else { setMsg(m); setTimeout(() => setMsg(""), 3000); }
  }

  async function selectCourse(c: Course) {
    setSelectedCourse(c);
    setLoadingStudents(true);
    try {
      const s = await api.getStudentsInCourse(c.id);
      setStudents(s);
      const r = await api.getAtRisk(c.id);
      setAtRisk(r);
    } finally { setLoadingStudents(false); }
    setScoreForm((f) => ({ ...f, course_id: String(c.id) }));
  }

  async function submitScores(e: React.FormEvent) {
    e.preventDefault();
    if (!scoreForm.student_id || !scoreForm.course_id) return flash("Select student and course", true);
    setUploading(true);
    try {
      const payload: Record<string, string | number | null> = {};
      for (const [k, v] of Object.entries(scoreForm)) {
        if (k === "student_id" || k === "course_id") payload[k] = parseInt(v as string);
        else payload[k] = v === "" ? null : parseFloat(v as string);
      }
      await api.uploadScores(payload);
      flash("Scores uploaded & AI prediction generated!");
      if (selectedCourse) {
        const s = await api.getStudentsInCourse(selectedCourse.id);
        setStudents(s);
        const r = await api.getAtRisk(selectedCourse.id);
        setAtRisk(r);
      }
    } catch (err: unknown) {
      flash((err instanceof Error ? err.message : "Upload failed"), true);
    } finally { setUploading(false); }
  }

  const navItems: { id: Tab; icon: string; label: string }[] = [
    { id: "overview", icon: "home", label: "Overview" },
    { id: "students", icon: "group", label: "My Students" },
    { id: "upload", icon: "upload", label: "Upload Scores" },
    { id: "atrisk", icon: "warning", label: `At-Risk Students${atRisk.length ? ` (${atRisk.length})` : ""}` },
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
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#06b6d4,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><span className="material-symbols-outlined" style={{ fontSize: 20 }}>local_library</span></div>
            <div>
              <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 14 }}>AI SCHOOL</div>
              <div style={{ fontSize: 11, color: "#06b6d4", fontWeight: 600, letterSpacing: 2 }}>LECTURER</div>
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

        {/* Course selector in sidebar */}
        {courses.length > 0 && (
          <div style={{ padding: "0 12px 12px" }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Select Course</div>
            {courses.map((c) => (
              <button key={c.id}
                onClick={() => selectCourse(c)}
                className={`sidebar-item ${selectedCourse?.id === c.id ? "active" : ""}`}
                style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>auto_stories</span> {c.code} — {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="sidebar-footer">
          <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(255,255,255,0.03)", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e5e7eb" }}>{user.full_name}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{user.email}</div>
            <span className="badge badge-lecturer" style={{ marginTop: 6 }}>Lecturer</span>
          </div>
          <button onClick={logout} className="btn btn-danger" style={{ width: "100%", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>logout</span> Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {msg && <div className="alert alert-success fade-in" style={{ marginBottom: 20 }}>{msg}</div>}
        {errMsg && <div className="alert alert-error fade-in" style={{ marginBottom: 20 }}>{errMsg}</div>}

        {/* ── Overview ─────────── */}
        {tab === "overview" && (
          <div className="fade-in">
            <div className="topbar">
              <div>
                <h1>Lecturer Dashboard</h1>
                <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>Welcome, {user.full_name}!</p>
              </div>
            </div>
            <div className="grid-3" style={{ marginBottom: 24 }}>
              <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(6,182,212,0.15)", color: "#06b6d4", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-symbols-outlined" style={{ fontSize: 22 }}>menu_book</span></div>
                <div><div style={{ fontSize: 28, fontWeight: 800 }}>{courses.length}</div><div style={{ fontSize: 13, color: "#6b7280" }}>My Courses</div></div>
              </div>
              <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(99,102,241,0.15)", color: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-symbols-outlined" style={{ fontSize: 22 }}>group</span></div>
                <div><div style={{ fontSize: 28, fontWeight: 800 }}>{students.length}</div><div style={{ fontSize: 13, color: "#6b7280" }}>Students (selected course)</div></div>
              </div>
              <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(245,158,11,0.15)", color: "#f59e0b", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-symbols-outlined" style={{ fontSize: 22 }}>warning</span></div>
                <div><div style={{ fontSize: 28, fontWeight: 800 }}>{atRisk.length}</div><div style={{ fontSize: 13, color: "#6b7280" }}>At-Risk Students</div></div>
              </div>
            </div>

            {courses.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: 60 }}>
                <div style={{ marginBottom: 16 }}><span className="material-symbols-outlined" style={{ fontSize: 48, color: "#9ca3af" }}>menu_book</span></div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>No courses assigned yet</div>
                <div style={{ color: "#6b7280", marginTop: 8 }}>Ask the admin to assign courses to your account</div>
              </div>
            ) : (
              <div>
                <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 16 }}>My Courses</div>
                <div className="grid-2">
                  {courses.map((c) => (
                    <div key={c.id} className="card" style={{ cursor: "pointer" }} onClick={() => { selectCourse(c); setTab("students"); }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 16, color: "#e5e7eb", marginBottom: 4 }}>{c.name}</div>
                          <span className="badge badge-lecturer">{c.code}</span>
                        </div>
                        <div style={{ color: "#a5b4fc" }}><span className="material-symbols-outlined" style={{ fontSize: 28 }}>auto_stories</span></div>
                      </div>
                      <div style={{ marginTop: 12, fontSize: 13, color: "#6b7280" }}>
                        {c.department_name} · {c.semester} {c.academic_year}
                      </div>
                      <button className="btn btn-secondary" style={{ marginTop: 14, width: "100%", fontSize: 13 }}>
                        View Students →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Students ─────────── */}
        {tab === "students" && (
          <div className="fade-in">
            <div className="topbar">
              <div>
                <h1>Students</h1>
                {selectedCourse && <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>Course: {selectedCourse.name} ({selectedCourse.code})</p>}
              </div>
            </div>
            {!selectedCourse ? (
              <div className="alert alert-info" style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span> Select a course from the sidebar to view students</div>
            ) : loadingStudents ? (
              <div style={{ display: "flex", justifyContent: "center", padding: 60 }}><div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} /></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th><th>ID</th><th>Attend %</th><th>Assignment</th><th>CAT</th><th>Quiz</th><th>Practical</th><th>Exam</th><th>Prediction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 600, color: "#e5e7eb" }}>{s.full_name}</td>
                        <td>{s.student_id_number || "—"}</td>
                        <td>{s.scores?.attendance_percent ?? "—"}</td>
                        <td>{s.scores?.assignment_score ?? "—"}</td>
                        <td>{s.scores?.cat_score ?? "—"}</td>
                        <td>{s.scores?.quiz_score ?? "—"}</td>
                        <td>{s.scores?.practical_score ?? "—"}</td>
                        <td>{s.scores?.exam_score ?? "—"}</td>
                        <td>
                          {s.prediction ? (
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <PredBadge label={s.prediction.label} />
                              <span style={{ fontSize: 12, color: "#6b7280" }}>{Math.round(s.prediction.confidence * 100)}%</span>
                            </div>
                          ) : <span style={{ color: "#6b7280", fontSize: 13 }}>No data</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Upload Scores ────── */}
        {tab === "upload" && (
          <div className="fade-in">
            <div className="topbar"><h1>Upload Student Scores</h1></div>
            <div className="grid-2">
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}><span className="material-symbols-outlined">upload</span> Enter Scores</div>
                <form onSubmit={submitScores} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div className="input-group">
                    <label className="input-label">Course *</label>
                    <select className="input" value={scoreForm.course_id}
                      onChange={(e) => setScoreForm({ ...scoreForm, course_id: e.target.value })}
                      style={{ appearance: "none" }}>
                      <option value="">-- Select Course --</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Student *</label>
                    <select className="input" value={scoreForm.student_id}
                      onChange={(e) => setScoreForm({ ...scoreForm, student_id: e.target.value })}
                      style={{ appearance: "none" }}>
                      <option value="">-- Select Student --</option>
                      {students.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.student_id_number})</option>)}
                    </select>
                  </div>

                  <div className="grid-2" style={{ gap: 10 }}>
                    {[
                      { key: "attendance_percent", label: "Attendance (%)", max: 100 },
                      { key: "assignment_score", label: "Assignment Score", max: 100 },
                      { key: "cat_score", label: "CAT Score", max: 100 },
                      { key: "quiz_score", label: "Quiz Score", max: 100 },
                      { key: "practical_score", label: "Practical Score", max: 100 },
                      { key: "exam_score", label: "Exam Score", max: 100 },
                      { key: "previous_gpa", label: "Previous GPA", max: 4 },
                      { key: "participation", label: "Participation (0-10)", max: 10 },
                      { key: "study_hours", label: "Study Hours/day", max: 24 },
                    ].map((f) => (
                      <div className="input-group" key={f.key}>
                        <label className="input-label">{f.label}</label>
                        <input type="number" className="input" min={0} max={f.max} step="0.1"
                          placeholder={`0 – ${f.max}`}
                          value={(scoreForm as Record<string, string>)[f.key]}
                          onChange={(e) => setScoreForm({ ...scoreForm, [f.key]: e.target.value })} />
                      </div>
                    ))}
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg" disabled={uploading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    {uploading ? <><div className="spinner" /> Uploading…</> : <><span className="material-symbols-outlined">upload</span> Upload & Run AI Prediction</>}
                  </button>
                </form>
              </div>

              <div className="card">
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}><span className="material-symbols-outlined" style={{ color: "#0ea5e9" }}>info</span> Upload Guide</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[
                    { icon: "assignment", title: "Select course & student first", desc: "Make sure the student is in the selected course's department." },
                    { icon: "bar_chart", title: "Enter available scores", desc: "Leave exam score blank if the exam hasn't happened yet." },
                    { icon: "smart_toy", title: "AI predicts instantly", desc: "The Random Forest model predicts Pass, At Risk, or Fail after upload." },
                    { icon: "lightbulb", title: "Update anytime", desc: "You can re-upload scores to update the prediction as new data comes in." },
                  ].map((g) => (
                    <div key={g.title} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid rgba(31,41,55,0.5)" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{g.icon}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "#e5e7eb" }}>{g.title}</div>
                        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{g.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── At-Risk ──────────── */}
        {tab === "atrisk" && (
          <div className="fade-in">
            <div className="topbar">
              <div>
                <h1 style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="material-symbols-outlined" style={{ color: "#f59e0b" }}>warning</span> At-Risk Students</h1>
                {selectedCourse && <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>Course: {selectedCourse.name}</p>}
              </div>
            </div>
            {!selectedCourse ? (
              <div className="alert alert-info" style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span> Select a course from the sidebar to view at-risk students</div>
            ) : atRisk.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: 60 }}>
                <div style={{ marginBottom: 16 }}><span className="material-symbols-outlined" style={{ fontSize: 48, color: "#10b981" }}>celebration</span></div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>No at-risk students!</div>
                <div style={{ color: "#6b7280", marginTop: 8 }}>All predictions show Pass for this course</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {atRisk.map((s, i) => (
                  <div key={i} className="card" style={{ borderLeft: `3px solid ${s.label === "Fail" ? "#ef4444" : "#f59e0b"}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 16, color: "#e5e7eb" }}>{s.student_name}</div>
                        <div style={{ fontSize: 13, color: "#6b7280" }}>ID: {s.student_id || "—"}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <PredBadge label={s.label} />
                        <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 4 }}>
                          Confidence: {Math.round(s.confidence * 100)}%
                        </div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#e5e7eb", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ color: "#fbbf24", fontSize: 16 }}>lightbulb</span> Recommendations:</div>
                    <ul style={{ paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                      {JSON.parse(s.recommendations).map((r: string, ri: number) => (
                        <li key={ri} style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.5 }}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api, PendingUser, SummaryReport, Department, Course, PredictionRecord } from "@/lib/api";

type Tab = "overview" | "approvals" | "departments" | "courses" | "predictions" | "users";

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number | string; color: string }) {
  return (
    <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14, flexShrink: 0,
        background: `${color}20`, border: `1px solid ${color}40`, color: color,
        display: "flex", alignItems: "center", justifyContent: "center"
      }}><span className="material-symbols-outlined" style={{ fontSize: 24 }}>{icon}</span></div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Outfit',sans-serif" }}>{value}</div>
        <div style={{ fontSize: 13, color: "#6b7280" }}>{label}</div>
      </div>
    </div>
  );
}

function PredictionBadge({ label }: { label: string }) {
  const cls = label === "Pass" ? "badge-pass" : label === "At Risk" ? "badge-risk" : "badge-fail";
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function AdminDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [summary, setSummary] = useState<SummaryReport | null>(null);
  const [pending, setPending] = useState<PendingUser[]>([]);
  const [allUsers, setAllUsers] = useState<PendingUser[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [predictions, setPredictions] = useState<PredictionRecord[]>([]);
  const [newDept, setNewDept] = useState({ name: "", code: "" });
  const [newCourse, setNewCourse] = useState({ name: "", code: "", department_id: "", semester: "", academic_year: "" });
  const [msg, setMsg] = useState("");
  const [retraining, setRetraining] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) router.push("/");
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    api.getSummaryReport().then(setSummary).catch(() => {});
    api.getPendingUsers().then(setPending).catch(() => {});
    api.getAllUsers().then(setAllUsers).catch(() => {});
    api.getDepartments().then(setDepartments).catch(() => {});
    api.getCourses().then(setCourses).catch(() => {});
    api.getAllPredictions().then(setPredictions).catch(() => {});
  }, [user]);

  function flash(m: string) { setMsg(m); setTimeout(() => setMsg(""), 3000); }

  async function approve(id: number) {
    await api.approveUser(id);
    setPending((p) => p.filter((u) => u.id !== id));
    api.getSummaryReport().then(setSummary);
    flash("✅ User approved successfully");
  }

  async function reject(id: number) {
    await api.rejectUser(id);
    setPending((p) => p.filter((u) => u.id !== id));
    flash("❌ User rejected");
  }

  async function createDept(e: React.FormEvent) {
    e.preventDefault();
    await api.createDepartment(newDept);
    setNewDept({ name: "", code: "" });
    api.getDepartments().then(setDepartments);
    flash("✅ Department created");
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    await api.createCourse({ ...newCourse, department_id: parseInt(newCourse.department_id) });
    setNewCourse({ name: "", code: "", department_id: "", semester: "", academic_year: "" });
    api.getCourses().then(setCourses);
    flash("✅ Course created");
  }

  async function deleteDept(id: number) {
    await api.deleteDepartment(id);
    setDepartments((d) => d.filter((x) => x.id !== id));
    flash("Department deleted");
  }

  async function retrain() {
    setRetraining(true);
    try { await api.retrain(); flash("✅ AI model retrained successfully"); }
    catch (e: unknown) { flash("❌ " + (e instanceof Error ? e.message : "Retrain failed")); }
    finally { setRetraining(false); }
  }

  const navItems: { id: Tab; icon: string; label: string }[] = [
    { id: "overview", icon: "bar_chart", label: "Overview" },
    { id: "approvals", icon: "check_circle", label: `Approvals${pending.length ? ` (${pending.length})` : ""}` },
    { id: "departments", icon: "account_balance", label: "Departments" },
    { id: "courses", icon: "menu_book", label: "Courses" },
    { id: "predictions", icon: "smart_toy", label: "AI Predictions" },
    { id: "users", icon: "group", label: "All Users" },
  ];

  if (loading || !user) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><span className="material-symbols-outlined" style={{ fontSize: 20 }}>school</span></div>
            <div>
              <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 14 }}>AI SCHOOL</div>
              <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 600, letterSpacing: 2 }}>ADMIN</div>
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

        <div className="sidebar-footer">
          <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(255,255,255,0.03)", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e5e7eb" }}>{user.full_name}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{user.email}</div>
            <span className="badge badge-approved" style={{ marginTop: 6 }}>Administrator</span>
          </div>
          <button onClick={logout} className="btn btn-danger" style={{ width: "100%", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>logout</span> Logout</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {msg && <div className="alert alert-success fade-in" style={{ marginBottom: 20, position: "sticky", top: 0, zIndex: 50 }}>{msg}</div>}

        {/* ── Overview ─────────────────────────── */}
        {tab === "overview" && (
          <div className="fade-in">
            <div className="topbar">
              <div>
                <h1>Dashboard Overview</h1>
                <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>Welcome back, {user.full_name}!</p>
              </div>
              <button onClick={retrain} className="btn btn-secondary" disabled={retraining} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {retraining ? <><div className="spinner" /> Retraining…</> : <><span className="material-symbols-outlined" style={{ fontSize: 18 }}>refresh</span> Retrain AI Model</>}
              </button>
            </div>

            {summary && (
              <>
                <div className="grid-4" style={{ marginBottom: 28 }}>
                  <StatCard icon="school" label="Total Students" value={summary.total_students} color="#6366f1" />
                  <StatCard icon="local_library" label="Total Lecturers" value={summary.total_lecturers} color="#06b6d4" />
                  <StatCard icon="menu_book" label="Courses" value={summary.total_courses} color="#10b981" />
                  <StatCard icon="hourglass_empty" label="Pending Approvals" value={summary.pending_approvals} color="#f59e0b" />
                </div>

                {/* Prediction summary */}
                <div className="grid-2">
                  <div className="card">
                    <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="material-symbols-outlined">smart_toy</span> AI Prediction Summary
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      {[
                        { label: "Pass", count: summary.predictions.pass, color: "#10b981" },
                        { label: "At Risk", count: summary.predictions.at_risk, color: "#f59e0b" },
                        { label: "Fail", count: summary.predictions.fail, color: "#ef4444" },
                      ].map((p) => {
                        const total = summary.predictions.pass + summary.predictions.at_risk + summary.predictions.fail || 1;
                        const pct = Math.round((p.count / total) * 100);
                        return (
                          <div key={p.label}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                              <span style={{ color: "#e5e7eb", fontWeight: 500 }}>{p.label}</span>
                              <span style={{ color: p.color, fontWeight: 700 }}>{p.count} ({pct}%)</span>
                            </div>
                            <div className="progress-bar">
                              <div className="progress-fill" style={{ width: `${pct}%`, background: p.color }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="card">
                    <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="material-symbols-outlined">account_balance</span> Institution Summary
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {[
                        { label: "Departments", value: summary.total_departments },
                        { label: "Courses", value: summary.total_courses },
                        { label: "Active Students", value: summary.total_students },
                        { label: "Active Lecturers", value: summary.total_lecturers },
                      ].map((item) => (
                        <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(31,41,55,0.5)" }}>
                          <span style={{ color: "#9ca3af", fontSize: 14 }}>{item.label}</span>
                          <span style={{ fontWeight: 700, fontSize: 16 }}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Approvals ────────────────────────── */}
        {tab === "approvals" && (
          <div className="fade-in">
            <div className="topbar"><h1>Pending Approvals</h1></div>
            {pending.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: 60 }}>
                <div style={{ marginBottom: 16 }}><span className="material-symbols-outlined" style={{ fontSize: 48, color: "#10b981" }}>celebration</span></div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>All caught up!</div>
                <div style={{ color: "#6b7280", marginTop: 8 }}>No pending registrations</div>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th><th>Email</th><th>Role</th><th>Student ID</th><th>Phone</th><th>Registered</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((u) => (
                      <tr key={u.id}>
                        <td style={{ fontWeight: 600, color: "#e5e7eb" }}>{u.full_name}</td>
                        <td>{u.email}</td>
                        <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                        <td>{u.student_id_number || "—"}</td>
                        <td>{u.phone || "—"}</td>
                        <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}</td>
                        <td>
                          <div style={{ display: "flex", gap: 8 }}>
                            <button className="btn btn-success btn-sm" onClick={() => approve(u.id)} style={{ display: "flex", alignItems: "center", gap: 4 }}><span className="material-symbols-outlined" style={{ fontSize: 14 }}>check_circle</span> Approve</button>
                            <button className="btn btn-danger btn-sm" onClick={() => reject(u.id)} style={{ display: "flex", alignItems: "center", gap: 4 }}><span className="material-symbols-outlined" style={{ fontSize: 14 }}>cancel</span> Reject</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Departments ───────────────────────── */}
        {tab === "departments" && (
          <div className="fade-in">
            <div className="topbar"><h1>Manage Departments</h1></div>
            <div className="grid-2">
              <div>
                <div className="card" style={{ marginBottom: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 18, display: "flex", alignItems: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span> Add Department</div>
                  <form onSubmit={createDept} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="input-group">
                      <label className="input-label">Department Name</label>
                      <input className="input" placeholder="e.g. Computer Science" required
                        value={newDept.name} onChange={(e) => setNewDept({ ...newDept, name: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Code</label>
                      <input className="input" placeholder="e.g. CSC" required
                        value={newDept.code} onChange={(e) => setNewDept({ ...newDept, code: e.target.value })} />
                    </div>
                    <button type="submit" className="btn btn-primary">Create Department</button>
                  </form>
                </div>
              </div>
              <div className="table-wrapper" style={{ height: "fit-content" }}>
                <table>
                  <thead><tr><th>Name</th><th>Code</th><th>Action</th></tr></thead>
                  <tbody>
                    {departments.map((d) => (
                      <tr key={d.id}>
                        <td style={{ fontWeight: 600, color: "#e5e7eb" }}>{d.name}</td>
                        <td><span className="badge badge-lecturer">{d.code}</span></td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => deleteDept(d.id)}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Courses ───────────────────────────── */}
        {tab === "courses" && (
          <div className="fade-in">
            <div className="topbar"><h1>Manage Courses</h1></div>
            <div className="grid-2">
              <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 18, display: "flex", alignItems: "center", gap: 6 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span> Add Course</div>
                <form onSubmit={createCourse} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div className="input-group">
                    <label className="input-label">Course Name</label>
                    <input className="input" placeholder="e.g. Data Structures" required
                      value={newCourse.name} onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Course Code</label>
                    <input className="input" placeholder="e.g. CSC301" required
                      value={newCourse.code} onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Department</label>
                    <select className="input" required value={newCourse.department_id}
                      onChange={(e) => setNewCourse({ ...newCourse, department_id: e.target.value })}
                      style={{ appearance: "none" }}>
                      <option value="">-- Select --</option>
                      {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="input-group">
                      <label className="input-label">Semester</label>
                      <input className="input" placeholder="e.g. First"
                        value={newCourse.semester} onChange={(e) => setNewCourse({ ...newCourse, semester: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Academic Year</label>
                      <input className="input" placeholder="e.g. 2024/2025"
                        value={newCourse.academic_year} onChange={(e) => setNewCourse({ ...newCourse, academic_year: e.target.value })} />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">Create Course</button>
                </form>
              </div>
              <div className="table-wrapper" style={{ height: "fit-content" }}>
                <table>
                  <thead><tr><th>Course</th><th>Code</th><th>Department</th><th>Lecturer</th></tr></thead>
                  <tbody>
                    {courses.map((c) => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600, color: "#e5e7eb" }}>{c.name}</td>
                        <td><span className="badge badge-lecturer">{c.code}</span></td>
                        <td style={{ color: "#9ca3af" }}>{c.department_name || "—"}</td>
                        <td style={{ color: "#9ca3af" }}>{c.lecturer_name || "Unassigned"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Predictions ───────────────────────── */}
        {tab === "predictions" && (
          <div className="fade-in">
            <div className="topbar">
              <h1>AI Predictions Log</h1>
              <button onClick={retrain} className="btn btn-secondary" disabled={retraining} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {retraining ? <><div className="spinner" /> Retraining…</> : <><span className="material-symbols-outlined" style={{ fontSize: 18 }}>refresh</span> Retrain AI Model</>}
              </button>
            </div>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Student</th><th>Student ID</th><th>Course</th><th>Prediction</th><th>Confidence</th><th>Date</th></tr></thead>
                <tbody>
                  {predictions.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>No predictions yet. Upload student scores to generate predictions.</td></tr>
                  ) : predictions.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600, color: "#e5e7eb" }}>{p.student_name}</td>
                      <td>{p.student_id || "—"}</td>
                      <td>{p.course || "—"}</td>
                      <td><PredictionBadge label={p.label} /></td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="progress-bar" style={{ width: 80 }}>
                            <div className="progress-fill" style={{
                              width: `${Math.round(p.confidence * 100)}%`,
                              background: p.label === "Pass" ? "#10b981" : p.label === "At Risk" ? "#f59e0b" : "#ef4444"
                            }} />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600 }}>{Math.round(p.confidence * 100)}%</span>
                        </div>
                      </td>
                      <td>{p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── All Users ─────────────────────────── */}
        {tab === "users" && (
          <div className="fade-in">
            <div className="topbar"><h1>All Users</h1></div>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Student ID</th></tr></thead>
                <tbody>
                  {allUsers.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600, color: "#e5e7eb" }}>{u.full_name}</td>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                      <td><span className={`badge badge-${u.status}`}>{u.status}</span></td>
                      <td>{u.student_id_number || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

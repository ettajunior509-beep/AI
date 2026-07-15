// Centralized API client
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  // Auth
  register: (data: object) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data: object) =>
    request<{ access_token: string; token_type: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  me: () => request<User>("/api/auth/me"),

  // Admin
  getPendingUsers: () => request<PendingUser[]>("/api/admin/pending-users"),
  approveUser: (id: number) => request(`/api/admin/users/${id}/approve`, { method: "PATCH" }),
  rejectUser: (id: number) => request(`/api/admin/users/${id}/reject`, { method: "PATCH" }),
  getAllUsers: () => request<PendingUser[]>("/api/admin/users"),
  getDepartments: () => request<Department[]>("/api/admin/departments"),
  createDepartment: (data: object) =>
    request("/api/admin/departments", { method: "POST", body: JSON.stringify(data) }),
  deleteDepartment: (id: number) =>
    request(`/api/admin/departments/${id}`, { method: "DELETE" }),
  getCourses: () => request<Course[]>("/api/admin/courses"),
  createCourse: (data: object) =>
    request("/api/admin/courses", { method: "POST", body: JSON.stringify(data) }),
  getSummaryReport: () => request<SummaryReport>("/api/admin/reports/summary"),
  getAllPredictions: () => request<PredictionRecord[]>("/api/admin/reports/all-predictions"),

  // Lecturer
  getMyCourses: () => request<Course[]>("/api/lecturer/my-courses"),
  getStudentsInCourse: (courseId: number) =>
    request<StudentRecord[]>(`/api/lecturer/students/${courseId}`),
  uploadScores: (data: object) =>
    request("/api/lecturer/upload-scores", { method: "POST", body: JSON.stringify(data) }),
  getAtRisk: (courseId: number) =>
    request<AtRiskStudent[]>(`/api/lecturer/at-risk/${courseId}`),
  getLecturerDepartments: () => request<Department[]>("/api/lecturer/departments"),

  // Student
  getMyScores: () => request<ScoreRecord[]>("/api/student/my-scores"),
  getMyPredictions: () => request<PredictionItem[]>("/api/student/my-predictions"),
  getStudentDashboard: () => request<StudentDashboard>("/api/student/dashboard"),
  getStudentProfile: () => request<StudentProfile>("/api/student/profile"),

  // AI
  retrain: () => request("/api/ai/retrain", { method: "POST" }),
};

// Types
export interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  status: string;
  department_id: number | null;
}

export interface PendingUser {
  id: number;
  full_name: string;
  email: string;
  role: string;
  status: string;
  student_id_number: string | null;
  phone: string | null;
  department_id: number | null;
  created_at: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
}

export interface Course {
  id: number;
  name: string;
  code: string;
  department_id: number;
  lecturer_id: number | null;
  semester: string | null;
  academic_year: string | null;
  lecturer_name?: string;
  department_name?: string;
}

export interface SummaryReport {
  total_students: number;
  total_lecturers: number;
  pending_approvals: number;
  total_courses: number;
  total_departments: number;
  predictions: { pass: number; at_risk: number; fail: number };
}

export interface PredictionRecord {
  id: number;
  student_name: string;
  student_id: string;
  course: string;
  label: string;
  confidence: number;
  created_at: string;
}

export interface StudentRecord {
  id: number;
  full_name: string;
  student_id_number: string;
  email: string;
  scores: Record<string, number | null> | null;
  prediction: { label: string; confidence: number } | null;
}

export interface AtRiskStudent {
  student_name: string;
  student_id: string;
  label: string;
  confidence: number;
  recommendations: string;
}

export interface ScoreRecord {
  course_id: number;
  course_name: string;
  course_code: string;
  attendance_percent: number;
  assignment_score: number;
  cat_score: number;
  quiz_score: number;
  practical_score: number;
  exam_score: number | null;
  previous_gpa: number;
}

export interface PredictionItem {
  course_id: number;
  course_name: string;
  label: string;
  confidence: number;
  recommendations: string;
  created_at: string;
}

export interface StudentDashboard {
  profile: { full_name: string; student_id_number: string; department: string };
  stats: { avg_attendance: number; avg_cat: number; courses_count: number; predictions_count: number };
  latest_prediction: { label: string; confidence: number; course: string; recommendations: string } | null;
}

export interface StudentProfile {
  id: number;
  full_name: string;
  email: string;
  student_id_number: string;
  phone: string;
  department: string;
  status: string;
}

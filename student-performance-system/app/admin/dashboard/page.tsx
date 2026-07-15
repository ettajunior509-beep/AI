'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'LECTURER' | 'STUDENT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  department?: string;
  regNo?: string;
  semester?: string;
  createdAt: string;
}

interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  lecturerId?: string;
}

interface SystemStats {
  totalUsers: number;
  pendingCount: number;
  lecturersCount: number;
  studentsCount: number;
  coursesCount: number;
  recordsCount: number;
  passCount: number;
  failCount: number;
  riskCount: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Dashboard states
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0, pendingCount: 0, lecturersCount: 0, studentsCount: 0,
    coursesCount: 0, recordsCount: 0, passCount: 0, failCount: 0, riskCount: 0
  });
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  
  // Form states
  const [activeTab, setActiveTab] = useState<'pending' | 'courses' | 'users' | 'ai'>('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New Department & Course Form States
  const [newDept, setNewDept] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseDept, setCourseDept] = useState('');
  const [courseLecturer, setCourseLecturer] = useState('');

  // AI Weight states (mock configs)
  const [passThreshold, setPassThreshold] = useState(60);
  const [failThreshold, setFailThreshold] = useState(40);

  // Auth & Data fetch
  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      router.push('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'ADMIN') {
      router.push('/login');
      return;
    }
    setCurrentUser(user);
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin');
      if (!response.ok) {
        throw new Error('Failed to load system data');
      }
      const data = await response.json();
      setStats(data.stats);
      setPendingUsers(data.pendingApprovals);
      setCourses(data.courses);
      setDepartments(data.departments);
      setAllUsers(data.users);

      if (data.departments && data.departments.length > 0) {
        setCourseDept(data.departments[0]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    router.push('/login');
  };

  // Admin Operations
  const handleApprove = async (userId: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approveUser', userId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      
      setSuccessMsg(data.message);
      fetchData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleReject = async (userId: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'rejectUser', userId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccessMsg(data.message);
      fetchData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDept.trim()) return;

    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'createDepartment', name: newDept })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccessMsg(data.message);
      setNewDept('');
      fetchData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode || !courseName || !courseDept) return;

    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createCourse',
          code: courseCode,
          name: courseName,
          department: courseDept,
          lecturerId: courseLecturer || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccessMsg(data.message);
      setCourseCode('');
      setCourseName('');
      setCourseLecturer('');
      fetchData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This removes all student performance records in it!')) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteCourse', courseId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccessMsg(data.message);
      fetchData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user from the system?')) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteUser', userId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccessMsg(data.message);
      fetchData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (!currentUser || loading) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-2">
          <svg className="animate-spin h-8 w-8 text-zinc-900 dark:text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm font-medium text-zinc-500">Loading admin desk...</span>
        </div>
      </div>
    );
  }

  const approvedLecturers = allUsers.filter((u) => u.role === 'LECTURER' && u.status === 'APPROVED');

  return (
    <div className="flex-1 min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Top Banner Header */}
      <header className="sticky top-0 z-40 w-full glass shadow-sm px-6 h-16 flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800/50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-zinc-900 text-white rounded dark:bg-white dark:text-zinc-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">Admin Workspace</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-zinc-900 dark:text-white">{currentUser.name}</p>
            <p className="text-xs text-zinc-500">System Administrator</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 border border-zinc-200 dark:border-zinc-800 text-zinc-700 hover:text-zinc-900 dark:text-zinc-350 dark:hover:text-white rounded-lg text-xs font-semibold hover:bg-zinc-150 dark:hover:bg-zinc-850 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Workspace content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-8 animate-fade-in">
        
        {/* Messages */}
        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.74-5.24z" clipRule="evenodd" />
            </svg>
            {successMsg}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-sm font-semibold flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {/* Aggregate Stats Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-sm space-y-1">
            <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold uppercase tracking-wider">Total Users</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{stats.totalUsers}</span>
              <span className="text-xs text-zinc-500 font-medium">registered</span>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-sm space-y-1">
            <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold uppercase tracking-wider">Pending Approvals</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{stats.pendingCount}</span>
              {stats.pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-bold text-xs animate-pulse">
                  Action Required
                </span>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-sm space-y-1">
            <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold uppercase tracking-wider">Total Courses</p>
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{stats.coursesCount}</span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-sm space-y-1">
            <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold uppercase tracking-wider">AI Predictions Run</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{stats.recordsCount}</span>
              <div className="flex gap-1 text-[10px] font-bold">
                <span className="text-emerald-500 bg-emerald-500/5 px-1 py-0.5 rounded">P: {stats.passCount}</span>
                <span className="text-amber-500 bg-amber-500/5 px-1 py-0.5 rounded">AR: {stats.riskCount}</span>
                <span className="text-red-500 bg-red-500/5 px-1 py-0.5 rounded">F: {stats.failCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Tab Navigation */}
        <section className="flex border-b border-zinc-200 dark:border-zinc-800 pb-px gap-6 overflow-x-auto">
          {(['pending', 'courses', 'users', 'ai'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 px-1 text-sm font-semibold border-b-2 -mb-px transition-all whitespace-nowrap capitalize ${
                activeTab === tab
                  ? 'border-zinc-900 text-zinc-900 dark:border-white dark:text-white font-bold'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {tab === 'pending' ? `Pending Approvals (${pendingUsers.length})` : tab === 'ai' ? 'AI Configurations' : tab}
            </button>
          ))}
        </section>

        {/* Tab Contents */}
        <section className="space-y-6">

          {/* TAB 1: Pending Approvals */}
          {activeTab === 'pending' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Review Registration Requests</h3>
              {pendingUsers.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900/30 p-8 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 text-center">
                  <p className="text-sm text-zinc-500">No pending registrations found. All users approved!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {pendingUsers.map((user) => (
                    <div
                      key={user.id}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-sm transition-shadow shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-900 dark:text-white">{user.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            user.role === 'LECTURER'
                              ? 'bg-purple-500/10 text-purple-650 dark:text-purple-400'
                              : 'bg-indigo-500/10 text-indigo-650 dark:text-indigo-400'
                          }`}>
                            {user.role}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500">{user.email}</p>
                        <p className="text-xs text-zinc-650 dark:text-zinc-400 font-medium">
                          Department: {user.department || 'N/A'}
                          {user.role === 'STUDENT' && ` • Reg: ${user.regNo || 'N/A'} • ${user.semester}`}
                        </p>
                        <p className="text-[10px] text-zinc-500">Registered: {new Date(user.createdAt).toLocaleDateString()}</p>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => handleApprove(user.id)}
                          className="flex-1 sm:flex-initial px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors shadow-sm cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(user.id)}
                          className="flex-1 sm:flex-initial px-4 py-2 border border-red-200 text-red-650 hover:bg-red-500/10 dark:border-red-900/50 dark:text-red-400 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Courses & Departments */}
          {activeTab === 'courses' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Form Side */}
              <div className="space-y-6 lg:col-span-1">
                {/* Add Department */}
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4">
                  <h4 className="font-bold text-zinc-900 dark:text-white">Add Department</h4>
                  <form onSubmit={handleCreateDept} className="space-y-3">
                    <input
                      type="text"
                      placeholder="e.g. Mechanical Engineering"
                      value={newDept}
                      onChange={(e) => setNewDept(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-bold rounded-lg hover:bg-zinc-850 dark:hover:bg-zinc-100 transition-all cursor-pointer"
                    >
                      Save Department
                    </button>
                  </form>
                </div>

                {/* Add Course */}
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4">
                  <h4 className="font-bold text-zinc-900 dark:text-white">Add Course</h4>
                  <form onSubmit={handleCreateCourse} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase">Course Code</label>
                      <input
                        type="text"
                        placeholder="e.g. CS302"
                        required
                        value={courseCode}
                        onChange={(e) => setCourseCode(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent focus:outline-none text-zinc-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase">Course Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Systems Architecture"
                        required
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent focus:outline-none text-zinc-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase">Department</label>
                      <select
                        value={courseDept}
                        onChange={(e) => setCourseDept(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none"
                      >
                        {departments.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase">Assign Lecturer (Optional)</label>
                      <select
                        value={courseLecturer}
                        onChange={(e) => setCourseLecturer(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none"
                      >
                        <option value="">-- Leave Unassigned --</option>
                        {approvedLecturers.map((l) => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-bold rounded-lg hover:bg-zinc-850 dark:hover:bg-zinc-100 transition-all cursor-pointer"
                    >
                      Create Course
                    </button>
                  </form>
                </div>
              </div>

              {/* Data Side */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4">
                  <h4 className="font-bold text-zinc-900 dark:text-white">Active Courses</h4>
                  {courses.length === 0 ? (
                    <p className="text-xs text-zinc-550 py-4 text-center">No courses configured.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                            <th className="pb-3 font-semibold">Code</th>
                            <th className="pb-3 font-semibold">Course Name</th>
                            <th className="pb-3 font-semibold">Department</th>
                            <th className="pb-3 font-semibold">Lecturer</th>
                            <th className="pb-3 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {courses.map((course) => {
                            const lec = approvedLecturers.find((l) => l.id === course.lecturerId);
                            return (
                              <tr key={course.id} className="border-b border-zinc-150 dark:border-zinc-850 text-zinc-850 dark:text-zinc-100 last:border-0">
                                <td className="py-3.5 font-bold">{course.code}</td>
                                <td className="py-3.5">{course.name}</td>
                                <td className="py-3.5 text-zinc-500">{course.department}</td>
                                <td className="py-3.5 text-zinc-550 font-medium">
                                  {lec ? lec.name : <span className="text-amber-500 font-semibold italic text-[10px]">Unassigned</span>}
                                </td>
                                <td className="py-3.5 text-right">
                                  <button
                                    onClick={() => handleDeleteCourse(course.id)}
                                    className="p-1 text-red-500 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                                    title="Delete Course"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                    </svg>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: Users Registry */}
          {activeTab === 'users' && (
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Active System Registry</h3>
              {allUsers.length === 0 ? (
                <p className="text-xs text-zinc-550 text-center py-4">No registered users in system database.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                        <th className="pb-3 font-semibold">User Details</th>
                        <th className="pb-3 font-semibold">Role</th>
                        <th className="pb-3 font-semibold">Department</th>
                        <th className="pb-3 font-semibold">Identifiers</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((user) => (
                        <tr key={user.id} className="border-b border-zinc-150 dark:border-zinc-850 last:border-0">
                          <td className="py-3">
                            <p className="font-bold text-zinc-900 dark:text-white">{user.name}</p>
                            <p className="text-[10px] text-zinc-500">{user.email}</p>
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              user.role === 'ADMIN'
                                ? 'bg-red-500/10 text-red-600'
                                : user.role === 'LECTURER'
                                ? 'bg-purple-500/10 text-purple-600'
                                : 'bg-indigo-500/10 text-indigo-600'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="py-3 text-zinc-550 font-medium">{user.department || 'N/A'}</td>
                          <td className="py-3 text-zinc-650 font-mono">
                            {user.role === 'STUDENT' ? (
                              <div>
                                <p className="font-bold">{user.regNo || 'N/A'}</p>
                                <p className="text-[9px] text-zinc-400">{user.semester}</p>
                              </div>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              user.status === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400'
                                : user.status === 'PENDING'
                                ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                                : 'bg-red-500/10 text-red-650 dark:text-red-400'
                            }`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {user.role !== 'ADMIN' && (
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="p-1 text-red-500 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                                title="Remove User"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                </svg>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: AI Configuration */}
          {activeTab === 'ai' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Configurations settings */}
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4 lg:col-span-1">
                <h3 className="font-bold text-zinc-900 dark:text-white">Heuristic Weight Thresholds</h3>
                <p className="text-xs text-zinc-500">Tune the decision support system boundary values used for risk analytics.</p>
                
                <div className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-600 dark:text-zinc-400">Pass Threshold</span>
                      <span className="text-zinc-900 dark:text-white">{passThreshold}%</span>
                    </div>
                    <input
                      type="range" min="50" max="80"
                      value={passThreshold}
                      onChange={(e) => setPassThreshold(Number(e.target.value))}
                      className="w-full accent-zinc-900 dark:accent-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-600 dark:text-zinc-400">At-Risk Boundary</span>
                      <span className="text-zinc-900 dark:text-white">{failThreshold}%</span>
                    </div>
                    <input
                      type="range" min="30" max="49"
                      value={failThreshold}
                      onChange={(e) => setFailThreshold(Number(e.target.value))}
                      className="w-full accent-zinc-900 dark:accent-white"
                    />
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-lg text-xs space-y-1.5 border border-zinc-150 dark:border-zinc-850">
                  <p className="font-bold text-zinc-800 dark:text-zinc-300">Model Rule Details:</p>
                  <p className="text-zinc-500"><span className="font-semibold text-emerald-500">Pass (Low/Med Risk)</span>: Score &gt;= {passThreshold}</p>
                  <p className="text-zinc-500"><span className="font-semibold text-amber-500">At Risk (Med Risk)</span>: Score {failThreshold} - {passThreshold - 1}</p>
                  <p className="text-zinc-500"><span className="font-semibold text-red-500">Fail (High Risk)</span>: Score &lt; {failThreshold}</p>
                </div>
              </div>

              {/* Informative explanation */}
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4 lg:col-span-2">
                <h3 className="font-bold text-zinc-900 dark:text-white text-base">Prediction Weights Matrix</h3>
                <p className="text-xs text-zinc-500">The prediction model allocates scores by evaluating academic inputs as structured below:</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">15%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Attendance</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">15%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Assignments</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">20%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">CAT Scores</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">10%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Quizzes</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">15%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Prev GPA</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">10%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Practical</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">10%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Participation</p>
                  </div>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-center">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-white">5%</p>
                    <p className="text-[10px] text-zinc-550 uppercase font-bold mt-1">Study Hours</p>
                  </div>
                </div>

                <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl space-y-2 text-xs">
                  <h5 className="font-bold text-purple-750 dark:text-purple-400 flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M12.515 8.634a2.13 2.13 0 00-1.03 1.03L9.53 13.562a2.13 2.13 0 001.03 1.03l3.898 1.954a2.13 2.13 0 001.03-1.03l1.954-3.898a2.13 2.13 0 00-1.03-1.03l-3.898-1.954z" clipRule="evenodd" />
                      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v2.25a.75.75 0 001.5 0V6zm0 9.75a.75.75 0 00-1.5 0v2.25a.75.75 0 001.5 0v-2.25z" clipRule="evenodd" />
                    </svg>
                    Early Academic Intervention Strategy
                  </h5>
                  <p className="text-zinc-650 dark:text-zinc-400 leading-relaxed">
                    By linking specific academic variables (like low attendance or poor continuous assessments) to deterministic outcomes, the system instantly triggers customized guides for at-risk pupils. This operates in tandem with the Python Random Forest model scripts to prove student evaluation logic.
                  </p>
                </div>
              </div>
            </div>
          )}

        </section>

      </main>
    </div>
  );
}

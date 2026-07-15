'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  regNo?: string;
  semester?: string;
}

interface StudentRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentRegNo: string;
  courseId: string;
  attendance: number;
  assignment: number;
  cat: number;
  quiz: number;
  previousGpa: number;
  practical: number;
  participation: 'Low' | 'Medium' | 'High';
  studyHours: number;
  exam?: number;
  predictedStatus?: 'Pass' | 'At Risk' | 'Fail';
  predictionConfidence?: number;
  riskLevel?: 'Low' | 'Medium' | 'High';
  recommendations?: string[];
  updatedAt: string;
}

export default function LecturerDashboard() {
  const router = useRouter();
  const [currentLecturer, setCurrentLecturer] = useState<any>(null);

  // States
  const [courses, setCourses] = useState<Course[]>([]);
  const [records, setRecords] = useState<StudentRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('Add Student Record');
  const [editRecordId, setEditRecordId] = useState<string | null>(null);
  
  // Modal Form States
  const [formStudentId, setFormStudentId] = useState('');
  const [formAttendance, setFormAttendance] = useState<number>(80);
  const [formAssignment, setFormAssignment] = useState<number>(75);
  const [formCat, setFormCat] = useState<number>(70);
  const [formQuiz, setFormQuiz] = useState<number>(60);
  const [formPreviousGpa, setFormPreviousGpa] = useState<number>(3.0);
  const [formPractical, setFormPractical] = useState<number>(70);
  const [formParticipation, setFormParticipation] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [formStudyHours, setFormStudyHours] = useState<number>(3);
  const [formExam, setFormExam] = useState<string>('');

  // AI loading animation state
  const [predicting, setPredicting] = useState(false);

  // Auth & Initial load
  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      router.push('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'LECTURER') {
      router.push('/login');
      return;
    }
    setCurrentLecturer(user);
    fetchLecturerData(user.id);
  }, []);

  const fetchLecturerData = async (lecturerId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/lecturer?lecturerId=${lecturerId}`);
      if (!response.ok) {
        throw new Error('Failed to load lecturer data');
      }
      const data = await response.json();
      setCourses(data.courses);
      setRecords(data.records);
      setStudents(data.students);

      if (data.courses && data.courses.length > 0) {
        setSelectedCourseId(data.courses[0].id);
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

  // Filter records for active course
  const activeRecords = records.filter((r) => r.courseId === selectedCourseId);
  const activeCourse = courses.find((c) => c.id === selectedCourseId);

  // Statistics calculations
  const totalStudents = activeRecords.length;
  const avgAttendance = totalStudents
    ? Math.round(activeRecords.reduce((acc, r) => acc + r.attendance, 0) / totalStudents)
    : 0;
  const avgCat = totalStudents
    ? Math.round(activeRecords.reduce((acc, r) => acc + r.cat, 0) / totalStudents)
    : 0;
  const atRiskCount = activeRecords.filter((r) => r.predictedStatus === 'At Risk').length;
  const failCount = activeRecords.filter((r) => r.predictedStatus === 'Fail').length;
  const passCount = activeRecords.filter((r) => r.predictedStatus === 'Pass').length;

  // Filter students who are not in the current course
  const registeredStudentIds = activeRecords.map((r) => r.studentId);
  const eligibleStudents = students.filter((s) => !registeredStudentIds.includes(s.id));

  // Modal Actions
  const openAddModal = () => {
    setModalTitle('Register Student & Record Performance');
    setEditRecordId(null);
    setFormStudentId(eligibleStudents[0]?.id || '');
    setFormAttendance(80);
    setFormAssignment(75);
    setFormCat(70);
    setFormQuiz(60);
    setFormPreviousGpa(3.0);
    setFormPractical(70);
    setFormParticipation('Medium');
    setFormStudyHours(3);
    setFormExam('');
    setIsModalOpen(true);
  };

  const openEditModal = (record: StudentRecord) => {
    setModalTitle(`Update Performance: ${record.studentName}`);
    setEditRecordId(record.id);
    setFormStudentId(record.studentId);
    setFormAttendance(record.attendance);
    setFormAssignment(record.assignment);
    setFormCat(record.cat);
    setFormQuiz(record.quiz);
    setFormPreviousGpa(record.previousGpa);
    setFormPractical(record.practical);
    setFormParticipation(record.participation);
    setFormStudyHours(record.studyHours);
    setFormExam(record.exam !== undefined ? String(record.exam) : '');
    setIsModalOpen(true);
  };

  // Submit record
  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStudentId || !selectedCourseId) return;

    setPredicting(true); // show prediction loading state

    try {
      const payload = {
        action: 'saveRecord',
        id: editRecordId || undefined,
        studentId: formStudentId,
        courseId: selectedCourseId,
        attendance: formAttendance,
        assignment: formAssignment,
        cat: formCat,
        quiz: formQuiz,
        previousGpa: formPreviousGpa,
        practical: formPractical,
        participation: formParticipation,
        studyHours: formStudyHours,
        exam: formExam !== '' ? Number(formExam) : undefined
      };

      const res = await fetch('/api/lecturer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(data.message);
      setIsModalOpen(false);
      
      // Artificial short delay to mock ML processing time nicely
      setTimeout(() => {
        setPredicting(false);
        fetchLecturerData(currentLecturer.id);
        setTimeout(() => setSuccess(null), 3000);
      }, 1000);

    } catch (err: any) {
      setPredicting(false);
      setError(err.message);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!confirm('Are you sure you want to remove this student record from the course?')) return;

    try {
      const res = await fetch('/api/lecturer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteRecord', recordId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess(data.message);
      fetchLecturerData(currentLecturer.id);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!currentLecturer || loading) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-2">
          <svg className="animate-spin h-8 w-8 text-zinc-900 dark:text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm font-medium text-zinc-500">Loading lecturer workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Top Banner Header */}
      <header className="sticky top-0 z-40 w-full glass shadow-sm px-6 h-16 flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800/50 no-print">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-zinc-900 text-white rounded dark:bg-white dark:text-zinc-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18V6a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 6v3.75m-18 0h18" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">Lecturer Workspace</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-zinc-900 dark:text-white">{currentLecturer.name}</p>
            <p className="text-xs text-zinc-550">{currentLecturer.department}</p>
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
        
        {/* Printable title */}
        <div className="hidden print-only text-center space-y-2 pb-6 border-b">
          <h1 className="text-2xl font-bold">AI STUDENT ASSISTANT - ACADEMIC REPORT</h1>
          <p className="text-sm">Course: {activeCourse?.code} - {activeCourse?.name}</p>
          <p className="text-xs">Lecturer: {currentLecturer.name} • Date: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Notifications */}
        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2 no-print">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.74-5.24z" clipRule="evenodd" />
            </svg>
            {success}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-sm font-semibold flex items-center gap-2 no-print">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {/* Header Controls */}
        <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-4 no-print">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Active Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl font-semibold text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 border border-zinc-200 bg-white text-zinc-700 rounded-xl text-sm font-semibold hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-850 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.82l-.24 4.796A2.25 2.25 0 008.719 21h6.562a2.25 2.25 0 002.24-2.384l-.24-4.796m-10.56 0L10.5 4.5h3l2.28 9.32m-10.56 0h10.56m-10.56 0z" />
              </svg>
              Print Report
            </button>
            <button
              onClick={openAddModal}
              disabled={eligibleStudents.length === 0}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold hover:bg-zinc-850 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 disabled:opacity-50 transition-all cursor-pointer shadow-sm"
            >
              Register Student
            </button>
          </div>
        </section>

        {/* Aggregated Course metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 print-card">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-xs space-y-1">
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Registered Students</p>
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{totalStudents}</span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-xs space-y-1">
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Average Attendance</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{avgAttendance}%</span>
              <span className={`text-[10px] font-bold ${avgAttendance >= 75 ? 'text-emerald-500' : 'text-amber-500'}`}>
                {avgAttendance >= 75 ? 'Optimal' : 'Needs Work'}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-xs space-y-1">
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Average CAT Score</p>
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{avgCat}%</span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-5 rounded-xl shadow-xs space-y-1">
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Early AI Flagged Risks</p>
            <div className="flex gap-2 items-center">
              <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{atRiskCount + failCount}</span>
              <div className="flex gap-1 text-[9px] font-bold mt-1.5">
                <span className="px-1.5 py-0.5 rounded bg-emerald-550/10 text-emerald-500">P: {passCount}</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-550/10 text-amber-500">AR: {atRiskCount}</span>
                <span className="px-1.5 py-0.5 rounded bg-red-550/10 text-red-500">F: {failCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Student Roster Table */}
        <section className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm p-6 overflow-hidden">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-4">Course Roster &amp; Prediction Outputs</h3>
          
          {activeRecords.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-zinc-500">No students registered in this course.</p>
              <button
                onClick={openAddModal}
                disabled={eligibleStudents.length === 0}
                className="mt-3 px-4 py-2 border text-zinc-900 border-zinc-200 rounded-lg text-xs font-semibold hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-850 disabled:opacity-50 no-print cursor-pointer"
              >
                Add Student Performance Record
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                    <th className="pb-3 font-semibold">Student Name / Reg No</th>
                    <th className="pb-3 font-semibold text-center">Attendance</th>
                    <th className="pb-3 font-semibold text-center">Assignment</th>
                    <th className="pb-3 font-semibold text-center">CAT</th>
                    <th className="pb-3 font-semibold text-center">Quiz</th>
                    <th className="pb-3 font-semibold text-center">GPA</th>
                    <th className="pb-3 font-semibold text-center">Study Hrs</th>
                    <th className="pb-3 font-semibold text-center">Exam</th>
                    <th className="pb-3 font-semibold">AI Prediction</th>
                    <th className="pb-3 font-semibold text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRecords.map((record) => (
                    <tr key={record.id} className="border-b border-zinc-150 dark:border-zinc-850 last:border-0 hover:bg-zinc-100/10 transition-colors">
                      <td className="py-4">
                        <p className="font-bold text-zinc-900 dark:text-white">{record.studentName}</p>
                        <p className="text-[10px] text-zinc-500 font-mono">{record.studentRegNo}</p>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`font-semibold ${record.attendance < 75 ? 'text-amber-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
                          {record.attendance}%
                        </span>
                      </td>
                      <td className="py-4 text-center font-medium">{record.assignment}%</td>
                      <td className="py-4 text-center font-medium">{record.cat}%</td>
                      <td className="py-4 text-center font-medium">{record.quiz}%</td>
                      <td className="py-4 text-center font-mono font-medium">{record.previousGpa.toFixed(2)}</td>
                      <td className="py-4 text-center text-zinc-650 font-medium">{record.studyHours}h/d</td>
                      <td className="py-4 text-center font-bold">
                        {record.exam !== undefined ? `${record.exam}%` : <span className="text-zinc-400 italic text-[10px] font-normal">Pending</span>}
                      </td>
                      <td className="py-4">
                        {record.predictedStatus ? (
                          <div className="space-y-1">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              record.predictedStatus === 'Pass'
                                ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400'
                                : record.predictedStatus === 'At Risk'
                                ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                                : 'bg-red-500/10 text-red-650 dark:text-red-400'
                            }`}>
                              {record.predictedStatus}
                            </span>
                            <p className="text-[9px] text-zinc-500 font-medium">{record.predictionConfidence}% confidence ({record.riskLevel} risk)</p>
                          </div>
                        ) : (
                          <span className="text-zinc-400 italic">No Prediction</span>
                        )}
                      </td>
                      <td className="py-4 text-right no-print">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(record)}
                            className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                            title="Edit Grades & Metrics"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="p-1 hover:bg-red-500/10 rounded text-red-500 transition-colors cursor-pointer"
                            title="Remove Student"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>

      {/* Edit/Add Performance Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in no-print">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-55/10">
              <h3 className="font-bold text-zinc-900 dark:text-white">{modalTitle}</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-zinc-550"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveRecord} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              
              {/* AI Predicting Loading overlay */}
              {predicting && (
                <div className="absolute inset-0 bg-white/70 dark:bg-zinc-950/70 z-50 flex flex-col items-center justify-center space-y-4">
                  <svg className="animate-spin h-10 w-10 text-purple-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="text-sm font-bold text-zinc-850 dark:text-zinc-200 tracking-wide animate-pulse">Running Random Forest Classifier Inference...</p>
                </div>
              )}

              {/* Student Picker (Add Mode Only) */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-550 uppercase">Student Registration</label>
                {editRecordId ? (
                  <input
                    type="text"
                    disabled
                    value={activeRecords.find((r) => r.id === editRecordId)?.studentName || ''}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-850 rounded-xl text-sm text-zinc-650"
                  />
                ) : (
                  <select
                    value={formStudentId}
                    onChange={(e) => setFormStudentId(e.target.value)}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none"
                    required
                  >
                    {eligibleStudents.length === 0 ? (
                      <option value="">-- No eligible students available --</option>
                    ) : (
                      eligibleStudents.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.regNo || 'N/A'})
                        </option>
                      ))
                    )}
                  </select>
                )}
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Attendance */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Attendance (%)</label>
                  <input
                    type="number" min="0" max="100" required
                    value={formAttendance}
                    onChange={(e) => setFormAttendance(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white"
                  />
                </div>

                {/* Assignment Score */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Assignment Score (%)</label>
                  <input
                    type="number" min="0" max="100" required
                    value={formAssignment}
                    onChange={(e) => setFormAssignment(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

                {/* CAT Score */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">CAT Score (%)</label>
                  <input
                    type="number" min="0" max="100" required
                    value={formCat}
                    onChange={(e) => setFormCat(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

                {/* Quiz Score */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Quiz Score (%)</label>
                  <input
                    type="number" min="0" max="100" required
                    value={formQuiz}
                    onChange={(e) => setFormQuiz(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

                {/* GPA */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Previous GPA (0.0-4.0)</label>
                  <input
                    type="number" step="0.01" min="0" max="4" required
                    value={formPreviousGpa}
                    onChange={(e) => setFormPreviousGpa(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

                {/* Practical Score */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Practical Score (%)</label>
                  <input
                    type="number" min="0" max="100" required
                    value={formPractical}
                    onChange={(e) => setFormPractical(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

                {/* Participation */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Participation level</label>
                  <select
                    value={formParticipation}
                    onChange={(e) => setFormParticipation(e.target.value as any)}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl text-sm focus:outline-none text-zinc-900 dark:text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                {/* Study Hours */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Study Hours (per day)</label>
                  <input
                    type="number" min="0" max="24" required
                    value={formStudyHours}
                    onChange={(e) => setFormStudyHours(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

                {/* Exam Score */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-550 uppercase">Final Exam (%) [Optional]</label>
                  <input
                    type="number" min="0" max="100"
                    placeholder="Pending"
                    value={formExam}
                    onChange={(e) => setFormExam(e.target.value)}
                    className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>

              </div>

              {/* Bottom Buttons */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-zinc-200 bg-white text-zinc-700 rounded-xl text-sm font-semibold hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-850 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!formStudentId}
                  className="px-5 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold hover:bg-zinc-850 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 disabled:opacity-50 transition-all cursor-pointer shadow-sm"
                >
                  Run AI Prediction &amp; Save
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

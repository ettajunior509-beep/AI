'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'STUDENT' | 'LECTURER'>('STUDENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [regNo, setRegNo] = useState('');
  const [semester, setSemester] = useState('Year 1 Semester 1');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const departmentsList = [
    'Computer Science',
    'Electrical Engineering',
    'Information Technology',
    'Mechanical Engineering'
  ];

  const semestersList = [
    'Year 1 Semester 1',
    'Year 1 Semester 2',
    'Year 2 Semester 1',
    'Year 2 Semester 2',
    'Year 3 Semester 1',
    'Year 3 Semester 2',
    'Year 4 Semester 1',
    'Year 4 Semester 2'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        action: 'register',
        email,
        password,
        name,
        role,
        department,
        regNo: role === 'STUDENT' ? regNo : undefined,
        semester: role === 'STUDENT' ? semester : undefined
      };

      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setSuccess(data.message);
      
      // Reset form
      setName('');
      setEmail('');
      setRegNo('');
      setPassword('');
      setConfirmPassword('');

      // Redirect to login after delay
      setTimeout(() => {
        router.push('/login');
      }, 4000);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-6 py-12">
      <div className="w-full max-w-lg space-y-6 glass p-8 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-xl animate-fade-in">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-zinc-900 dark:text-white text-xl">
            <div className="p-1.5 bg-zinc-900 text-white rounded dark:bg-white dark:text-zinc-900">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.231-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            </div>
            AI Student Assistant
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Create an Account
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Note: All registrations require Administrator approval before system entry.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-650 dark:text-red-400 text-sm font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-650 dark:text-emerald-450 text-sm font-medium">
              {success}
              <p className="text-xs mt-1 text-zinc-500">Redirecting you to login portal...</p>
            </div>
          )}

          {/* Role Choice */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Choose Registration Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('STUDENT')}
                className={`py-2 px-3 text-sm font-semibold rounded-lg border transition-all ${
                  role === 'STUDENT'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white shadow-sm'
                    : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-850 text-zinc-650 dark:text-zinc-350'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole('LECTURER')}
                className={`py-2 px-3 text-sm font-semibold rounded-lg border transition-all ${
                  role === 'LECTURER'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white shadow-sm'
                    : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-850 text-zinc-650 dark:text-zinc-350'
                }`}
              >
                Lecturer
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1">
              <label htmlFor="name" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. jdoe@assistant.com"
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
              />
            </div>
          </div>

          {/* Department Choice */}
          <div className="space-y-1">
            <label htmlFor="department" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
              Department
            </label>
            <select
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
            >
              {departmentsList.map((d) => (
                <option key={d} value={d} className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Student Specific Fields */}
          {role === 'STUDENT' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-l-2 border-zinc-300 dark:border-zinc-700 pl-4 space-y-2 sm:space-y-0 items-end">
              <div className="space-y-1">
                <label htmlFor="regNo" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
                  Registration Number
                </label>
                <input
                  id="regNo"
                  type="text"
                  required={role === 'STUDENT'}
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  placeholder="e.g. CS/2026/088"
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="semester" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
                  Current Semester
                </label>
                <select
                  id="semester"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                >
                  {semestersList.map((s) => (
                    <option key={s} value={s} className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="pass" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
                Password
              </label>
              <input
                id="pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="confirmPass" className="text-sm font-semibold text-zinc-750 dark:text-zinc-300">
                Confirm Password
              </label>
              <input
                id="confirmPass"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-xl text-sm font-bold shadow hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center justify-center disabled:opacity-50 mt-4"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Submit Registration'
            )}
          </button>
        </form>

        {/* Login Redirect */}
        <div className="text-center pt-2 border-t border-zinc-200/50 dark:border-zinc-800/50 text-sm text-zinc-500">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-zinc-900 hover:underline dark:text-white">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}

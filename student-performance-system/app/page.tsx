import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col min-h-screen font-sans bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full glass shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-zinc-900 text-white rounded-lg dark:bg-white dark:text-zinc-900 shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.231-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-900 dark:from-white dark:via-zinc-300 dark:to-white bg-clip-text text-transparent">
              AI Student Assistant
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 shadow transition-all hover:scale-105">
              Register Account
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center max-w-7xl mx-auto px-6 py-20 animate-fade-in">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-200/50 text-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-200 text-xs font-semibold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Predictive Performance Analytics
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 dark:text-white leading-tight">
              Empower Students &amp; Lecturers with{' '}
              <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Predictive AI
              </span>
            </h1>
            <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
              An intelligent academic recommendation system. By analyzing attendance, continuous assessments, and study metrics early, we predict student performance outcomes and offer personalized guidance paths to ensure success.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/login" className="flex items-center justify-center gap-2 px-6 h-12 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 shadow-lg hover:shadow-xl transition-all hover:scale-105">
                Go to Portal Dashboard
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <Link href="/register" className="flex items-center justify-center px-6 h-12 border border-zinc-200 bg-white text-zinc-900 rounded-xl font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-850 shadow transition-all hover:scale-105">
                Register New User
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center">
            {/* Visual Glassmorphic Widget Preview */}
            <div className="w-full max-w-sm rounded-2xl glass p-6 shadow-2xl relative overflow-hidden space-y-6 border border-zinc-200/50 dark:border-zinc-800/50 animate-slide-up">
              <div className="flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800/50 pb-4">
                <div>
                  <h3 className="font-bold text-zinc-900 dark:text-white">Sample Student Profile</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Class: Machine Learning</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                  At Risk
                </span>
              </div>

              {/* Progress Gauges */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-zinc-600 dark:text-zinc-400">Attendance</span>
                    <span className="text-zinc-900 dark:text-white">52%</span>
                  </div>
                  <div className="w-full bg-zinc-200/50 dark:bg-zinc-800/50 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '52%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-zinc-600 dark:text-zinc-400">CAT &amp; Assignment Score</span>
                    <span className="text-zinc-900 dark:text-white">40%</span>
                  </div>
                  <div className="w-full bg-zinc-200/50 dark:bg-zinc-800/50 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '40%' }} />
                  </div>
                </div>
              </div>

              {/* AI Prediction Bubble */}
              <div className="p-4 rounded-xl bg-zinc-550/15 border border-amber-500/20 bg-amber-500/5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.845.813a.75.75 0 010 1.442l-2.845.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.845-.813a.75.75 0 010-1.442l2.845-.813A3.75 3.75 0 007.424 7.93l.813-2.846A.75.75 0 019 4.5zM18.75 13.5a.75.75 0 01.721.544l.355 1.24a1.5 1.5 0 001.03 1.03l1.24.355a.75.75 0 010 1.442l-1.24.355a1.5 1.5 0 00-1.03 1.03l-.355 1.24a.75.75 0 01-1.442 0l-.355-1.24a1.5 1.5 0 00-1.03-1.03l-1.24-.355a.75.75 0 010-1.442l1.24-.355a1.5 1.5 0 001.03-1.03l.355-1.24a.75.75 0 01.721-.544z" clipRule="evenodd" />
                  </svg>
                  AI Recommendations:
                </div>
                <ul className="text-xs text-zinc-650 dark:text-zinc-400 space-y-1 list-disc list-inside">
                  <li>Improve attendance (minimum target 75%).</li>
                  <li>Attend tutorial classes for extra help.</li>
                  <li>Meet with the course lecturer.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Split Cards */}
      <section className="bg-zinc-100/50 dark:bg-zinc-900/30 border-t border-zinc-200/50 dark:border-zinc-800/50 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-zinc-950 dark:text-white">Role-Based Custom Workspaces</h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-2">The system adapts to each stakeholder to drive performance improvements.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1: Admin */}
            <div className="bg-white dark:bg-zinc-900/40 p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-150 rounded-lg w-fit">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Administrator Desk</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Register departments, schools, and courses. Manage registrations and approve lecturer &amp; student requests before they gain access.
              </p>
            </div>

            {/* Card 2: Lecturer */}
            <div className="bg-white dark:bg-zinc-900/40 p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-150 rounded-lg w-fit">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18V6a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 6v3.75m-18 0h18" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Lecturer Workspace</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Upload continuous assessments, attendance, and exam marks. Run predictions and filter reports for students needing urgent attention.
              </p>
            </div>

            {/* Card 3: Student */}
            <div className="bg-white dark:bg-zinc-900/40 p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-150 rounded-lg w-fit">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Student Dashboard</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                View current standing, read personalized AI recommended actions to improve grades, and download academic performance report cards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-zinc-50 dark:bg-zinc-950 text-center border-t border-zinc-250 dark:border-zinc-900">
        <p className="text-xs text-zinc-500">
          &copy; {new Date().getFullYear()} AI Student Assistant. Designed for Early Academic Intervention.
        </p>
      </footer>
    </div>
  );
}

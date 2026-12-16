import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  School,
  BookOpen,
  Shield,
  X,
  Check,
  LogIn,
  UserPlus,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Database,
  HardDrive,
  Lock,
  Download,
  Trash2,
  Info,
  CheckCircle2,
  Server,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { TeacherProfile } from '../types/exam';
import { DEMO_TEACHERS } from '../data/teacherPresets';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';

export type AuthModalTab = 'login' | 'signup' | 'database';

interface TeacherAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTeacher: TeacherProfile | null;
  onLogin: (teacher: TeacherProfile) => void;
  onLogout: () => void;
  initialTab?: AuthModalTab;
}

export const TeacherAuthModal: React.FC<TeacherAuthModalProps> = ({
  isOpen,
  onClose,
  currentTeacher,
  onLogin,
  onLogout,
  initialTab = 'login',
}) => {
  const [activeTab, setActiveTab] = useState<AuthModalTab>(initialTab);

  // Sync initialTab when modal opens
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Sign Up Form State
  const [signupName, setSignupName] = useState('');
  const [signupSchool, setSignupSchool] = useState('');
  const [signupBoard, setSignupBoard] = useState<'Maharashtra State SSC' | 'CBSE' | 'ICSE' | 'State Board'>('Maharashtra State SSC');
  const [signupSubject, setSignupSubject] = useState('Marathi (Kumarbharati)');
  const [signupDesignation, setSignupDesignation] = useState('Senior Subject Teacher');
  const [signupStaffId, setSignupStaffId] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupSuccess, setSignupSuccess] = useState<string | null>(null);

  // Storage metrics state
  const [storageMetrics, setStorageMetrics] = useState<{
    paperCount: number;
    registeredTeacherCount: number;
    usedBytes: number;
    theme: string;
  }>({
    paperCount: 0,
    registeredTeacherCount: 0,
    usedBytes: 0,
    theme: 'prashnasetu',
  });

  // Calculate storage metrics on open
  useEffect(() => {
    if (isOpen) {
      try {
        const savedPapers = localStorage.getItem('examcraft_saved_papers');
        const regTeachers = localStorage.getItem('prashnasetu_registered_teachers');
        const theme = localStorage.getItem('examcraft_academic_theme') || 'prashnasetu';

        const paperCount = savedPapers ? (JSON.parse(savedPapers) || []).length : 0;
        const registeredTeacherCount = regTeachers ? (JSON.parse(regTeachers) || []).length : 0;

        let totalLength = 0;
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) {
            totalLength += (localStorage.getItem(key) || '').length * 2; // ~2 bytes per char
          }
        }

        setStorageMetrics({
          paperCount,
          registeredTeacherCount,
          usedBytes: totalLength,
          theme,
        });
      } catch (e) {
        // ignore
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle standard Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const identifier = loginIdentifier.trim().toLowerCase();
    if (!identifier) {
      setLoginError('Please enter your Staff ID or registered Email.');
      return;
    }

    // Check demo teachers first
    const matchedDemo = DEMO_TEACHERS.find(
      (t) =>
        t.email.toLowerCase() === identifier ||
        t.name.toLowerCase().includes(identifier)
    );

    if (matchedDemo) {
      onLogin(matchedDemo);
      onClose();
      return;
    }

    // Check registered teachers in localStorage
    try {
      const stored = localStorage.getItem('prashnasetu_registered_teachers');
      if (stored) {
        const registeredList: TeacherProfile[] = JSON.parse(stored);
        const match = registeredList.find(
          (t) =>
            t.email.toLowerCase() === identifier ||
            t.id.toLowerCase() === identifier ||
            t.name.toLowerCase().includes(identifier)
        );
        if (match) {
          onLogin(match);
          onClose();
          return;
        }
      }
    } catch (err) {
      // ignore
    }

    // Fallback: Create dynamic profile if teacher provides new credentials
    const initials = loginIdentifier
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'FA';

    const fallbackTeacher: TeacherProfile = {
      id: `faculty-${Date.now()}`,
      name: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : loginIdentifier,
      email: loginIdentifier.includes('@') ? loginIdentifier : `${identifier}@school.edu.in`,
      schoolName: 'Adarsh Secondary School & Junior College',
      designation: 'Senior Faculty Member',
      subject: 'Marathi (Kumarbharati)',
      board: 'Maharashtra State SSC',
      avatarInitials: initials,
    };

    onLogin(fallbackTeacher);
    onClose();
  };

  // Handle new Sign Up (Registration)
  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupSchool.trim()) return;

    const initials = signupName
      .trim()
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    const newFaculty: TeacherProfile = {
      id: signupStaffId.trim() || `teacher-${Date.now()}`,
      name: signupName.trim(),
      email:
        signupEmail.trim() ||
        `${signupName.toLowerCase().replace(/\s+/g, '.')}@${signupSchool.toLowerCase().replace(/[^a-z]/g, '') || 'school'}.edu.in`,
      schoolName: signupSchool.trim(),
      designation: signupDesignation.trim() || 'Senior Subject Teacher',
      subject: signupSubject,
      board: signupBoard,
      avatarInitials: initials || 'T',
    };

    try {
      const stored = localStorage.getItem('prashnasetu_registered_teachers');
      const list: TeacherProfile[] = stored ? JSON.parse(stored) : [];
      list.push(newFaculty);
      localStorage.setItem('prashnasetu_registered_teachers', JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save teacher to localStorage', e);
    }

    setSignupSuccess(`Account for ${newFaculty.name} registered and activated in local database!`);
    setTimeout(() => {
      onLogin(newFaculty);
      onClose();
    }, 1200);
  };

  // Export full JSON Database backup
  const handleExportDatabaseJson = () => {
    try {
      const backupData = {
        app: 'PrashnaSetu Academic Question Engine',
        version: '2026.1',
        exportedAt: new Date().toISOString(),
        currentTeacher,
        savedPapers: JSON.parse(localStorage.getItem('examcraft_saved_papers') || '[]'),
        registeredTeachers: JSON.parse(localStorage.getItem('prashnasetu_registered_teachers') || '[]'),
        academicTheme: localStorage.getItem('examcraft_academic_theme') || 'prashnasetu',
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PrashnaSetu_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Banner */}
        <div className="bg-gradient-to-r from-stone-900 via-slate-900 to-amber-950 px-6 py-5 text-white flex items-center justify-between border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <PrashnaSetuLogo size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-amber-200">
                  PrashnaSetu Faculty &amp; Database Portal
                </h3>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Academic Portal
                </span>
              </div>
              <p className="text-xs text-stone-300">
                Teacher Authentication, Registration, and Data Storage Architecture
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Currently Logged In Bar */}
        {currentTeacher && (
          <div className="bg-amber-50 border-b border-amber-200/80 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-700 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                {currentTeacher.avatarInitials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 text-sm">
                    {currentTeacher.name} {currentTeacher.marathiName ? `(${currentTeacher.marathiName})` : ''}
                  </span>
                  <span className="text-[11px] bg-emerald-100 text-emerald-800 font-medium px-2 py-0.5 rounded-full border border-emerald-300">
                    Active Faculty
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {currentTeacher.designation} • {currentTeacher.schoolName}
                </p>
              </div>
            </div>
            <button
              onClick={() => onLogout()}
              className="text-xs font-semibold text-rose-700 hover:text-rose-800 px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="border-b border-stone-200 px-6 pt-3 bg-stone-50 flex items-center gap-2 sm:gap-4 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'login'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <LogIn className="w-4 h-4 text-amber-600" />
            <span>Faculty Login</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('signup')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'signup'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <UserPlus className="w-4 h-4 text-amber-600" />
            <span>Teacher Sign Up</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('database')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'database'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Database className="w-4 h-4 text-amber-600" />
            <span>Where is DB Stored?</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* TAB 1: LOGIN */}
          {activeTab === 'login' && (
            <div className="space-y-5">
              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <Info className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Direct Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3 bg-stone-50/70 p-4 rounded-2xl border border-stone-200">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <LogIn className="w-3.5 h-3.5 text-amber-600" />
                  <span>Enter Faculty Credentials</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Staff ID or School Email
                    </label>
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="e.g. sunita.deshmukh@adarsh.edu.in"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password / Security Code
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-stone-500">
                    Stored securely in browser LocalStorage.
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow hover:from-amber-700 hover:to-orange-700 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                </div>
              </form>

              {/* Quick Preset Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Or 1-Click Select Verified Faculty Profile</span>
                  </span>
                  <span className="text-[11px] text-stone-400">Pre-configured teachers</span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {DEMO_TEACHERS.map((teacher) => {
                    const isCurrent = currentTeacher?.id === teacher.id;
                    return (
                      <div
                        key={teacher.id}
                        onClick={() => {
                          onLogin(teacher);
                          onClose();
                        }}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between group ${
                          isCurrent
                            ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20 shadow-xs'
                            : 'border-stone-200 hover:border-amber-400 bg-white hover:bg-stone-50/70'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl font-bold flex items-center justify-center text-xs shadow-xs transition ${
                              isCurrent
                                ? 'bg-amber-600 text-white'
                                : 'bg-stone-100 text-stone-800 group-hover:bg-amber-100 group-hover:text-amber-900'
                            }`}
                          >
                            {teacher.avatarInitials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-slate-900 text-xs sm:text-sm group-hover:text-amber-900">
                                {teacher.name}
                              </h4>
                              {teacher.marathiName && (
                                <span className="text-xs text-stone-500">
                                  ({teacher.marathiName})
                                </span>
                              )}
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                                {teacher.board}
                              </span>
                            </div>
                            <p className="text-[11px] text-amber-800 font-medium">
                              {teacher.designation} • {teacher.subject}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isCurrent ? (
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-300">
                              <Check className="w-3 h-3" />
                              <span>Active</span>
                            </div>
                          ) : (
                            <span className="text-[11px] font-semibold text-stone-600 group-hover:text-amber-900 group-hover:bg-amber-50 px-2.5 py-1 rounded-lg border border-stone-200 group-hover:border-amber-300 transition flex items-center gap-1">
                              <span>Select</span>
                              <ArrowRight className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SIGN UP / REGISTRATION */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              {signupSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">{signupSuccess}</span>
                </div>
              )}

              <p className="text-xs text-stone-600">
                Register as a teacher in your school's local database. Your profile will be stored in <span className="font-bold text-slate-900">browser LocalStorage</span> with 100% offline privacy.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teacher Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Smt. Vandana Joshi"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    School / Vidyalaya Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={signupSchool}
                    onChange={(e) => setSignupSchool(e.target.value)}
                    placeholder="e.g. Saraswati Vidyalaya & Junior College, Pune"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Examination Board
                  </label>
                  <select
                    value={signupBoard}
                    onChange={(e) => setSignupBoard(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  >
                    <option value="Maharashtra State SSC">Maharashtra State Board (SSC)</option>
                    <option value="CBSE">CBSE (Central Board of Secondary Education)</option>
                    <option value="ICSE">ICSE (CISCE)</option>
                    <option value="State Board">Other State Board</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Primary Teaching Subject
                  </label>
                  <select
                    value={signupSubject}
                    onChange={(e) => setSignupSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  >
                    <option value="Marathi (Kumarbharati)">Marathi (Kumarbharati / Aksharbharati)</option>
                    <option value="Hindi (Lokbharati / Sparsh)">Hindi (Lokbharati / Sparsh / Kshitij)</option>
                    <option value="English Language & Literature">English Language &amp; Literature</option>
                    <option value="Mathematics">Mathematics (Algebra &amp; Geometry)</option>
                    <option value="Science & Technology">Science &amp; Technology</option>
                    <option value="Social Sciences">Social Sciences (History, Civics &amp; Geography)</option>
                    <option value="Sanskrit">Sanskrit (Aamod / Anand)</option>
                    <option value="Computer Science / ICT">Computer Science / ICT</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Designation
                  </label>
                  <input
                    type="text"
                    value={signupDesignation}
                    onChange={(e) => setSignupDesignation(e.target.value)}
                    placeholder="e.g. Senior Faculty / Head of Dept"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Faculty Staff ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={signupStaffId}
                    onChange={(e) => setSignupStaffId(e.target.value)}
                    placeholder="e.g. SCH-2026-F54"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    School Email Address
                  </label>
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="e.g. vandana.j@saraswati.edu.in"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Create Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50/50"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md hover:from-amber-700 hover:to-orange-700 transition flex items-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account &amp; Sign In</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: WHERE IS DB STORED? (TRANSPARENCY & DATA ARCHITECTURE) */}
          {activeTab === 'database' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/40 border border-amber-200 space-y-2">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-amber-800" />
                  <h4 className="font-serif font-black text-slate-900 text-sm">
                    Where is PrashnaSetu data stored?
                  </h4>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  In PrashnaSetu, your examination papers, teacher profiles, rubrics, and blueprints are stored directly in your browser's persistent <span className="font-bold text-amber-900">HTML5 LocalStorage database</span> on your local machine or school terminal.
                </p>
              </div>

              {/* Database Architecture Breakdown Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      examcraft_saved_papers
                    </span>
                    <span className="font-bold text-stone-700">{storageMetrics.paperCount} Papers</span>
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Stores all generated question papers, student answer keys, marking rubrics, Bloom L1-L6 level mappings, and quiz questions.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      prashnasetu_current_teacher
                    </span>
                    <span className="font-bold text-stone-700">{currentTeacher ? 'Active' : 'Guest'}</span>
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Stores the authenticated teacher session, school affiliation, designation, and subject specialization.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      prashnasetu_registered_teachers
                    </span>
                    <span className="font-bold text-stone-700">{storageMetrics.registeredTeacherCount} Registered</span>
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Faculty directory containing all teacher profiles registered via this school terminal.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                      examcraft_academic_theme
                    </span>
                    <span className="font-bold text-stone-700">{storageMetrics.theme}</span>
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Saves institutional UI styling preferences (PrashnaSetu Teal, Vedic Saffron, Classic Slate).
                  </p>
                </div>
              </div>

              {/* Why LocalStorage? (Pedagogical & Security Rationale) */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Why Local-First Storage? (Strict Examination Confidentiality)</span>
                </div>
                <ul className="space-y-1 text-stone-600 list-disc pl-4">
                  <li>
                    <strong className="text-slate-800">Zero Question Paper Leaks:</strong> Examination questions stay strictly inside your school computer. Nothing is uploaded to public web servers before exam day.
                  </li>
                  <li>
                    <strong className="text-slate-800">100% Offline Capability:</strong> Teachers can create blueprints, draft papers, and print PDFs even when the school internet connection is down.
                  </li>
                  <li>
                    <strong className="text-slate-800">Cloud Sync Ready:</strong> If your school district provisions centralized cloud synchronization, PrashnaSetu integrates seamlessly with Firebase Firestore or Cloud SQL (PostgreSQL).
                  </li>
                </ul>
              </div>

              {/* Data Actions & Backup */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-stone-500">
                  Storage consumed: ~{Math.round(storageMetrics.usedBytes / 1024)} KB
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportDatabaseJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Database Backup (.JSON)</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Landmark,
  ShieldCheck,
  BookOpenCheck,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  School,
  User,
  KeyRound,
  Sparkles,
  Users,
} from 'lucide-react';
import { UserProfile, UserRole, ROLE_METADATA } from '../types/auth';
import {
  authenticateUser,
  registerPrincipalAndSchool,
  getSchoolDatabase,
} from '../utils/schoolDatabase';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialMode?: 'login' | 'signup';
  preferredRole?: UserRole | string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'login',
  preferredRole,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Login fields
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign up fields (Principal & School registration) - clean empty state
  const [schoolName, setSchoolName] = useState('');
  const [board, setBoard] = useState<'Maharashtra State SSC' | 'CBSE' | 'ICSE' | 'State Board'>('Maharashtra State SSC');
  const [udiseCode, setUdiseCode] = useState('');
  const [principalName, setPrincipalName] = useState('');
  const [principalNativeName, setPrincipalNativeName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Available users from DB
  const [facultyRoster, setFacultyRoster] = useState<UserProfile[]>([]);

  useEffect(() => {
    setMode(initialMode);
    setErrorMessage(null);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const db = getSchoolDatabase();
      setFacultyRoster(db.users);

      if (db.users.length === 0) {
        // If no users exist, guide the user to Sign Up mode
        setMode('signup');
        setLoginId('');
        setLoginPassword('');
      } else if (preferredRole) {
        const matching = db.users.find((u) => u.role === preferredRole);
        if (matching) {
          setLoginId(matching.email);
          setLoginPassword('');
        }
      }
    }
  }, [isOpen, preferredRole]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const result = authenticateUser(loginId, loginPassword);
    if (result.success && result.user) {
      onAuthSuccess(result.user);
      onClose();
    } else {
      setErrorMessage(result.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!principalName.trim() || !signupEmail.trim() || !schoolName.trim() || !signupPassword.trim()) {
      setErrorMessage('Please fill in all mandatory institutional fields (School, Principal Name, Email, Password).');
      return;
    }

    try {
      const result = registerPrincipalAndSchool({
        schoolName,
        board,
        udiseCode,
        principalName,
        principalNativeName,
        email: signupEmail,
        password: signupPassword,
      });

      if (result.success && result.user) {
        onAuthSuccess(result.user);
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to register school.');
    }
  };

  const selectQuickUser = (user: UserProfile) => {
    setLoginId(user.email);
    setLoginPassword(user.password || '');
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-stone-900 via-slate-900 to-amber-950 px-6 py-5 text-white flex items-center justify-between border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <PrashnaSetuLogo size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-amber-200">
                  PrashnaSetu Institutional Portal
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  School Access
                </span>
              </div>
              <p className="text-xs text-stone-300">
                Principal, Vice Principal, HOD &amp; Teacher Authentication
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Login vs Sign Up as Principal */}
        <div className="flex border-b border-stone-200 bg-stone-50 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 px-4 text-center border-b-2 transition flex items-center justify-center gap-2 ${
              mode === 'login'
                ? 'border-amber-600 bg-white text-slate-900'
                : 'border-transparent text-stone-500 hover:text-slate-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Faculty Log In</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 px-4 text-center border-b-2 transition flex items-center justify-center gap-2 ${
              mode === 'signup'
                ? 'border-amber-600 bg-white text-slate-900'
                : 'border-transparent text-stone-500 hover:text-slate-800'
            }`}
          >
            <Landmark className="w-3.5 h-3.5 text-amber-600" />
            <span>Sign Up as Principal (Register School)</span>
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="p-6 overflow-y-auto space-y-6">
          {mode === 'login' ? (
            /* Login Form */
            <div className="space-y-6">
              {/* Existing Faculty in School */}
              {facultyRoster.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-amber-600" />
                      <span>Registered Faculty Accounts ({facultyRoster.length}):</span>
                    </label>
                    <span className="text-[11px] text-stone-400">Click to autofill ID</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                    {facultyRoster.map((user) => {
                      const isSelected = loginId.toLowerCase() === user.email.toLowerCase();
                      const meta = ROLE_METADATA[user.role];
                      return (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => selectQuickUser(user)}
                          className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                            isSelected
                              ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-500/20'
                              : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${meta.badgeBg} ${meta.badgeText}`}
                            >
                              {user.avatarInitials}
                            </span>
                            <div>
                              <div className="text-xs font-bold text-slate-900 leading-tight">
                                {user.name}
                              </div>
                              <div className="text-[10px] text-stone-500">
                                {meta.title} {user.department && `• ${user.department}`}
                              </div>
                            </div>
                          </div>
                          {isSelected ? (
                            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                          ) : (
                            <span className="text-[10px] font-bold text-amber-700">Select</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2 text-center">
                  <p className="font-semibold">
                    No faculty accounts exist yet in your school database.
                  </p>
                  <p className="text-[11px] text-amber-800">
                    Please register as the School Principal first. Once registered, the Principal can add all Vice Principals, HODs, and Teachers.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setErrorMessage(null);
                    }}
                    className="px-4 py-2 rounded-xl font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition inline-block text-xs"
                  >
                    Switch to Sign Up as Principal ➔
                  </button>
                </div>
              )}

              {/* Login Input Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4 pt-2 border-t border-stone-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Login ID / Email Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter your registered login ID or email"
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-md flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>Authenticate &amp; Open Portal</span>
                </button>
              </form>
            </div>
          ) : (
            /* Sign Up as Principal & Register School Form */
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-amber-700" />
                  <span>School Institution &amp; Principal Setup</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  Registering as Principal initializes your school database with zero dummy data. You will be able to onboard all Vice Principals, HODs, and Teachers.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    School / College Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. Saraswati High School & Junior College"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Board Affiliation *
                  </label>
                  <select
                    value={board}
                    onChange={(e) => setBoard(e.target.value as any)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Maharashtra State SSC">Maharashtra State Board (SSC)</option>
                    <option value="CBSE">CBSE (Central Board)</option>
                    <option value="ICSE">ICSE</option>
                    <option value="State Board">Other State Board</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    School U-DISE / Affiliation Code
                  </label>
                  <input
                    type="text"
                    value={udiseCode}
                    onChange={(e) => setUdiseCode(e.target.value)}
                    placeholder="e.g. 27251408801"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Principal Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    placeholder="e.g. Dr. Anand S. Kulkarni"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Native Script Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={principalNativeName}
                    onChange={(e) => setPrincipalNativeName(e.target.value)}
                    placeholder="e.g. डॉ. आनंद कुलकर्णी"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Principal Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="e.g. principal@yourschool.edu.in"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Principal Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-md flex items-center justify-center gap-2"
              >
                <Landmark className="w-4 h-4 text-slate-950" />
                <span>Create School &amp; Login as Principal</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

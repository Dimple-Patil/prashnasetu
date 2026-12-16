import React, { useState } from 'react';
import {
  FileText,
  PlayCircle,
  Printer,
  Sparkles,
  Library,
  Download,
  PlusCircle,
  ChevronDown,
  LayoutDashboard,
  UserCheck,
  GraduationCap,
  Compass,
  Users,
  Lock,
  LogOut,
  Landmark,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { ExamPaper } from '../types/exam';
import { UserProfile, ROLE_METADATA } from '../types/auth';
import { AcademicTheme, THEMES } from '../types/theme';
import { exportExamPaperToPdf } from '../utils/pdfGenerator';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';
import { isPaperDownloadUnlocked } from '../utils/approvalWorkflow';

export type AppTab =
  | 'overview'
  | 'dashboard'
  | 'patterns'
  | 'faculty'
  | 'generator'
  | 'paper'
  | 'quiz'
  | 'library';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  currentExam: ExamPaper | null;
  theme: AcademicTheme;
  onChangeTheme: (theme: AcademicTheme) => void;
  onNewExam: () => void;
  onPrint: () => void;
  onShowToast: (msg: string) => void;
  currentUser: UserProfile | null;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentExam,
  theme,
  onChangeTheme,
  onNewExam,
  onPrint,
  onShowToast,
  currentUser,
  onOpenAuth,
  onLogout,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const currentThemeConfig = THEMES[theme] || THEMES.prashnasetu;

  const handleDirectPdf = () => {
    if (!currentExam) return;
    if (!isPaperDownloadUnlocked(currentExam)) {
      onShowToast(
        '🔒 Download Locked: Question paper is currently in preview form. Awaiting final authorization from School Principal.'
      );
      return;
    }
    try {
      const doc = exportExamPaperToPdf(currentExam, { includeAnswers: false });
      const filename = `${currentExam.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_PrashnaSetu.pdf`;
      doc.save(filename);
      onShowToast(`📥 Downloaded ${filename}`);
    } catch (e: any) {
      console.error(e);
      onShowToast('Could not download PDF.');
    }
  };

  const roleMeta = currentUser ? ROLE_METADATA[currentUser.role] : null;

  return (
    <header
      className={`no-print ${currentThemeConfig.headerBg} border-b ${currentThemeConfig.headerBorder} text-slate-100 sticky top-0 z-40 shadow-md backdrop-blur-md transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo & Title */}
          <div
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 cursor-pointer select-none shrink-0 group"
            title="PrashnaSetu Homepage"
          >
            <PrashnaSetuLogo size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-black text-lg sm:text-xl tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent group-hover:brightness-110 transition">
                  PrashnaSetu
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  प्रश्नसेतू
                </span>
              </div>
              <p className="text-[10px] text-amber-200/70 hidden sm:block tracking-wide">
                Institutional Exam Blueprint Engine
              </p>
            </div>
          </div>

          {/* Clean, Decluttered Navigation Bar */}
          <nav className="hidden md:flex items-center gap-1 bg-black/25 px-1.5 py-1 rounded-xl border border-white/10 text-xs font-medium">
            {/* Overview */}
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'overview'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>

            {/* Dashboard (with Incoming Approvals) */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
              <span>Dashboard</span>
            </button>

            {/* Blueprint Studio */}
            <button
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'generator'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Blueprint Studio</span>
            </button>

            {/* Paper Preview */}
            <button
              onClick={() => setActiveTab('paper')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all relative ${
                activeTab === 'paper'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-300" />
              <span>Paper</span>
              {currentExam && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              )}
            </button>

            {/* Quiz Mode */}
            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'quiz'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5 text-sky-300" />
              <span>Quiz</span>
            </button>

            {/* Archive Library */}
            <button
              onClick={() => setActiveTab('library')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'library'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Library className="w-3.5 h-3.5 text-stone-300" />
              <span>Archive</span>
            </button>

            {/* Paper Patterns (Principal & Vice Principal) */}
            {(currentUser?.role === 'principal' || currentUser?.role === 'vice_principal') && (
              <button
                onClick={() => setActiveTab('patterns')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'patterns'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-amber-300 hover:text-white hover:bg-white/10 font-medium'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Patterns</span>
              </button>
            )}

            {/* Faculty (Principal Only) */}
            {currentUser?.role === 'principal' && (
              <button
                onClick={() => setActiveTab('faculty')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'faculty'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-amber-300 hover:text-white hover:bg-white/10 font-medium'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Faculty</span>
              </button>
            )}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 shrink-0">
            {/* User Profile / Auth Control */}
            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 transition"
                >
                  <span
                    className={`w-5 h-5 rounded-md font-black text-[10px] flex items-center justify-center ${
                      currentUser.role === 'principal'
                        ? 'bg-amber-500 text-slate-950'
                        : currentUser.role === 'vice_principal'
                        ? 'bg-sky-500 text-slate-950'
                        : currentUser.role === 'hod'
                        ? 'bg-purple-500 text-white'
                        : 'bg-emerald-500 text-slate-950'
                    }`}
                  >
                    {currentUser.avatarInitials}
                  </span>
                  <div className="text-left hidden lg:block max-w-[120px]">
                    <div className="truncate font-bold leading-tight">{currentUser.name.split(' ')[0]}</div>
                    <div className="text-[9px] text-amber-300 truncate">
                      {roleMeta?.title.split(' ')[0]}
                    </div>
                  </div>
                  <ChevronDown className="w-3 h-3 text-stone-300" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-stone-700 rounded-2xl shadow-2xl p-2 z-50 text-xs text-white space-y-2">
                    <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                      <div className="font-bold text-amber-300">{currentUser.name}</div>
                      {currentUser.nativeName && (
                        <div className="text-[11px] text-stone-300">{currentUser.nativeName}</div>
                      )}
                      <div className="text-[10px] text-stone-400 mt-1">{currentUser.designation}</div>
                      <div className="text-[10px] text-stone-400 truncate">{currentUser.schoolName}</div>
                      <div className="mt-1.5">
                        <span
                          className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${roleMeta?.badgeBg} ${roleMeta?.badgeText}`}
                        >
                          {roleMeta?.title}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {(currentUser.role === 'principal' || currentUser.role === 'vice_principal') && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('patterns');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition flex items-center gap-2 text-amber-300 font-semibold"
                        >
                          <Layers className="w-3.5 h-3.5 text-amber-400" />
                          <span>Subject Paper Patterns</span>
                        </button>
                      )}

                      {currentUser.role === 'principal' && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('faculty');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition flex items-center gap-2 text-amber-300 font-semibold"
                        >
                          <Users className="w-3.5 h-3.5 text-amber-400" />
                          <span>Manage School Faculty</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('dashboard');
                          setShowUserMenu(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition flex items-center gap-2 text-stone-200"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
                        <span>Incoming Approvals</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenAuth('login');
                          setShowUserMenu(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition flex items-center gap-2 text-stone-200"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-stone-400" />
                        <span>Switch User / Role</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onLogout();
                          setShowUserMenu(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-500/20 transition flex items-center gap-2 text-rose-300 border-t border-slate-800 pt-2"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-400" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 transition flex items-center gap-1"
                >
                  <Lock className="w-3 h-3 text-amber-300" />
                  <span>Log In</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition flex items-center gap-1 shadow-sm"
                >
                  <Landmark className="w-3 h-3" />
                  <span>Register</span>
                </button>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              onClick={onNewExam}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-sm transition active:scale-95 shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5 text-slate-950" />
              <span>New Paper</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row (Horizontal Scroll for small screens) */}
        <div className="md:hidden flex items-center gap-1 overflow-x-auto pb-2 pt-1 border-t border-white/10 text-xs scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
              activeTab === 'overview' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-stone-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
              activeTab === 'dashboard' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-stone-300'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('generator')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
              activeTab === 'generator' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-stone-300'
            }`}
          >
            Blueprint
          </button>
          <button
            onClick={() => setActiveTab('paper')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
              activeTab === 'paper' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-stone-300'
            }`}
          >
            Paper
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
              activeTab === 'quiz' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-stone-300'
            }`}
          >
            Quiz
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
              activeTab === 'library' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-stone-300'
            }`}
          >
            Archive
          </button>
          {(currentUser?.role === 'principal' || currentUser?.role === 'vice_principal') && (
            <button
              onClick={() => setActiveTab('patterns')}
              className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
                activeTab === 'patterns' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-amber-300'
              }`}
            >
              Patterns
            </button>
          )}
          {currentUser?.role === 'principal' && (
            <button
              onClick={() => setActiveTab('faculty')}
              className={`px-2.5 py-1 rounded-md shrink-0 font-medium ${
                activeTab === 'faculty' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-amber-300'
              }`}
            >
              Faculty
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

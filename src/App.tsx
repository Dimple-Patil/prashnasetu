/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header, AppTab } from './components/Header';
import { WebsiteOverview } from './components/WebsiteOverview';
import { SchoolDashboard } from './components/SchoolDashboard';
import { PrincipalFacultyManager } from './components/PrincipalFacultyManager';
import { SubjectPatternManager } from './components/SubjectPatternManager';
import { AuthModal } from './components/AuthModal';
import { BlueprintStudio } from './components/BlueprintStudio';
import { ExamPaperView } from './components/ExamPaperView';
import { InteractiveQuiz } from './components/InteractiveQuiz';
import { SavedExamsLibrary } from './components/SavedExamsLibrary';
import {
  DifficultyRatio,
  ExamPaper,
  PaperPattern,
  Question,
  TeacherProfile,
  OverallDifficultyTier,
  ExtractedLesson,
  SubjectPaperPattern,
} from './types/exam';
import { UserProfile } from './types/auth';
import { AcademicTheme } from './types/theme';
import { exportExamPaperToPdf } from './utils/pdfGenerator';
import {
  getCurrentAuthUser,
  setCurrentAuthUser,
  getSchoolDatabase,
  getSubjectPatterns,
} from './utils/schoolDatabase';
import { Sparkles, CheckCircle2, AlertCircle, FileText, PlayCircle } from 'lucide-react';

const SAVED_PAPERS_STORAGE_KEY = 'examcraft_saved_papers_v2';
const LEGACY_SAVED_PAPERS_KEY = 'examcraft_saved_papers';

export default function App() {
  // Website Overview is loaded first as requested
  const [activeTab, setActiveTab] = useState<AppTab>('overview');

  const [currentExam, setCurrentExam] = useState<ExamPaper | null>(null);

  // Authenticated user state across 4 roles: principal, vice_principal, hod, teacher
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return getCurrentAuthUser();
  });

  // Auth modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authPreferredRole, setAuthPreferredRole] = useState<string | undefined>(undefined);

  const [selectedSubjectPreset, setSelectedSubjectPreset] = useState<string | undefined>(undefined);

  // Official per-subject paper patterns managed by Principal & Vice Principal
  const [subjectPatterns, setSubjectPatterns] = useState<SubjectPaperPattern[]>(() =>
    getSubjectPatterns()
  );

  const refreshSubjectPatterns = () => {
    setSubjectPatterns(getSubjectPatterns());
  };

  const [theme, setTheme] = useState<AcademicTheme>(() => {
    try {
      const stored = localStorage.getItem('examcraft_academic_theme');
      if (stored === 'prashnasetu' || stored === 'vedic' || stored === 'classic') {
        return stored as AcademicTheme;
      }
    } catch (e) {
      // ignore
    }
    return 'prashnasetu';
  });

  const [savedExams, setSavedExams] = useState<ExamPaper[]>(() => {
    try {
      // Remove any legacy pre-existing or sample papers across all logins
      localStorage.removeItem(LEGACY_SAVED_PAPERS_KEY);
      const stored = localStorage.getItem(SAVED_PAPERS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      // ignore
    }
    return [];
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync saved papers to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PAPERS_STORAGE_KEY, JSON.stringify(savedExams));
    } catch (e) {
      // ignore
    }
  }, [savedExams]);

  // Sync theme to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('examcraft_academic_theme', theme);
    } catch (e) {
      // ignore
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleOpenAuth = (mode: 'login' | 'signup' = 'login', role?: string) => {
    setAuthModalMode(mode);
    setAuthPreferredRole(role);
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setCurrentAuthUser(user);
    refreshSubjectPatterns();
    showToast(`✨ Welcome, ${user.name} (${user.designation})!`);

    // Direct user to appropriate view based on role
    if (user.role === 'principal') {
      setActiveTab('faculty');
    } else if (user.role === 'vice_principal') {
      setActiveTab('patterns');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentAuthUser(null);
    refreshSubjectPatterns();
    setActiveTab('overview');
    showToast('👋 You have successfully logged out.');
  };

  // Bridge UserProfile to legacy TeacherProfile interface for BlueprintStudio/Dashboard
  const currentTeacherBridge: TeacherProfile | null = currentUser
    ? {
        id: currentUser.id,
        name: currentUser.name,
        marathiName: currentUser.nativeName,
        email: currentUser.email,
        schoolName: currentUser.schoolName,
        designation: currentUser.designation,
        subject: currentUser.department || 'General Subject',
        board: currentUser.board,
        avatarInitials: currentUser.avatarInitials,
      }
    : null;

  const handleGenerateExam = async (params: {
    schoolName: string;
    title: string;
    subject: string;
    grade: string;
    pattern: PaperPattern;
    difficultyRatio: DifficultyRatio;
    difficultyTier?: OverallDifficultyTier;
    syllabusText: string;
    syllabusTopics: string[];
    lessons?: ExtractedLesson[];
    pdfBase64?: string;
    officialPattern?: SubjectPaperPattern | null;
  }) => {
    setIsGenerating(true);
    setGenerationStep('Analyzing blueprint structure...');

    try {
      const stepTimer1 = setTimeout(() => {
        setGenerationStep('Aligning questions with syllabus & textbook...');
      }, 1200);

      const stepTimer2 = setTimeout(() => {
        setGenerationStep('Synthesizing questions & step-by-step answer rubrics...');
      }, 2500);

      const { officialPattern, ...requestBody } = params;

      const response = await fetch('/api/generate-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      const data = await response.json();

      if (data.success && data.exam) {
        const initialStatus = currentUser?.role === 'principal' ? 'approved_published' : 'draft';
        const generatedExam: ExamPaper = {
          ...data.exam,
          approvalStatus: initialStatus,
          authorId: currentUser?.id,
          authorName: currentUser?.name || 'Subject Teacher',
          authorRole: currentUser?.role || 'teacher',
          department: currentUser?.department || data.exam.subject,
          officialPatternId: officialPattern?.id,
          officialPatternSetBy: officialPattern?.createdByName,
          officialPatternSetByRole: officialPattern?.createdByRole,
          approvalHistory: [
            {
              role: (currentUser?.role as any) || 'teacher',
              action: 'submitted',
              userName: currentUser?.name || 'Subject Teacher',
              userEmail: currentUser?.email || 'teacher@school.edu.in',
              timestamp: new Date().toISOString(),
              comment: officialPattern
                ? `Generated strictly on official paper pattern "${officialPattern.pattern.name}" set by ${officialPattern.createdByName}.`
                : 'Initial paper and step-by-step marking rubrics generated in Blueprint Studio.',
            },
          ],
        };

        setCurrentExam(generatedExam);
        setSavedExams((prev) => [generatedExam, ...prev.filter((e) => e.id !== generatedExam.id)]);
        setActiveTab('paper');
        showToast(
          currentUser?.role === 'teacher'
            ? `✨ Generated paper! In Preview Mode — click "Send for Approval to HOD" to begin senior sign-off.`
            : `✨ Generated ${generatedExam.totalMarks} Marks exam paper in preview form!`
        );
      } else {
        throw new Error(data.error || 'Failed to generate exam paper.');
      }
    } catch (err: any) {
      console.error(err);
      showToast(`⚠️ Generation notice: ${err.message || 'Check inputs.'}`);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleUpdateQuestion = (updatedQuestion: Question) => {
    if (!currentExam) return;

    const updatedSections = currentExam.sections.map((sec) => {
      if (sec.blueprint.id !== updatedQuestion.sectionId) return sec;
      return {
        ...sec,
        questions: sec.questions.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q)),
      };
    });

    const updatedExam: ExamPaper = {
      ...currentExam,
      sections: updatedSections,
    };

    setCurrentExam(updatedExam);
    setSavedExams((prev) => prev.map((e) => (e.id === updatedExam.id ? updatedExam : e)));
    showToast('Question updated successfully.');
  };

  const handleRegenerateQuestion = async (
    question: Question,
    mode: 'easier' | 'harder' | 'different'
  ) => {
    if (!currentExam) return;

    showToast('🔄 Regenerating question with cognitive rubric...');
    try {
      const response = await fetch('/api/regenerate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam: currentExam,
          questionId: question.id,
          teacherInstruction: `Generate a ${mode} variation maintaining Bloom taxonomy level ${question.cognitiveLevel}.`,
        }),
      });

      const data = await response.json();
      if (data.success && data.question) {
        handleUpdateQuestion(data.question);
        showToast('✨ Question refreshed.');
      }
    } catch (e) {
      console.error(e);
      showToast('Could not regenerate question.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleNavigateToBlueprint = (subjectPreset?: string) => {
    if (subjectPreset) {
      setSelectedSubjectPreset(subjectPreset);
    }
    setActiveTab('generator');
  };

  const handleUpdateExam = (updatedExam: ExamPaper) => {
    setCurrentExam(updatedExam);
    setSavedExams((prev) => prev.map((e) => (e.id === updatedExam.id ? updatedExam : e)));
  };

  const handleDirectPdfDownload = (exam: ExamPaper) => {
    if (exam.approvalStatus !== 'approved_published') {
      showToast('🔒 Download Locked: Question paper is currently in preview form. Awaiting final authorization from the School Principal.');
      return;
    }
    try {
      const doc = exportExamPaperToPdf(exam, { includeAnswers: false });
      const filename = `${exam.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_PrashnaSetu.pdf`;
      doc.save(filename);
      showToast(`📥 Downloaded ${filename}`);
    } catch (e: any) {
      console.error(e);
      showToast('Could not download PDF.');
    }
  };

  const handleSelectExamFromLibrary = (exam: ExamPaper) => {
    setCurrentExam(exam);
    setActiveTab('paper');
    showToast(`Loaded ${exam.title}.`);
  };

  const handleDeleteExam = (id: string) => {
    const remaining = savedExams.filter((e) => e.id !== id);
    setSavedExams(remaining);
    if (currentExam?.id === id) {
      setCurrentExam(remaining.length > 0 ? remaining[0] : null);
    }
    showToast('Question paper deleted.');
  };

  const handleDeleteAllExams = () => {
    setSavedExams([]);
    setCurrentExam(null);
    try {
      localStorage.removeItem(LEGACY_SAVED_PAPERS_KEY);
      localStorage.setItem(SAVED_PAPERS_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
    showToast('All question papers have been deleted.');
  };

  const handleLaunchQuiz = (exam: ExamPaper) => {
    setCurrentExam(exam);
    setActiveTab('quiz');
  };

  // Get active principal from DB if already registered
  const defaultPrincipal = getSchoolDatabase().users.find((u) => u.role === 'principal');

  return (
    <div className="min-h-screen bg-stone-100/70 text-slate-900 flex flex-col font-sans selection:bg-amber-500 selection:text-white">
      {/* Top Collegiate Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentExam={currentExam}
        theme={theme}
        onChangeTheme={setTheme}
        onNewExam={() => setActiveTab('generator')}
        onPrint={handlePrint}
        onShowToast={showToast}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Unified 4-Role Authentication & School Registration Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authModalMode}
        preferredRole={authPreferredRole}
      />

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="no-print fixed bottom-6 right-6 z-50 animate-bounce duration-300">
          <div className="bg-slate-950 text-white px-4 py-3 rounded-2xl shadow-2xl border border-amber-600/40 flex items-center gap-2.5 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* Tab 1: Website Overview / Homepage (Loads First) */}
        {activeTab === 'overview' && (
          <WebsiteOverview
            onOpenLogin={(role) => handleOpenAuth('login', role)}
            onOpenSignUp={() => handleOpenAuth('signup')}
            onExploreDemo={() => setActiveTab('dashboard')}
            currentUser={currentUser}
          />
        )}

        {/* Tab 2: School Academic Dashboard & Recharts Analytics */}
        {activeTab === 'dashboard' && (
          <SchoolDashboard
            currentTeacher={currentTeacherBridge}
            currentUser={currentUser}
            onOpenAuth={(mode, role) => handleOpenAuth(mode || 'login', role)}
            onNavigateToBlueprint={handleNavigateToBlueprint}
            onPreviewSamplePaper={(exam) => {
              setCurrentExam(exam);
              setActiveTab('paper');
            }}
            onDirectPdfDownload={handleDirectPdfDownload}
            savedExams={savedExams}
            onUpdateExam={handleUpdateExam}
            onShowToast={showToast}
            subjectPatterns={subjectPatterns}
            onNavigateToPatterns={() => setActiveTab('patterns')}
          />
        )}

        {/* Tab 3: Principal's Faculty Roster Management */}
        {activeTab === 'faculty' && (
          (currentUser?.role === 'principal' || defaultPrincipal) ? (
            <PrincipalFacultyManager
              currentPrincipal={(currentUser?.role === 'principal' ? currentUser : defaultPrincipal)!}
              onShowToast={showToast}
            />
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-stone-200 text-center max-w-lg mx-auto space-y-4 my-12 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center font-bold text-2xl">
                🏛️
              </div>
              <h3 className="font-serif font-bold text-xl text-slate-900">
                School Principal Setup Required
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                All dummy seed accounts have been removed. To start managing your faculty roster and add Vice Principals, HODs, and Teachers, please register as Principal first.
              </p>
              <button
                type="button"
                onClick={() => handleOpenAuth('signup')}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-sm"
              >
                Sign Up as Principal (Register School) ➔
              </button>
            </div>
          )
        )}

        {/* Tab 3B: Official Subject Paper Patterns (Principal & Vice Principal) */}
        {activeTab === 'patterns' && (
          currentUser && (currentUser.role === 'principal' || currentUser.role === 'vice_principal') ? (
            <SubjectPatternManager
              currentUser={currentUser}
              subjectPatterns={subjectPatterns}
              onPatternsUpdated={refreshSubjectPatterns}
              onShowToast={showToast}
            />
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-stone-200 text-center max-w-lg mx-auto space-y-4 my-12 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center font-bold text-2xl">
                📋
              </div>
              <h3 className="font-serif font-bold text-xl text-slate-900">
                Principal or Vice Principal Access Required
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Only the School Principal and Vice Principal can define or modify official per-subject examination paper patterns. Subject teachers automatically see their assigned subject's official format in the Pattern Studio.
              </p>
              <button
                type="button"
                onClick={() => handleOpenAuth('login', 'principal')}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-sm"
              >
                Sign In as Principal / Vice Principal ➔
              </button>
            </div>
          )
        )}

        {/* Tab 4: Blueprint Studio */}
        {activeTab === 'generator' && (
          <BlueprintStudio
            onGenerateExam={handleGenerateExam}
            isGenerating={isGenerating}
            generationStep={generationStep}
            currentTeacher={currentTeacherBridge}
            currentUser={currentUser}
            subjectPatterns={subjectPatterns}
            onNavigateToPatternManager={
              currentUser?.role === 'principal' || currentUser?.role === 'vice_principal'
                ? () => setActiveTab('patterns')
                : undefined
            }
            onOpenAuthModal={() => handleOpenAuth('login')}
            initialSubjectPreset={selectedSubjectPreset}
          />
        )}

        {/* Tab 5: Exam Paper View & Rubrics */}
        {activeTab === 'paper' && (
          currentExam ? (
            <ExamPaperView
              exam={currentExam}
              theme={theme}
              onUpdateQuestion={handleUpdateQuestion}
              onRegenerateQuestion={handleRegenerateQuestion}
              onStartQuiz={() => setActiveTab('quiz')}
              onPrint={handlePrint}
              onShowToast={showToast}
              currentUser={currentUser}
              onUpdateExam={handleUpdateExam}
              onOpenAuth={() => handleOpenAuth('login')}
            />
          ) : (
            <div className="bg-white rounded-3xl p-10 border border-stone-200 text-center max-w-lg mx-auto space-y-4 my-12 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-xl text-slate-900">
                No Question Paper Selected
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                There are currently no question papers loaded. Generate a new syllabus-aligned question paper in Blueprint Studio to view and print it here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('generator')}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-sm"
              >
                Create New Question Paper ➔
              </button>
            </div>
          )
        )}

        {/* Tab 6: Interactive Student Quiz */}
        {activeTab === 'quiz' && (
          currentExam ? (
            <InteractiveQuiz
              exam={currentExam}
              onExitQuiz={() => setActiveTab('paper')}
            />
          ) : (
            <div className="bg-white rounded-3xl p-10 border border-stone-200 text-center max-w-lg mx-auto space-y-4 my-12 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-800 mx-auto flex items-center justify-center">
                <PlayCircle className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-xl text-slate-900">
                No Quiz Paper Available Yet
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Generate a question paper first in Blueprint Studio to launch the interactive student quiz mode.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('generator')}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
              >
                Go to Blueprint Studio ➔
              </button>
            </div>
          )
        )}

        {/* Tab 7: Examination Archive */}
        {activeTab === 'library' && (
          <SavedExamsLibrary
            exams={savedExams}
            currentExamId={currentExam?.id}
            onSelectExam={handleSelectExamFromLibrary}
            onDeleteExam={handleDeleteExam}
            onDeleteAllExams={handleDeleteAllExams}
            onCreateNewPaper={() => setActiveTab('generator')}
            onLaunchQuiz={handleLaunchQuiz}
            onPrintExam={(exam) => {
              setCurrentExam(exam);
              handlePrint();
            }}
          />
        )}
      </main>

      {/* PrashnaSetu Educator Footer */}
      <footer className="no-print border-t border-stone-200 bg-white/90 py-6 text-center text-xs text-stone-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-serif font-medium text-slate-800">
            © 2026 PrashnaSetu • Institutional Examination Blueprint Platform • All School Disciplines
          </p>
          <div className="flex items-center gap-4 text-[11px] text-stone-500">
            <span>Official Curriculum Standards (SSC, CBSE, ICSE)</span>
            <span>•</span>
            <span>4-Tier Governance: Principal, VP, HOD, Teacher</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

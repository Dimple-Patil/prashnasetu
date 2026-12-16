import React from 'react';
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  FileText,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Download,
  Printer,
  Award,
  Clock,
  UserCheck,
  FileSpreadsheet,
  Cpu,
  BookMarked,
  Languages,
  Calculator,
  Atom,
  Globe,
  Feather,
  ChevronRight,
  HelpCircle,
  Landmark,
  Lock,
} from 'lucide-react';
import {
  ExamPaper,
  TeacherProfile,
  COGNITIVE_LEVEL_METADATA,
  SubjectPaperPattern,
} from '../types/exam';
import { SCHOOL_SUBJECTS } from '../data/schoolCurriculumPresets';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';
import { CognitiveDistributionSection } from './CognitiveDistributionSection';
import { ApprovalQueueWidget } from './ApprovalQueueWidget';
import { UserProfile } from '../types/auth';
import { findOfficialPatternInList } from '../utils/schoolDatabase';
import { formatDuration } from '../utils/examEngine';

interface SchoolDashboardProps {
  currentTeacher: TeacherProfile | null;
  currentUser?: UserProfile | null;
  onOpenAuth: (mode?: 'login' | 'signup', role?: string) => void;
  onNavigateToBlueprint: (subjectPreset?: string) => void;
  onPreviewSamplePaper: (paper: ExamPaper) => void;
  onDirectPdfDownload: (exam: ExamPaper) => void;
  savedExams?: ExamPaper[];
  onUpdateExam?: (exam: ExamPaper) => void;
  onShowToast?: (msg: string) => void;
  subjectPatterns?: SubjectPaperPattern[];
  onNavigateToPatterns?: () => void;
}

export const SchoolDashboard: React.FC<SchoolDashboardProps> = ({
  currentTeacher,
  currentUser,
  onOpenAuth,
  onNavigateToBlueprint,
  onPreviewSamplePaper,
  onDirectPdfDownload,
  savedExams,
  onUpdateExam,
  onShowToast,
  subjectPatterns = [],
  onNavigateToPatterns,
}) => {
  const allExams = savedExams || [];
  const isLeadership =
    currentUser?.role === 'principal' || currentUser?.role === 'vice_principal';
  const assignedSubjectPattern =
    currentUser?.department
      ? findOfficialPatternInList(currentUser.department, subjectPatterns)
      : undefined;
  const configuredCoreCount = SCHOOL_SUBJECTS.filter((s) =>
    Boolean(findOfficialPatternInList(s.name, subjectPatterns))
  ).length;

  const getSubjectIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookMarked':
        return <BookMarked className="w-5 h-5" />;
      case 'Languages':
        return <Languages className="w-5 h-5" />;
      case 'BookOpen':
        return <BookOpen className="w-5 h-5" />;
      case 'Calculator':
        return <Calculator className="w-5 h-5" />;
      case 'Atom':
        return <Atom className="w-5 h-5" />;
      case 'Globe':
        return <Globe className="w-5 h-5" />;
      case 'Feather':
        return <Feather className="w-5 h-5" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Introduction Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-slate-900 to-amber-950 text-white shadow-2xl border border-amber-600/30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(217,119,6,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative px-6 py-10 sm:px-10 sm:py-14 max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold backdrop-blur-sm">
                <PrashnaSetuLogo size="sm" />
                <span>Dedicated School &amp; Board Blueprint Engine</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight leading-tight text-stone-100">
                PrashnaSetu <span className="text-amber-400 font-normal">(Question Bridge)</span>
              </h1>

              <p className="text-base sm:text-lg text-stone-300 leading-relaxed font-sans">
                An intelligent academic platform for school teachers to generate syllabus-aligned examination papers, blueprints, and step-by-step marking rubrics.
                <span className="text-amber-300 font-semibold block mt-1">
                  Complete support for Marathi, Hindi, English, Mathematics, Science, and all school disciplines.
                </span>
              </p>

              {/* 4-Step Academic Workflow Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <span className="text-amber-400 font-bold block text-[11px]">Step 1</span>
                  <span className="font-semibold text-stone-200">Teacher Login</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <span className="text-amber-400 font-bold block text-[11px]">Step 2</span>
                  <span className="font-semibold text-stone-200">Paper Pattern</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <span className="text-amber-400 font-bold block text-[11px]">Step 3</span>
                  <span className="font-semibold text-stone-200">Syllabus / PDF</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <span className="text-amber-400 font-bold block text-[11px]">Step 4</span>
                  <span className="font-semibold text-stone-200">L1-L6 Sequence</span>
                </div>
              </div>
            </div>

            {/* Teacher Status & Primary Action Card */}
            <div className="w-full lg:w-96 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  Faculty Profile &amp; Status
                </span>
                {currentTeacher ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    Logged In
                  </span>
                ) : (
                  <span className="text-[11px] text-stone-400 font-medium">
                    Guest Faculty
                  </span>
                )}
              </div>

              {currentTeacher ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 font-black text-lg flex items-center justify-center shadow-md">
                      {currentTeacher.avatarInitials}
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-white">
                        {currentTeacher.name}
                      </h4>
                      <p className="text-xs text-amber-200 font-medium">
                        {currentTeacher.designation}
                      </p>
                      <p className="text-[11px] text-stone-400 truncate max-w-[200px]">
                        {currentTeacher.schoolName}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => onNavigateToBlueprint()}
                      className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:from-amber-400 hover:to-orange-400 transition shadow-lg flex items-center justify-center gap-2 group"
                    >
                      <span>Open Pattern Studio</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-center sm:text-left">
                  <p className="text-xs text-stone-300">
                    Sign in with your school faculty credentials to configure blueprints according to board standards (SSC, CBSE, ICSE).
                  </p>
                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      onClick={() => onOpenAuth('login')}
                      className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition flex items-center justify-center gap-2 shadow-md"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Faculty Login</span>
                    </button>
                    <button
                      onClick={() => onNavigateToBlueprint()}
                      className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-stone-300 hover:text-white bg-white/5 hover:bg-white/10 transition border border-white/10"
                    >
                      Proceed Directly to Blueprint
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Senior Approval & Moderation Hub */}
      <ApprovalQueueWidget
        currentUser={currentUser || null}
        exams={allExams}
        onPreviewExam={onPreviewSamplePaper}
        onUpdateExam={onUpdateExam}
        onDirectPdfDownload={onDirectPdfDownload}
        onOpenAuth={onOpenAuth}
        onShowToast={onShowToast}
        onNavigateToBlueprint={onNavigateToBlueprint}
      />

      {/* Role-Specific Official Subject Paper Pattern Banner */}
      {isLeadership && onNavigateToPatterns && (
        <section className="rounded-3xl bg-gradient-to-r from-[#06282E] via-[#0B3B42] to-[#082F36] text-white p-6 sm:p-7 border border-amber-500/30 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-full">
              <Landmark className="w-3.5 h-3.5" />
              <span>Institutional Paper Pattern Authority</span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-black text-white">
              Official Subject Paper Patterns ({configuredCoreCount}/{SCHOOL_SUBJECTS.length} Core Subjects Configured)
            </h3>
            <p className="text-xs sm:text-sm text-teal-100/85 leading-relaxed">
              Define the official section structure, question types, mark distribution, and time duration for every school subject. Every subject-assigned teacher will automatically see and generate question papers strictly in your approved format.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onNavigateToPatterns}
              className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-lg flex items-center justify-center gap-2"
            >
              <Layers className="w-4 h-4" />
              <span>Manage Subject Paper Patterns</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {!isLeadership && currentUser && currentUser.department && (
        <section
          className={`rounded-3xl p-6 border shadow-sm space-y-4 ${
            assignedSubjectPattern
              ? 'bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 border-emerald-300'
              : 'bg-white border-stone-200'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                  assignedSubjectPattern
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    Your Assigned Subject: {currentUser.department}
                  </span>
                  {assignedSubjectPattern && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-amber-300">
                      <Lock className="w-2.5 h-2.5" />
                      <span>Official Format Set</span>
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-lg font-black text-slate-900 mt-0.5">
                  {assignedSubjectPattern
                    ? assignedSubjectPattern.pattern.name
                    : 'Official Subject Format Pending'}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  {assignedSubjectPattern
                    ? `Configured by ${assignedSubjectPattern.createdByName} (${
                        assignedSubjectPattern.createdByRole === 'principal'
                          ? 'Principal'
                          : 'Vice Principal'
                      }) • ${assignedSubjectPattern.pattern.totalMarks} Marks • ${formatDuration(
                        assignedSubjectPattern.pattern.durationMinutes
                      )} • ${assignedSubjectPattern.pattern.sections.length} Sections`
                    : 'Your Principal or Vice Principal has not published an official pattern for your subject yet. You can still prepare papers using standard board presets.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToBlueprint(currentUser.department)}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white transition flex items-center justify-center gap-2 shrink-0 shadow-sm"
            >
              <span>
                {assignedSubjectPattern
                  ? 'Generate Paper in Official Format'
                  : `Open ${currentUser.department} Studio`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>

          {assignedSubjectPattern && (
            <div className="space-y-3 pt-2 border-t border-emerald-200/70">
              {assignedSubjectPattern.notes && (
                <p className="text-xs text-slate-700 bg-white/90 px-3.5 py-2 rounded-xl border border-emerald-200">
                  <span className="font-bold text-emerald-800">Note from Administration: </span>
                  {assignedSubjectPattern.notes}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {assignedSubjectPattern.pattern.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-3 rounded-xl bg-white border border-emerald-200/80 text-xs space-y-1"
                  >
                    <div className="font-bold text-slate-900 line-clamp-1">{sec.title}</div>
                    <div className="text-[11px] text-stone-500">
                      {sec.numberOfQuestions} Qs × {sec.marksPerQuestion}M
                      {sec.optionalChoiceCount &&
                      sec.optionalChoiceCount < sec.numberOfQuestions
                        ? ` (Attempt any ${sec.optionalChoiceCount})`
                        : ''}
                    </div>
                    <div className="text-xs font-black text-emerald-700">
                      {sec.totalSectionMarks} Marks
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* School Subjects Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-stone-200 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                School Curriculum
              </span>
            </div>
            <h2 className="font-serif font-black text-2xl text-slate-900 mt-1">
              All School Subjects Covered
            </h2>
            <p className="text-xs text-stone-500">
              Official syllabus topics, blueprint patterns, and sample questions across all major school disciplines
            </p>
          </div>

          <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-3 py-1.5 rounded-xl border border-stone-200">
            8 Core Subject Disciplines
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SCHOOL_SUBJECTS.map((sub) => {
            const officialPat = findOfficialPatternInList(sub.name, subjectPatterns);
            return (
              <div
                key={sub.id}
                onClick={() => onNavigateToBlueprint(sub.name)}
                className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${sub.color} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0`}
                    >
                      {getSubjectIcon(sub.iconName)}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                        {sub.board.split('/')[0]}
                      </span>
                      {officialPat && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                          Official Format • {officialPat.pattern.totalMarks}M
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-amber-800 transition">
                      {sub.name}
                    </h3>
                    <p className="text-xs font-medium text-amber-700 mt-0.5">
                      {sub.nativeName}
                    </p>
                    <p className="text-[11px] text-stone-500 line-clamp-2 mt-1.5">
                      {sub.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-amber-800 group-hover:text-amber-900">
                  <span className="text-[11px] text-stone-500 font-normal">
                    {officialPat
                      ? `${officialPat.pattern.sections.length} Official Sections`
                      : sub.gradeRange}
                  </span>
                  <span className="flex items-center gap-1">
                    <span>Create Exam Paper</span>
                    <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bloom's Cognitive Taxonomy Level Sequencing Explanation */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-800 border border-amber-400/40 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5 text-amber-800" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-black text-lg text-slate-900">
                  Cognitive Level Sequencing (Bloom's Taxonomy)
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                  NEP 2020 Aligned
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Every examination paper orders questions in strict sequence according to Bloom's 6 cognitive levels (L1 to L6):
              </p>
            </div>
          </div>
        </div>

        {/* 6 Cognitive Levels Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {Object.entries(COGNITIVE_LEVEL_METADATA).map(([key, meta]) => (
            <div
              key={key}
              className={`p-3.5 rounded-2xl border ${meta.badgeBorder} ${meta.badgeBg} flex flex-col justify-between space-y-2`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black px-2 py-0.5 rounded-lg bg-white shadow-xs ${meta.badgeText}`}>
                    {meta.code}
                  </span>
                  <span className={`w-2.5 h-2.5 rounded-full ${meta.dotColor}`} />
                </div>
                <h4 className={`font-bold text-xs mt-2 ${meta.badgeText}`}>
                  {meta.englishLabel}
                </h4>
                <p className="text-[11px] text-stone-600 font-medium">
                  Level {meta.levelNumber}
                </p>
              </div>
              <p className="text-[10px] text-stone-500 leading-tight">
                {meta.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recharts Cognitive Rigor & Curriculum Distribution Section */}
      <CognitiveDistributionSection
        exams={allExams}
        onNavigateToBlueprint={onNavigateToBlueprint}
      />
    </div>
  );
};

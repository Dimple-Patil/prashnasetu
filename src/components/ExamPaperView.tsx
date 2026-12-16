import React, { useState } from 'react';
import {
  Printer,
  Copy,
  Check,
  Edit3,
  RefreshCw,
  FileText,
  KeyRound,
  BarChart3,
  Sparkles,
  HelpCircle,
  Award,
  Clock,
  BookOpen,
  ArrowUpRight,
  Eye,
  Sliders,
  CheckCircle2,
  Trash2,
  PlayCircle,
  Download,
  ChevronDown,
  ShieldCheck,
  FileCheck,
  Lock,
  ArrowDown,
} from 'lucide-react';
import {
  CognitiveLevel,
  DifficultyLevel,
  ExamPaper,
  Question,
  COGNITIVE_LEVEL_METADATA,
} from '../types/exam';
import {
  calculateQuestionStats,
  formatDuration,
  getSectionPassageInfo,
} from '../utils/examEngine';
import { exportExamPaperToPdf } from '../utils/pdfGenerator';
import { AcademicTheme } from '../types/theme';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';
import { ApprovalStepperBanner } from './ApprovalStepperBanner';
import { isPaperDownloadUnlocked } from '../utils/approvalWorkflow';
import { UserProfile } from '../types/auth';

interface ExamPaperViewProps {
  exam: ExamPaper;
  theme: AcademicTheme;
  onUpdateQuestion: (question: Question) => void;
  onRegenerateQuestion: (
    question: Question,
    mode: 'easier' | 'harder' | 'different'
  ) => Promise<void>;
  onStartQuiz: () => void;
  onPrint: () => void;
  onShowToast?: (msg: string) => void;
  currentUser?: UserProfile | null;
  onUpdateExam?: (exam: ExamPaper) => void;
  onOpenAuth?: () => void;
}

export const ExamPaperView: React.FC<ExamPaperViewProps> = ({
  exam,
  theme,
  onUpdateQuestion,
  onRegenerateQuestion,
  onStartQuiz,
  onPrint,
  onShowToast,
  currentUser,
  onUpdateExam,
  onOpenAuth,
}) => {
  const [viewMode, setViewMode] = useState<'combined' | 'student' | 'teacher' | 'analytics'>(
    'combined'
  );
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Question>>({});
  const [isRegeneratingId, setIsRegeneratingId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [showPdfOptions, setShowPdfOptions] = useState(false);

  // Flatten all questions for stats
  const allQuestions = exam.sections.flatMap((s) => s.questions);
  const stats = calculateQuestionStats(allQuestions);

  // PDF Export using jsPDF supporting combined paper + attached answer key
  const handleDownloadPdf = (mode: 'combined' | 'student' | 'teacher' = 'combined') => {
    if (!isPaperDownloadUnlocked(exam)) {
      if (onShowToast) {
        onShowToast('🔒 PDF Download Locked: This question paper is currently in preview form. Awaiting final authorization from the School Principal.');
      }
      return;
    }
    setIsExportingPdf(true);
    setShowPdfOptions(false);
    try {
      const doc = exportExamPaperToPdf(exam, {
        includeAnswers: mode === 'teacher',
        combinedPaperAndAnswerKey: mode === 'combined',
      });
      const sanitizedTitle = exam.title.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename =
        mode === 'combined'
          ? `${sanitizedTitle}_QuestionPaper_With_Attached_AnswerKey.pdf`
          : mode === 'teacher'
          ? `${sanitizedTitle}_Teacher_AnswerKey.pdf`
          : `${sanitizedTitle}_QuestionPaper.pdf`;
      doc.save(filename);
      if (onShowToast) {
        onShowToast(`📥 Downloaded ${filename} successfully!`);
      }
    } catch (err: any) {
      console.error('PDF export error:', err);
      if (onShowToast) {
        onShowToast('Could not generate PDF. Please try again.');
      }
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleStartEdit = (q: Question) => {
    setEditingQuestionId(q.id);
    setEditFormData({
      questionText: q.questionText,
      correctAnswer: q.correctAnswer,
      detailedExplanation: q.detailedExplanation,
      marks: q.marks,
    });
  };

  const handleSaveEdit = (original: Question) => {
    const updated: Question = {
      ...original,
      questionText: editFormData.questionText || original.questionText,
      correctAnswer: editFormData.correctAnswer || original.correctAnswer,
      detailedExplanation:
        editFormData.detailedExplanation || original.detailedExplanation,
      marks: editFormData.marks || original.marks,
    };
    onUpdateQuestion(updated);
    setEditingQuestionId(null);
  };

  const handleRegen = async (
    q: Question,
    mode: 'easier' | 'harder' | 'different'
  ) => {
    setIsRegeneratingId(q.id);
    try {
      await onRegenerateQuestion(q, mode);
    } finally {
      setIsRegeneratingId(null);
    }
  };

  const handleCopyText = () => {
    let text = `${exam.schoolName.toUpperCase()}\n${exam.title.toUpperCase()}\n`;
    text += `Subject: ${exam.subject} | Grade: ${exam.grade} | Max Marks: ${exam.totalMarks} | Duration: ${formatDuration(exam.paperPattern.durationMinutes)}\n\n`;
    text += `GENERAL INSTRUCTIONS:\n`;
    exam.paperPattern.generalInstructions.forEach((inst, i) => {
      text += `${i + 1}. ${inst}\n`;
    });
    text += `\n`;

    exam.sections.forEach((sec, sIdx) => {
      text += `\n==============================\n${sec.blueprint.title.toUpperCase()}\n${sec.blueprint.instruction}\n==============================\n\n`;

      const passageInfo = getSectionPassageInfo(exam.subject, sec, sIdx);
      if (passageInfo) {
        text += `[${passageInfo.title}]\n\n`;
        text += `${passageInfo.passage}\n\n`;
        text += `[${passageInfo.subtitle}]\n\n`;
      }

      sec.questions.forEach((q) => {
        text += `Q${q.questionNumber}. ${q.questionText}  [${q.marks} Mark${q.marks > 1 ? 's' : ''}]\n`;
        if (q.options && q.options.length > 0) {
          q.options.forEach((opt, oIdx) => {
            text += `   (${String.fromCharCode(65 + oIdx)}) ${opt}\n`;
          });
        }
        if (q.choiceOptionText) {
          text += `   ${q.choiceOptionText}\n`;
        }
        text += `\n`;
      });
    });

    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const getDifficultyColor = (diff: DifficultyLevel) => {
    switch (diff) {
      case 'easy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'medium':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'hard':
        return 'bg-rose-100 text-rose-800 border-rose-200';
    }
  };

  const getCognitiveColor = (cog: CognitiveLevel) => {
    switch (cog) {
      case 'remembering':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'understanding':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'applying':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'analyzing':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'evaluating':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'creating':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const isDownloadUnlocked = isPaperDownloadUnlocked(exam);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* 4-Tier Approval Stepper & Governance Pipeline Banner */}
      <ApprovalStepperBanner
        exam={exam}
        currentUser={currentUser || null}
        onUpdateExam={onUpdateExam || (() => {})}
        onShowToast={onShowToast || (() => {})}
        onOpenAuth={onOpenAuth || (() => {})}
      />

      {/* Official School Paper Pattern Attribution Badge */}
      {exam.officialPatternSetBy && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Generated strictly on Official Subject Format:{' '}
              <strong className="font-bold">{exam.paperPattern.name}</strong>
            </span>
          </div>
          <span className="font-semibold text-emerald-800">
            Mandated by {exam.officialPatternSetBy} (
            {exam.officialPatternSetByRole === 'principal'
              ? 'Principal'
              : 'Vice Principal'}
            )
          </span>
        </div>
      )}

      {/* View Switcher & Action Toolbar */}
      <div className="no-print bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Perspectives */}
        <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1.5 rounded-xl self-start md:self-auto text-xs font-semibold">
          <button
            onClick={() => setViewMode('combined')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition ${
              viewMode === 'combined'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Paper + Attached Answer Key</span>
          </button>

          <button
            onClick={() => setViewMode('student')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition ${
              viewMode === 'student'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-600" />
            <span>Student Paper Only</span>
          </button>

          <button
            onClick={() => setViewMode('teacher')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition ${
              viewMode === 'teacher'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <KeyRound className="w-4 h-4 text-amber-600" />
            <span>Teacher Rubric Only</span>
          </button>

          <button
            onClick={() => setViewMode('analytics')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition ${
              viewMode === 'analytics'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-slate-700" />
            <span>Blueprint Analytics</span>
          </button>
        </div>

        {/* Action Buttons: PDF Export, Interactive Quiz, Copy Text, Print */}
        <div className="flex flex-wrap items-center gap-2 self-end md:self-auto">
          {/* Prominent Download as PDF Button */}
          <div className="relative">
            <div className={`flex items-center rounded-xl shadow-xs overflow-hidden border ${
              isDownloadUnlocked ? 'border-emerald-500' : 'border-amber-300'
            }`}>
              <button
                onClick={() => handleDownloadPdf('combined')}
                disabled={isExportingPdf}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition active:scale-95 ${
                  isDownloadUnlocked
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
                    : 'bg-amber-950/80 hover:bg-amber-950 text-amber-200'
                }`}
                title={
                  isDownloadUnlocked
                    ? 'Download official Question Paper with Attached Answer Key'
                    : 'Preview Mode: PDF download locked until Principal authorization'
                }
              >
                {isExportingPdf ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isDownloadUnlocked ? (
                  <Download className="w-4 h-4 text-emerald-200" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {isDownloadUnlocked
                    ? 'Download Paper + Answer Key (PDF)'
                    : '🔒 PDF (Locked - Preview)'}
                </span>
              </button>

              <button
                onClick={() => setShowPdfOptions(!showPdfOptions)}
                className={`px-2 py-2 border-l transition ${
                  isDownloadUnlocked
                    ? 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-600'
                    : 'bg-amber-950 hover:bg-amber-900 text-amber-300 border-amber-900'
                }`}
                title="Choose PDF Version"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Dropdown for Student vs Teacher vs Combined PDF */}
            {showPdfOptions && (
              <div className="absolute right-0 mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1 font-semibold text-[11px] uppercase tracking-wider text-stone-400">
                  Select PDF Document Format:
                </div>
                <button
                  onClick={() => handleDownloadPdf('combined')}
                  className="w-full text-left px-3 py-2 hover:bg-amber-50/60 flex items-center gap-2.5 text-stone-800 bg-amber-50/30"
                >
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <span>Paper + Attached Answer Key</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-200 text-amber-900 font-bold">Recommended</span>
                    </div>
                    <div className="text-[11px] text-stone-500">Official combined exam package</div>
                  </div>
                </button>
                <button
                  onClick={() => handleDownloadPdf('student')}
                  className="w-full text-left px-3 py-2 hover:bg-stone-50 flex items-center gap-2.5 text-stone-800 border-t border-stone-100"
                >
                  <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-bold">Student Question Paper Only</div>
                    <div className="text-[11px] text-stone-500">Clean copy without answers for print</div>
                  </div>
                </button>
                <button
                  onClick={() => handleDownloadPdf('teacher')}
                  className="w-full text-left px-3 py-2 hover:bg-stone-50 flex items-center gap-2.5 text-stone-800 border-t border-stone-100"
                >
                  <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <div className="font-bold">Teacher Answer Key &amp; Rubric Only</div>
                    <div className="text-[11px] text-stone-500">Step-by-step marking rubrics</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onStartQuiz}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition active:scale-95 shadow-xs"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Interactive Quiz</span>
          </button>

          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-stone-600" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-stone-800 hover:bg-stone-700 text-white transition active:scale-95 shadow-xs"
          >
            <Printer className="w-4 h-4 text-stone-300" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Analytics Dashboard View */}
      {viewMode === 'analytics' && (
        <div className="no-print space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <span className="text-xs text-stone-500 font-medium">Total Questions</span>
              <div className="text-2xl font-serif font-bold text-stone-900 mt-1">
                {stats.totalQuestions}
              </div>
              <span className="text-[11px] text-stone-400">
                Across {exam.sections.length} sections
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <span className="text-xs text-stone-500 font-medium">Total Maximum Marks</span>
              <div className="text-2xl font-serif font-bold text-amber-700 mt-1">
                {exam.totalMarks} Marks
              </div>
              <span className="text-[11px] text-stone-400">
                Duration: {formatDuration(exam.paperPattern.durationMinutes)}
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <span className="text-xs text-stone-500 font-medium">Difficulty Distribution</span>
              <div className="text-xs font-semibold text-stone-800 mt-2 flex justify-between">
                <span className="text-emerald-600">Easy: {stats.difficultyPercentages.easy}%</span>
                <span className="text-amber-600">Med: {stats.difficultyPercentages.medium}%</span>
                <span className="text-rose-600">Hard: {stats.difficultyPercentages.hard}%</span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden flex bg-stone-100 mt-1.5">
                <div style={{ width: `${stats.difficultyPercentages.easy}%` }} className="bg-emerald-500" />
                <div style={{ width: `${stats.difficultyPercentages.medium}%` }} className="bg-amber-500" />
                <div style={{ width: `${stats.difficultyPercentages.hard}%` }} className="bg-rose-500" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <span className="text-xs text-stone-500 font-medium">Curriculum Coverage</span>
              <div className="text-xs font-bold text-stone-800 mt-1">
                {exam.syllabusCovered.length} Core Chapters/Topics
              </div>
              <span className="text-[11px] text-stone-400">
                Aligned with course syllabus
              </span>
            </div>
          </div>

          {/* Cognitive Level Breakdown Table */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-stone-800">
              Bloom's Taxonomy Cognitive Distribution
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {(
                [
                  'remembering',
                  'understanding',
                  'applying',
                  'analyzing',
                  'evaluating',
                  'creating',
                ] as const
              ).map((lvl) => (
                <div
                  key={lvl}
                  className="p-3 rounded-xl border border-stone-200 bg-stone-50/50 text-center"
                >
                  <div className="text-xs font-semibold capitalize text-stone-700">
                    {lvl}
                  </div>
                  <div className="text-xl font-bold font-serif text-stone-900 mt-1">
                    {stats.cognitiveCounts[lvl] || 0}
                  </div>
                  <div className="text-[10px] text-stone-400">Questions</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Printable Exam Sheet styled with Collegiate Stationery Aesthetic */}
      <div className="printable-paper bg-white rounded-2xl shadow-md border-2 border-stone-300 p-8 sm:p-12 text-slate-900 space-y-6">
        {/* PrashnaSetu Academic Insignia / Seal Watermark Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 text-stone-600 text-[11px] uppercase tracking-wider">
          <div className="flex items-center gap-2.5">
            <PrashnaSetuLogo size="sm" />
            <span className="font-bold font-serif text-slate-900 tracking-normal text-xs">
              PRASHNASETU <span className="text-amber-700 font-sans font-semibold">• QUESTION BRIDGE</span>
            </span>
            <span className="text-stone-300">•</span>
            <span className="font-mono text-[10px] text-stone-500">OFFICIAL EXAMINATION QUESTION PAPER</span>
          </div>
          <div className="font-mono text-[10px] text-stone-500">
            <span>SERIES: {exam.id.slice(-6).toUpperCase()}</span>
          </div>
        </div>

        {/* Official Academic Header */}
        <div className="text-center pb-6 border-b-2 border-slate-900 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight uppercase text-slate-950">
            {exam.schoolName}
          </h1>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-slate-800 tracking-wide">
            {exam.title}
          </h2>

          {viewMode === 'teacher' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <KeyRound className="w-3.5 h-3.5 text-amber-700" />
              <span>OFFICIAL TEACHER ANSWER KEY &amp; MARKING SCHEME</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold uppercase tracking-wider text-stone-600 pt-1">
            <span>Subject: {exam.subject}</span>
            <span>•</span>
            <span>Grade / Class: {exam.grade}</span>
            <span>•</span>
            <span>Date: {exam.date}</span>
          </div>

          <div className="flex items-center justify-between pt-3 font-semibold text-xs sm:text-sm text-slate-800 border-t border-stone-200">
            <div>
              <span>Time Allowed: </span>
              <span className="font-bold">
                {formatDuration(exam.paperPattern.durationMinutes)}
              </span>
            </div>
            <div>
              <span>Maximum Marks: </span>
              <span className="font-bold">{exam.totalMarks}</span>
            </div>
          </div>
        </div>

        {/* Candidate Identification Line (for printed exams) */}
        {viewMode !== 'teacher' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 border-b border-dashed border-stone-300 text-xs text-stone-700 font-medium">
            <div>Candidate Name: _____________________________________________</div>
            <div>Roll Number / Seat No: ____________________________________</div>
          </div>
        )}

        {/* Chapters & Topics Covered Banner */}
        {exam.extractedLessons && exam.extractedLessons.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/90 space-y-1.5 no-print">
            <div className="flex items-center justify-between text-xs font-bold text-amber-950">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                <span>Chapters &amp; Topics Tested in this Paper ({exam.extractedLessons.length} Topics):</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                Curriculum Aligned
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {exam.extractedLessons.map((l) => (
                <span
                  key={l.id}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-amber-200 text-slate-800 shadow-2xs"
                >
                  <span className="font-bold text-amber-700">Ch {l.lessonNumber}:</span>
                  <span>{l.title}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* General Instructions Box */}
        <div className="p-4 rounded-xl bg-stone-50 border border-stone-300 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900">
            General Instructions:
          </div>
          <ol className="list-decimal pl-5 text-xs text-stone-700 space-y-1">
            {exam.paperPattern.generalInstructions.map((inst, i) => (
              <li key={i}>{inst}</li>
            ))}
          </ol>
        </div>

        {/* Cognitive Progression Ramp (NEP 2020 Level Sequence) */}
        <div className="no-print p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-amber-950 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Cognitive Level Progression (Bloom's Taxonomy):
            </span>
            <span className="text-amber-800 font-medium">
              L1 Recall ➔ L2 Understand ➔ L3 Apply ➔ L4 Analyze ➔ L5 Evaluate ➔ L6 Create
            </span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300 self-start sm:self-auto">
            100% Bloom Sequenced
          </span>
        </div>

        {/* Sections and Questions */}
        <div className="space-y-8 pt-2">
          {exam.sections.map((section, sIdx) => (
            <div key={section.blueprint.id} className="space-y-5">
              {/* Section Header */}
              <div className="text-center py-2 bg-stone-100 rounded-lg border-y border-stone-300">
                <h3 className="font-serif font-bold text-sm uppercase tracking-wider text-slate-900">
                  {section.blueprint.title}
                </h3>
                <p className="text-xs text-stone-600 italic mt-0.5">
                  {section.blueprint.instruction}
                </p>
              </div>

              {/* Reading Comprehension Paragraph Box & Questions Below Indicator */}
              {(() => {
                const passageInfo = getSectionPassageInfo(exam.subject, section, sIdx);
                if (!passageInfo) return null;

                return (
                  <div className="space-y-3.5">
                    {/* The Reading Paragraph in Question Paper */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border-2 border-amber-300 shadow-xs space-y-3 print:bg-white print:border-stone-800">
                      <div className="flex items-center justify-between border-b border-amber-200/90 pb-2 print:border-stone-300">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-amber-700 shrink-0 print:text-black" />
                          <h4 className="font-serif font-bold text-xs sm:text-sm text-amber-950 uppercase tracking-wide print:text-black">
                            {passageInfo.title}
                          </h4>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-900 border border-amber-300 print:hidden">
                          गद्य परिच्छेद / Passage
                        </span>
                      </div>

                      <div className="text-xs sm:text-sm text-slate-800 leading-relaxed font-serif whitespace-pre-line bg-white/95 p-4 rounded-xl border border-amber-200/80 shadow-inner print:bg-transparent print:border print:border-stone-400 print:p-2.5">
                        {passageInfo.passage}
                      </div>
                    </div>

                    {/* Prominent Direction: Questions based on above paragraph appear below */}
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-100/70 border border-amber-300 text-xs font-bold text-amber-950 print:bg-stone-50 print:border-stone-300 print:text-black">
                      <ArrowDown className="w-4 h-4 text-amber-700 shrink-0 print:hidden" />
                      <span>{passageInfo.subtitle}</span>
                    </div>
                  </div>
                );
              })()}

              {/* Question List */}
              <div className="space-y-5">
                {section.questions.map((q) => {
                  const isEditing = editingQuestionId === q.id;

                  return (
                    <div
                      key={q.id}
                      className="page-break-inside-avoid p-4 rounded-xl border border-stone-200 hover:border-stone-300 bg-white space-y-3 transition group"
                    >
                      {/* Question Top Row: Q Number, Text, Marks */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start gap-2">
                            <span className="font-bold font-serif text-sm text-slate-900 shrink-0">
                              Q{q.questionNumber}.
                            </span>

                            {isEditing ? (
                              <textarea
                                value={editFormData.questionText || ''}
                                onChange={(e) =>
                                  setEditFormData({
                                    ...editFormData,
                                    questionText: e.target.value,
                                  })
                                }
                                rows={3}
                                className="w-full text-xs p-2 rounded-lg border border-amber-500 focus:outline-none"
                              />
                            ) : (
                              <p className="text-xs sm:text-sm font-medium text-slate-900 leading-relaxed whitespace-pre-line">
                                {q.questionText}
                              </p>
                            )}
                          </div>

                          {/* MCQ Options */}
                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6 pt-1">
                              {q.options.map((opt, oIdx) => {
                                const optionLetter = String.fromCharCode(65 + oIdx);
                                const isCorrect =
                                  viewMode === 'teacher' &&
                                  (opt.trim().toLowerCase() ===
                                    q.correctAnswer.trim().toLowerCase() ||
                                    q.correctAnswer.includes(opt));

                                return (
                                  <div
                                    key={oIdx}
                                    className={`p-2 rounded-lg text-xs border flex items-center gap-2 ${
                                      isCorrect
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                                        : 'bg-stone-50 border-stone-200 text-stone-800'
                                    }`}
                                  >
                                    <span className="font-bold text-stone-500 shrink-0">
                                      ({optionLetter})
                                    </span>
                                    <span>{opt}</span>
                                    {isCorrect && (
                                      <Check className="w-3.5 h-3.5 text-emerald-600 ml-auto shrink-0" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Internal Choice "OR" */}
                          {q.choiceOptionText && (
                            <div className="pl-6 pt-2 text-xs font-medium text-stone-700 italic border-l-2 border-amber-300 my-2">
                              <span className="font-bold text-amber-800 not-italic block mb-0.5">
                                [OR]
                              </span>
                              {q.choiceOptionText}
                            </div>
                          )}
                        </div>

                        {/* Marks Badge */}
                        <div className="shrink-0 text-right">
                          <span className="font-bold text-xs px-2.5 py-1 rounded-md bg-stone-100 text-stone-800 border border-stone-200">
                            [{q.marks} Mark{q.marks > 1 ? 's' : ''}]
                          </span>
                        </div>
                      </div>

                      {/* Teacher Toolbar & Metadata badges (Hidden during print) */}
                      <div className="no-print pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold border ${getDifficultyColor(
                              q.difficulty
                            )}`}
                          >
                            {q.difficulty.toUpperCase()}
                          </span>
                          {COGNITIVE_LEVEL_METADATA[q.cognitiveLevel] ? (
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold text-[11px] border flex items-center gap-1 ${
                                COGNITIVE_LEVEL_METADATA[q.cognitiveLevel].badgeBg
                              } ${COGNITIVE_LEVEL_METADATA[q.cognitiveLevel].badgeText} ${
                                COGNITIVE_LEVEL_METADATA[q.cognitiveLevel].badgeBorder
                              }`}
                            >
                              <span className="font-black">
                                {COGNITIVE_LEVEL_METADATA[q.cognitiveLevel].code}
                              </span>
                              <span>•</span>
                              <span>
                                {COGNITIVE_LEVEL_METADATA[q.cognitiveLevel].englishLabel}
                              </span>
                            </span>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-md font-semibold border ${getCognitiveColor(
                                q.cognitiveLevel
                              )}`}
                            >
                              {q.cognitiveLevel}
                            </span>
                          )}

                          <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 font-semibold border border-stone-200">
                            {q.chapterOrTopic?.startsWith('Chapter:') ||
                            q.chapterOrTopic?.startsWith('Topic:') ||
                            q.chapterOrTopic?.startsWith('Unit:') ||
                            q.chapterOrTopic?.startsWith('प्रकरण:') ||
                            q.chapterOrTopic?.startsWith('अध्याय:')
                              ? q.chapterOrTopic
                              : `Chapter: ${q.chapterOrTopic}`}
                          </span>
                        </div>

                        {/* Interactive Edit / Re-roll Controls */}
                        <div className="flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSaveEdit(q)}
                                className="px-2.5 py-1 rounded-md bg-emerald-600 text-white font-semibold hover:bg-emerald-500"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingQuestionId(null)}
                                className="px-2 py-1 rounded-md bg-stone-200 text-stone-700 hover:bg-stone-300"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleStartEdit(q)}
                                className="p-1.5 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                                title="Edit question text or marks"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleRegen(q, 'easier')}
                                disabled={isRegeneratingId === q.id}
                                className="px-2 py-1 rounded-md text-emerald-800 bg-emerald-50 hover:bg-emerald-100 font-medium transition"
                                title="Make question slightly easier"
                              >
                                Make Easier
                              </button>

                              <button
                                onClick={() => handleRegen(q, 'harder')}
                                disabled={isRegeneratingId === q.id}
                                className="px-2 py-1 rounded-md text-rose-800 bg-rose-50 hover:bg-rose-100 font-medium transition"
                                title="Make question more challenging / HOTS"
                              >
                                Make Harder
                              </button>

                              <button
                                onClick={() => handleRegen(q, 'different')}
                                disabled={isRegeneratingId === q.id}
                                className="p-1.5 rounded-md text-stone-600 hover:bg-stone-100 transition"
                                title="Swap with alternative question"
                              >
                                <RefreshCw
                                  className={`w-3.5 h-3.5 ${
                                    isRegeneratingId === q.id ? 'animate-spin' : ''
                                  }`}
                                />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Teacher View: Complete Answer Key & Marking Scheme Rubric */}
                      {viewMode === 'teacher' && (
                        <div className="mt-3 p-4 rounded-xl bg-amber-50/40 border border-amber-200/60 space-y-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-amber-950 flex items-center gap-1">
                              <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                              Official Answer Key:
                            </span>
                            <span className="font-semibold text-slate-900 bg-white px-2.5 py-0.5 rounded-md border border-amber-300">
                              {q.correctAnswer}
                            </span>
                          </div>

                          {/* Marking Scheme Points */}
                          <div className="space-y-1 pt-1">
                            <span className="font-bold text-amber-950 block">
                              Detailed Marking Scheme &amp; Step Allocation:
                            </span>
                            <ul className="space-y-1 pl-4 list-disc text-stone-700">
                              {q.markingScheme.map((step, sIdx2) => (
                                <li key={sIdx2} className="leading-snug">
                                  {step}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Pedagogical Explanation */}
                          {q.detailedExplanation && (
                            <div className="pt-2 text-stone-600 border-t border-amber-200/60">
                              <span className="font-semibold text-amber-900">
                                Pedagogical Rationale &amp; Common Errors:{' '}
                              </span>
                              <span>{q.detailedExplanation}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Official End of Examination Paper Banner */}
        <div className="text-center pt-8 pb-4 border-t-2 border-slate-900 text-xs font-serif font-bold uppercase tracking-widest text-stone-500">
          *** END OF QUESTION PAPER ***
        </div>

        {/* Attached Official Answer Key & Step-by-Step Marking Scheme Section */}
        {viewMode === 'combined' && (
          <div className="mt-12 pt-8 border-t-4 border-double border-amber-600/60 space-y-6">
            <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200/90 text-center space-y-1.5 shadow-xs">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-200/80 text-amber-900 border border-amber-300">
                <KeyRound className="w-3.5 h-3.5 text-amber-800" />
                <span>OFFICIAL ATTACHED TEACHER ANSWER KEY &amp; MARKING SCHEME</span>
              </div>
              <h3 className="font-serif font-black text-xl text-slate-950">
                Institutional Solution Keys &amp; Step-by-Step Partial Credit Standards
              </h3>
              <p className="text-xs text-stone-600 max-w-2xl mx-auto">
                Official grading rubrics grounded strictly in the syllabus. Includes model solutions, step-wise marks distribution, and Bloom's cognitive taxonomy level indicators.
              </p>
            </div>

            <div className="space-y-6">
              {exam.sections.map((sec, sIdx) => (
                <div
                  key={sec.blueprint.id || sIdx}
                  className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4 shadow-xs"
                >
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <span className="font-bold text-xs uppercase tracking-wide text-slate-900">
                      Answer Key for: {sec.blueprint.title}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      Section Total: {sec.blueprint.totalSectionMarks} Marks
                    </span>
                  </div>

                  <div className="space-y-4">
                    {sec.questions.map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-slate-900">
                              Q{q.questionNumber}.
                            </span>
                            <span className="font-medium text-stone-700 line-clamp-1">
                              {q.questionText}
                            </span>
                          </div>
                          <span className="font-bold text-slate-800 shrink-0 bg-white px-2 py-0.5 rounded border border-stone-200">
                            [{q.marks} Mark{q.marks > 1 ? 's' : ''}]
                          </span>
                        </div>

                        <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200/70 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-emerald-950">Model Solution:</span>
                            <span className="font-semibold text-emerald-900">
                              {q.correctAnswer}
                            </span>
                          </div>
                        </div>

                        {q.markingScheme && q.markingScheme.length > 0 && (
                          <div className="space-y-1 pt-1">
                            <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide text-stone-500">
                              Step-by-Step Marking Scheme:
                            </span>
                            <ul className="space-y-1 pl-4 list-disc text-stone-700">
                              {q.markingScheme.map((step, idx) => (
                                <li key={idx} className="leading-snug">
                                  {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {q.detailedExplanation && (
                          <div className="pt-2 text-[11px] text-stone-500 border-t border-stone-200/60 flex items-start gap-1">
                            <span className="font-semibold text-stone-700 shrink-0">Rationale:</span>
                            <span>{q.detailedExplanation}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-4 pb-2 border-t-2 border-stone-300 text-xs font-serif font-bold uppercase tracking-widest text-stone-500">
              *** END OF ATTACHED ANSWER KEY &amp; MARKING SCHEME ***
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

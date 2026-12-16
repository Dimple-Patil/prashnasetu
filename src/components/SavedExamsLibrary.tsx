import React, { useState } from 'react';
import {
  Library,
  BookOpen,
  Clock,
  Award,
  Printer,
  Trash2,
  PlayCircle,
  FileText,
  Lock,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';
import { ExamPaper } from '../types/exam';
import { formatDuration } from '../utils/examEngine';
import { APPROVAL_STATUS_METADATA, isPaperDownloadUnlocked } from '../utils/approvalWorkflow';

interface SavedExamsLibraryProps {
  exams: ExamPaper[];
  currentExamId?: string;
  onSelectExam: (exam: ExamPaper) => void;
  onDeleteExam: (id: string) => void;
  onDeleteAllExams?: () => void;
  onCreateNewPaper?: () => void;
  onLaunchQuiz: (exam: ExamPaper) => void;
  onPrintExam: (exam: ExamPaper) => void;
}

export const SavedExamsLibrary: React.FC<SavedExamsLibraryProps> = ({
  exams,
  currentExamId,
  onSelectExam,
  onDeleteExam,
  onDeleteAllExams,
  onCreateNewPaper,
  onLaunchQuiz,
  onPrintExam,
}) => {
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Library className="w-5 h-5 text-indigo-600" />
            Exam Repository &amp; Archive
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage semester final papers, unit test assessments, and senior approval statuses
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
            {exams.length} Exam Paper{exams.length === 1 ? '' : 's'} Stored
          </span>

          {exams.length > 0 && onDeleteAllExams && (
            confirmClearAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAllExams();
                    setConfirmClearAll(false);
                  }}
                  className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition"
                >
                  Confirm Delete All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Papers</span>
              </button>
            )
          )}
        </div>
      </div>

      {exams.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-stone-200 text-center max-w-lg mx-auto space-y-4 my-8 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-600 mx-auto flex items-center justify-center">
            <Library className="w-7 h-7" />
          </div>
          <h3 className="font-serif font-bold text-lg text-slate-900">
            No Question Papers Stored
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            Your question paper archive is completely clean. Create a new examination paper in Blueprint Studio whenever you are ready.
          </p>
          {onCreateNewPaper && (
            <button
              type="button"
              onClick={onCreateNewPaper}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Question Paper</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exams.map((exam) => {
            const isCurrent = exam.id === currentExamId;
            const statusMeta = APPROVAL_STATUS_METADATA[exam.approvalStatus || 'draft'];
            const isUnlocked = isPaperDownloadUnlocked(exam);
            const totalQCount = exam.sections.reduce(
              (acc, s) => acc + s.questions.length,
              0
            );

            return (
              <div
                key={exam.id}
                className={`bg-white rounded-2xl border p-5 space-y-4 transition flex flex-col justify-between ${
                  isCurrent
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-md'
                    : 'border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 uppercase tracking-wide">
                      {exam.paperPattern.examType.replace('_', ' ')}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${statusMeta.badgeBg} ${statusMeta.badgeText} ${statusMeta.badgeBorder}`}
                    >
                      {!isUnlocked ? <Lock className="w-2.5 h-2.5" /> : <CheckCircle2 className="w-2.5 h-2.5" />}
                      <span>{isUnlocked ? 'Authorized (Download Ready)' : 'Preview Mode'}</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1">
                      {exam.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5 line-clamp-1">
                      {exam.schoolName}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate">{exam.subject}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Award className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{exam.totalMarks} Marks</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{formatDuration(exam.paperPattern.durationMinutes)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <FileText className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                      <span>{totalQCount} Questions</span>
                    </div>
                  </div>

                  {/* Difficulty tags */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Rigor:</span>
                    <span className="font-semibold text-slate-700">
                      {exam.targetDifficultyRatio.easy}% Easy · {exam.targetDifficultyRatio.medium}% Med · {exam.targetDifficultyRatio.hard}% Hard
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectExam(exam)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition active:scale-95 shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Open Paper</span>
                  </button>

                  <button
                    onClick={() => onLaunchQuiz(exam)}
                    title="Take as interactive test"
                    className="p-2 text-slate-600 hover:text-amber-600 rounded-xl hover:bg-amber-50 border border-slate-200 transition"
                  >
                    <PlayCircle className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onPrintExam(exam)}
                    title="Print paper"
                    className="p-2 text-slate-600 hover:text-indigo-600 rounded-xl hover:bg-indigo-50 border border-slate-200 transition"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDeleteExam(exam.id)}
                    title="Delete paper"
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 border border-slate-200 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

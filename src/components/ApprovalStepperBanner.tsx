import React, { useState } from 'react';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileCheck,
  Lock,
  Unlock,
  History,
  Send,
  MessageSquare,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { ExamPaper, ApprovalStatus } from '../types/exam';
import { UserProfile, ROLE_METADATA, UserRole } from '../types/auth';
import {
  APPROVAL_STATUS_METADATA,
  getAvailableApprovalAction,
  advancePaperApproval,
  rejectPaperForRevision,
} from '../utils/approvalWorkflow';

interface ApprovalStepperBannerProps {
  exam: ExamPaper;
  currentUser: UserProfile | null;
  onUpdateExam: (updatedExam: ExamPaper) => void;
  onShowToast: (msg: string) => void;
  onOpenAuth: (mode?: 'login' | 'signup', role?: string) => void;
}

export const ApprovalStepperBanner: React.FC<ApprovalStepperBannerProps> = ({
  exam,
  currentUser,
  onUpdateExam,
  onShowToast,
  onOpenAuth,
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [modalAction, setModalAction] = useState<'approve' | 'reject'>('approve');
  const [commentText, setCommentText] = useState('');

  const status = exam.approvalStatus || 'draft';
  const meta = APPROVAL_STATUS_METADATA[status];
  const { canSubmit, canApprove, canReject, actionLabel, rejectLabel } = getAvailableApprovalAction(
    currentUser,
    exam
  );

  const steps = [
    {
      title: 'Teacher',
      sublabel: 'Created & Rubrics',
      role: 'Subject Teacher',
      shortRole: 'Teacher',
      index: 1,
      targetStatus: 'pending_hod_approval',
    },
    {
      title: 'HOD',
      sublabel: 'Curriculum Review',
      role: 'Head of Department',
      shortRole: 'HOD',
      index: 2,
      targetStatus: 'pending_vp_approval',
    },
    {
      title: 'VP',
      sublabel: 'Academic Moderation',
      role: 'Vice Principal',
      shortRole: 'VP',
      index: 3,
      targetStatus: 'pending_principal_approval',
    },
    {
      title: 'Principal',
      sublabel: 'Final Authorization',
      role: 'School Principal',
      shortRole: 'Principal',
      index: 4,
      targetStatus: 'approved_published',
    },
  ];

  const handleActionClick = () => {
    if (!currentUser) {
      onOpenAuth('login');
      return;
    }
    setModalAction('approve');
    setCommentText('');
    setShowCommentModal(true);
  };

  const handleRejectClick = () => {
    if (!currentUser) {
      onOpenAuth('login');
      return;
    }
    setModalAction('reject');
    setCommentText('');
    setShowCommentModal(true);
  };

  const handleConfirmAction = () => {
    if (!currentUser) return;

    if (modalAction === 'approve') {
      const updated = advancePaperApproval(exam, currentUser, commentText);
      onUpdateExam(updated);
      setShowCommentModal(false);

      if (updated.approvalStatus === 'approved_published') {
        onShowToast('🏆 Principal granted final authorization! Official PDF downloads are now UNLOCKED.');
      } else if (updated.approvalStatus === 'pending_vp_approval') {
        onShowToast('✅ HOD approved! Paper forwarded to Vice Principal for academic moderation.');
      } else if (updated.approvalStatus === 'pending_principal_approval') {
        onShowToast('✅ Vice Principal approved! Paper escalated to School Principal for final seal.');
      } else {
        onShowToast('📤 Paper submitted for departmental approval to HOD.');
      }
    } else {
      if (!commentText.trim()) {
        alert('Please provide instructions for the revision requested.');
        return;
      }
      const updated = rejectPaperForRevision(exam, currentUser, commentText);
      onUpdateExam(updated);
      setShowCommentModal(false);
      onShowToast('↩️ Changes requested: Paper returned to teacher for revisions.');
    }
  };

  const isUnlocked = meta.isDownloadUnlocked;

  // Determine needed role for current step
  const getRequiredRoleForCurrentStage = (): { role: UserRole; title: string } | null => {
    if (status === 'draft' || status === 'revision_requested') return { role: 'teacher', title: 'Teacher' };
    if (status === 'pending_hod_approval') return { role: 'hod', title: 'HOD' };
    if (status === 'pending_vp_approval') return { role: 'vice_principal', title: 'Vice Principal' };
    if (status === 'pending_principal_approval') return { role: 'principal', title: 'Principal' };
    return null;
  };

  const requiredRole = getRequiredRoleForCurrentStage();

  const QUICK_REVISION_REASONS = [
    'Adjust cognitive balance across Bloom levels (L1-L6)',
    'Add detailed step-by-step points in marking rubric',
    'Verify syllabus chapter weightage alignment',
    'Clarify question phrasing and options',
  ];

  return (
    <div className="no-print mb-6 rounded-3xl overflow-hidden border border-stone-200/90 dark:border-stone-800 shadow-xl transition-all duration-300">
      {/* Prominent Header Banner */}
      <div
        className={`p-5 sm:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
          isUnlocked
            ? 'bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-b border-emerald-500/40'
            : 'bg-gradient-to-r from-amber-950 via-slate-900 to-stone-900 border-b border-amber-500/30'
        }`}
      >
        <div className="flex items-start sm:items-center gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shrink-0 ${
              isUnlocked
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 shadow-lg shadow-emerald-950/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-lg shadow-amber-950/40'
            }`}
          >
            {isUnlocked ? (
              <Unlock className="w-6 h-6 text-emerald-400" />
            ) : (
              <Lock className="w-6 h-6 text-amber-400" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-serif font-black text-lg text-white">
                Approval Status
              </span>

              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  isUnlocked
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
              >
                {isUnlocked ? 'OFFICIALLY AUTHORIZED • UNLOCKED' : 'PREVIEW MODE • DOWNLOAD LOCKED'}
              </span>

              <span className="text-xs font-semibold text-stone-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/10">
                {meta.label}
              </span>
            </div>

            <p className="text-xs text-stone-200 font-normal max-w-2xl leading-relaxed">
              {isUnlocked
                ? 'Institutional authorization granted by the School Principal. Official student question paper and teacher answer key PDFs are unlocked for printing and exams.'
                : 'This exam paper strictly remains in preview form. Full PDF download is locked until the School Principal grants final authorization.'}
            </p>
          </div>
        </div>

        {/* Action Buttons: "Approve" & "Request Changes" based on role */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
          {/* Approve Button */}
          {canApprove && (
            <button
              type="button"
              onClick={handleActionClick}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-lg flex items-center gap-2 active:scale-95 ${
                status === 'pending_principal_approval'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-amber-500/20'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve</span>
              <span className="hidden sm:inline opacity-80 text-[11px] font-normal">
                ({actionLabel?.replace(/^[^\s]+\s*/, '')})
              </span>
            </button>
          )}

          {/* Teacher Submit Button */}
          {canSubmit && (
            <button
              type="button"
              onClick={handleActionClick}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-lg flex items-center gap-2 active:scale-95 shadow-amber-500/20"
            >
              <Send className="w-4 h-4" />
              <span>Submit for Approval</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Request Changes Button */}
          {canReject && (
            <button
              type="button"
              onClick={handleRejectClick}
              className="px-3.5 py-2.5 rounded-xl font-bold text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 transition flex items-center gap-1.5 active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-300" />
              <span>Request Changes</span>
            </button>
          )}

          {/* Fast Role Simulator / Helper if current user is not authorized for this specific stage */}
          {!isUnlocked && requiredRole && (!currentUser || currentUser.role !== requiredRole.role) && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login', requiredRole.role)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-500/30 transition flex items-center gap-1.5"
                title={`Switch login to ${requiredRole.title} to test approval`}
              >
                <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Switch to {requiredRole.title} to Approve</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Prominent 4-Stage Stepper Tracker: Teacher -> HOD -> VP -> Principal */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center justify-between mb-3 text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
          <span>Institutional Workflow Progress</span>
          <span className="text-amber-700 dark:text-amber-400 font-mono">
            Teacher ➔ HOD ➔ VP ➔ Principal
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative">
          {steps.map((step) => {
            const isCompleted = meta.stepIndex >= step.index;
            const isCurrent =
              meta.stepIndex === step.index - 1 ||
              (status === 'draft' && step.index === 1) ||
              (status === 'pending_hod_approval' && step.index === 2) ||
              (status === 'pending_vp_approval' && step.index === 3) ||
              (status === 'pending_principal_approval' && step.index === 4);

            return (
              <div
                key={step.title}
                className={`p-3.5 rounded-2xl border transition relative flex flex-col justify-between min-h-[96px] ${
                  isCompleted
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 shadow-xs'
                    : isCurrent
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-100 ring-2 ring-amber-400/40 shadow-sm'
                    : 'bg-stone-50 dark:bg-slate-800/50 border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                    Step {step.index}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved
                    </span>
                  ) : isCurrent ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-200 dark:bg-amber-900/60 px-2 py-0.5 rounded-full animate-pulse">
                      <Clock className="w-3.5 h-3.5" />
                      Active Stage
                    </span>
                  ) : (
                    <span className="text-[10px] text-stone-400 font-semibold">Pending</span>
                  )}
                </div>

                <div className="mt-2">
                  <div className="font-serif font-black text-sm text-slate-900 dark:text-white">
                    {step.title}
                  </div>
                  <div className="text-[11px] text-stone-600 dark:text-stone-300 font-medium">
                    {step.sublabel}
                  </div>
                </div>

                <div className="text-[10px] text-stone-400 truncate mt-1">
                  {step.role}
                </div>
              </div>
            );
          })}
        </div>

        {/* Audit trail / Revision notes */}
        <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            {exam.approvalHistory && exam.approvalHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="text-stone-600 hover:text-slate-900 dark:text-stone-400 dark:hover:text-white font-semibold flex items-center gap-1.5 transition"
              >
                <History className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  {showHistory ? 'Hide Approval Trail' : `Approval History (${exam.approvalHistory.length} events)`}
                </span>
                {showHistory ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            {currentUser && (
              <span className="text-[11px] text-stone-500">
                Logged in as: <strong className="text-slate-800 dark:text-stone-200">{currentUser.name}</strong> ({ROLE_METADATA[currentUser.role]?.title})
              </span>
            )}
          </div>

          <div className="text-[11px] text-stone-400">
            Author: <strong className="text-slate-700 dark:text-stone-200">{exam.authorName || 'Teacher'}</strong> ({exam.department || exam.subject})
          </div>
        </div>

        {/* History Log List */}
        {showHistory && exam.approvalHistory && (
          <div className="mt-3 p-3.5 rounded-2xl bg-stone-50 dark:bg-slate-950 border border-stone-200 dark:border-stone-800 space-y-2.5 text-xs">
            <h5 className="font-bold text-slate-800 dark:text-stone-200 text-xs">Audit &amp; Moderation Trail:</h5>
            {exam.approvalHistory.map((rec, i) => (
              <div
                key={i}
                className="flex items-start justify-between gap-3 pb-2 border-b border-stone-200/60 dark:border-stone-800 last:border-0 last:pb-0"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{rec.userName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 uppercase font-mono">
                      {rec.role}
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                      ({rec.action})
                    </span>
                  </div>
                  {rec.comment && (
                    <div className="text-[11px] text-stone-600 dark:text-stone-300 italic mt-0.5">
                      &quot;{rec.comment}&quot;
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-stone-400 font-mono shrink-0">
                  {new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approve / Request Changes Modal */}
      {showCommentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 w-full max-w-lg overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-2 font-serif font-bold text-base text-slate-900 dark:text-white">
              {modalAction === 'approve' ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Confirm Approval</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-5 h-5 text-rose-600" />
                  <span>Request Changes from Teacher</span>
                </>
              )}
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              {modalAction === 'approve'
                ? `You are approving as ${currentUser?.name} (${ROLE_METADATA[currentUser?.role || 'teacher'].title}). This advances the paper to the next seniority level in the institutional approval chain.`
                : 'Specify what changes or corrections the teacher needs to make before this exam paper can be approved.'}
            </p>

            {modalAction === 'reject' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-stone-300 mb-1.5">
                  Quick Feedback Presets:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REVISION_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setCommentText(reason)}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-700 dark:text-stone-300 transition text-left"
                    >
                      + {reason}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-stone-300 mb-1">
                {modalAction === 'approve' ? 'Comments / Feedback (Optional)' : 'Instructions &amp; Changes Needed (Required) *'}
              </label>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  modalAction === 'approve'
                    ? 'e.g. Questions verified. Strict Bloom sequence and marks allocation are approved.'
                    : 'e.g. Please revise Section C question 4 to include proper marking rubric.'
                }
                rows={3}
                className="w-full text-xs p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCommentModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmAction}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 transition shadow-sm flex items-center gap-1.5 ${
                  modalAction === 'approve'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                {modalAction === 'approve' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm &amp; Advance</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Submit Request for Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

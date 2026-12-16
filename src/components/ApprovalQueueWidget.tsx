import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  AlertTriangle,
  Lock,
  Unlock,
  Download,
  Send,
  Eye,
  UserCheck,
  History,
  Building,
  GraduationCap,
  Sparkles,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { ExamPaper } from '../types/exam';
import { UserProfile, ROLE_METADATA } from '../types/auth';
import {
  APPROVAL_STATUS_METADATA,
  advancePaperApproval,
  rejectPaperForRevision,
  isPaperDownloadUnlocked,
  getAvailableApprovalAction,
} from '../utils/approvalWorkflow';

interface ApprovalQueueWidgetProps {
  currentUser: UserProfile | null;
  exams: ExamPaper[];
  onPreviewExam: (exam: ExamPaper) => void;
  onUpdateExam?: (exam: ExamPaper) => void;
  onDirectPdfDownload: (exam: ExamPaper) => void;
  onOpenAuth: (mode?: 'login' | 'signup', role?: string) => void;
  onShowToast?: (msg: string) => void;
  onNavigateToBlueprint: (preset?: string) => void;
}

export const ApprovalQueueWidget: React.FC<ApprovalQueueWidgetProps> = ({
  currentUser,
  exams,
  onPreviewExam,
  onUpdateExam,
  onDirectPdfDownload,
  onOpenAuth,
  onShowToast,
  onNavigateToBlueprint,
}) => {
  const [selectedAuditExam, setSelectedAuditExam] = useState<ExamPaper | null>(null);

  const roleMeta = currentUser ? ROLE_METADATA[currentUser.role] : null;

  // Filter exams by role relevance
  const pendingForHod = exams.filter((e) => (e.approvalStatus || 'draft') === 'pending_hod_approval');
  const pendingForVp = exams.filter((e) => e.approvalStatus === 'pending_vp_approval');
  const pendingForPrincipal = exams.filter((e) => e.approvalStatus === 'pending_principal_approval');
  const approvedPapers = exams.filter((e) => e.approvalStatus === 'approved_published');
  const draftOrRevisionPapers = exams.filter(
    (e) => (e.approvalStatus || 'draft') === 'draft' || e.approvalStatus === 'revision_requested'
  );

  const handleQuickAdvance = (exam: ExamPaper, actionName: string) => {
    if (!currentUser) return;
    try {
      const updated = advancePaperApproval(exam, currentUser);
      if (onUpdateExam) {
        onUpdateExam(updated);
      }
      if (onShowToast) {
        onShowToast(`✅ ${actionName} successful! Status updated.`);
      }
    } catch (err: any) {
      if (onShowToast) {
        onShowToast(`⚠️ Action failed: ${err.message || 'Error advancing approval'}`);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
      {/* Header section with Role awareness */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Incoming Approvals</span>
              </span>
              <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full border border-stone-200">
                4-Stage Multi-Senior Pipeline
              </span>
            </div>
            <h2 className="font-serif font-black text-2xl text-slate-900 mt-1">
              Incoming Approvals &amp; Institutional Governance Hub
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Authorization pipeline: Teacher Generated ➔ HOD Endorsement ➔ Vice Principal Moderation ➔ Principal Authorization (Unlocks Download)
            </p>
          </div>
        </div>

        {currentUser && (
          <div className="flex items-center gap-3 bg-stone-50 p-2.5 rounded-2xl border border-stone-200/80 self-start md:self-auto">
            <div
              className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shadow-xs ${
                currentUser.role === 'principal'
                  ? 'bg-amber-500 text-slate-950'
                  : currentUser.role === 'vice_principal'
                  ? 'bg-sky-500 text-slate-950'
                  : currentUser.role === 'hod'
                  ? 'bg-purple-600 text-white'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {currentUser.avatarInitials}
            </div>
            <div className="text-left pr-2">
              <div className="text-xs font-bold text-slate-900">{currentUser.name}</div>
              <div className="text-[10px] font-semibold text-amber-800 flex items-center gap-1">
                <span>{roleMeta?.title}</span>
                {currentUser.department && <span>• {currentUser.department}</span>}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Visual 4-Step Stepper Header */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Step 1: Teacher */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            currentUser?.role === 'teacher'
              ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-400/20'
              : 'bg-stone-50/70 border-stone-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Step 1: Teacher</span>
            </span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
              Draft &amp; Answers
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-2">Generate Paper &amp; Rubrics</p>
          <p className="text-[11px] text-stone-500 mt-0.5">
            Subject teacher crafts questions and detailed marking rubrics, then submits to HOD.
          </p>
        </div>

        {/* Step 2: HOD */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            currentUser?.role === 'hod'
              ? 'bg-purple-50/80 border-purple-400 ring-2 ring-purple-400/20'
              : 'bg-stone-50/70 border-stone-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-purple-800">
            <span className="flex items-center gap-1">
              <Building className="w-3.5 h-3.5" />
              <span>Step 2: HOD</span>
            </span>
            <span className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full font-bold">
              Review &amp; Verify
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-2">Departmental Endorsement</p>
          <p className="text-[11px] text-stone-500 mt-0.5">
            HOD verifies syllabus weightage and Bloom rigor, then forwards to Vice Principal.
          </p>
        </div>

        {/* Step 3: VP */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            currentUser?.role === 'vice_principal'
              ? 'bg-sky-50/80 border-sky-400 ring-2 ring-sky-400/20'
              : 'bg-stone-50/70 border-stone-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-sky-800">
            <span className="flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Step 3: Vice Principal</span>
            </span>
            <span className="text-[10px] bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full font-bold">
              Moderation
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-2">Academic Moderation</p>
          <p className="text-[11px] text-stone-500 mt-0.5">
            Moderates exam duration and time per question, then escalates to School Principal.
          </p>
        </div>

        {/* Step 4: Principal */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            currentUser?.role === 'principal'
              ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-400/20'
              : 'bg-stone-50/70 border-stone-200/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-amber-900">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Step 4: Principal</span>
            </span>
            <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
              Unlocks PDF
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-2">Final Institutional Seal</p>
          <p className="text-[11px] text-stone-500 mt-0.5">
            Principal authorizes official release, which unlocks PDF downloads school-wide.
          </p>
        </div>
      </div>

      {/* ROLE SPECIFIC QUEUES */}

      {/* 1. HOD QUEUE */}
      {currentUser?.role === 'hod' && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between bg-purple-50 p-4 rounded-2xl border border-purple-200">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600 animate-pulse" />
                <h3 className="font-bold text-base text-purple-950">
                  Head of Department Review Desk
                </h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-200 text-purple-900">
                  {pendingForHod.length} Paper(s) Awaiting Review
                </span>
              </div>
              <p className="text-xs text-purple-800">
                Review syllabus coverage, questions, and marking rubrics created by teachers. Approve to forward to the Vice Principal.
              </p>
            </div>
            <button
              onClick={() => onNavigateToBlueprint()}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white transition shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Author HOD Paper</span>
            </button>
          </div>

          {pendingForHod.length === 0 ? (
            <div className="text-center py-8 bg-stone-50 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800">All Teacher Submissions Reviewed!</p>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No papers are currently pending HOD approval. When teachers generate papers and click "Send for Approval to HOD", they will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingForHod.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-purple-50/30 rounded-2xl p-5 border border-purple-200 hover:border-purple-400 transition-all shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
                        Pending HOD Review
                      </span>
                      <span className="text-xs font-semibold text-stone-500">
                        {paper.totalMarks} Marks • {paper.grade}
                      </span>
                    </div>

                    <h4 className="font-serif font-black text-slate-900 text-base">{paper.title}</h4>
                    <p className="text-xs text-stone-600 font-medium">
                      Author: <span className="font-bold text-slate-900">{paper.authorName || 'Subject Teacher'}</span> ({paper.department || paper.subject})
                    </p>
                    <p className="text-xs text-stone-500 line-clamp-2">
                      Syllabus: {paper.syllabusCovered.join(' • ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-purple-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onPreviewExam(paper)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-white hover:bg-stone-100 text-purple-900 border border-purple-200 transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Review Paper &amp; Rubrics</span>
                    </button>
                    <button
                      onClick={() => handleQuickAdvance(paper, 'HOD Approval & Forward to VP')}
                      className="py-2 px-3.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white transition flex items-center gap-1.5 shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve ➔ VP</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. VICE PRINCIPAL QUEUE */}
      {currentUser?.role === 'vice_principal' && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between bg-sky-50 p-4 rounded-2xl border border-sky-200">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600 animate-pulse" />
                <h3 className="font-bold text-base text-sky-950">
                  Vice Principal Academic Moderation Queue
                </h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-200 text-sky-900">
                  {pendingForVp.length} Paper(s) Awaiting Moderation
                </span>
              </div>
              <p className="text-xs text-sky-800">
                Examine papers endorsed by HODs. Verify cognitive balance (Bloom L1-L6) and forward to the Principal for final release.
              </p>
            </div>
          </div>

          {pendingForVp.length === 0 ? (
            <div className="text-center py-8 bg-stone-50 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-sky-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800">No Papers Awaiting Vice Principal Moderation</p>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Once HODs approve teacher question papers, they will appear in this queue for your moderation.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingForVp.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-sky-50/30 rounded-2xl p-5 border border-sky-200 hover:border-sky-400 transition-all shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-300">
                        HOD Endorsed • Awaiting VP
                      </span>
                      <span className="text-xs font-semibold text-stone-500">
                        {paper.totalMarks} Marks • {paper.grade}
                      </span>
                    </div>

                    <h4 className="font-serif font-black text-slate-900 text-base">{paper.title}</h4>
                    <p className="text-xs text-stone-600 font-medium">
                      Author: <span className="font-bold text-slate-900">{paper.authorName || 'Teacher'}</span> | Dept: {paper.department || paper.subject}
                    </p>
                    <p className="text-xs text-stone-500 line-clamp-2">
                      Syllabus: {paper.syllabusCovered.join(' • ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-sky-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onPreviewExam(paper)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-white hover:bg-stone-100 text-sky-900 border border-sky-200 transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Paper &amp; Rubrics</span>
                    </button>
                    <button
                      onClick={() => handleQuickAdvance(paper, 'Vice Principal Moderation & Escalate to Principal')}
                      className="py-2 px-3.5 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white transition flex items-center gap-1.5 shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve ➔ Principal</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. PRINCIPAL QUEUE */}
      {currentUser?.role === 'principal' && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between bg-amber-50 p-4 rounded-2xl border border-amber-200">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-pulse" />
                <h3 className="font-bold text-base text-amber-950">
                  Principal Final Authorization &amp; PDF Release Desk
                </h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900">
                  {pendingForPrincipal.length} Paper(s) Awaiting Final Seal
                </span>
              </div>
              <p className="text-xs text-amber-800">
                🔒 Strict Download Lock Active: All question papers strictly remain in preview mode until you grant final institutional authorization. Your approval unlocks PDF downloads school-wide.
              </p>
            </div>
          </div>

          {pendingForPrincipal.length === 0 ? (
            <div className="text-center py-8 bg-stone-50 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800">All Pending Papers Have Been Authorized!</p>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No papers are currently pending Principal authorization. Papers will appear here once vetted by the HOD and Vice Principal.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingForPrincipal.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-amber-50/40 rounded-2xl p-5 border border-amber-300 hover:border-amber-500 transition-all shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 border border-amber-400">
                        Awaiting Principal Seal
                      </span>
                      <span className="text-xs font-semibold text-stone-500">
                        {paper.totalMarks} Marks • {paper.grade}
                      </span>
                    </div>

                    <h4 className="font-serif font-black text-slate-900 text-base">{paper.title}</h4>
                    <p className="text-xs text-stone-600 font-medium">
                      Author: <span className="font-bold text-slate-900">{paper.authorName || 'Teacher'}</span> | Dept: {paper.department || paper.subject}
                    </p>
                    <p className="text-xs text-stone-500 line-clamp-2">
                      Syllabus: {paper.syllabusCovered.join(' • ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-amber-200 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onPreviewExam(paper)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-white hover:bg-stone-100 text-amber-950 border border-amber-300 transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Review Paper</span>
                    </button>
                    <button
                      onClick={() => handleQuickAdvance(paper, 'Principal Final Institutional Authorization')}
                      className="py-2 px-3.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Authorize &amp; Unlock PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. TEACHER WORKBENCH & SUBMISSIONS TRACKER */}
      {currentUser?.role === 'teacher' && (
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
            <div className="space-y-1">
              <h3 className="font-bold text-base text-emerald-950 flex items-center gap-2">
                <span>Teacher Question Paper Submissions Tracker</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
                  {exams.length} Total Paper(s)
                </span>
              </h3>
              <p className="text-xs text-emerald-800">
                Track status across the approval chain. Downloads unlock once the Principal gives final sign-off.
              </p>
            </div>
            <button
              onClick={() => onNavigateToBlueprint()}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition flex items-center gap-2 shadow-sm self-start sm:self-auto"
            >
              <Sparkles className="w-4 h-4" />
              <span>+ Create New Question Paper</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.map((paper) => {
              const statusMeta = APPROVAL_STATUS_METADATA[paper.approvalStatus || 'draft'];
              const isUnlocked = isPaperDownloadUnlocked(paper);

              return (
                <div
                  key={paper.id}
                  className={`rounded-2xl p-5 border transition-all shadow-xs flex flex-col justify-between space-y-4 ${
                    isUnlocked
                      ? 'bg-emerald-50/30 border-emerald-300'
                      : paper.approvalStatus === 'revision_requested'
                      ? 'bg-rose-50/40 border-rose-300'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeBg} ${statusMeta.badgeText} ${statusMeta.badgeBorder}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-xs font-semibold text-stone-500">
                        {paper.totalMarks} Marks • {paper.grade}
                      </span>
                    </div>

                    <h4 className="font-serif font-black text-slate-900 text-base">{paper.title}</h4>
                    <p className="text-xs text-stone-500 line-clamp-1">
                      {paper.syllabusCovered.join(' • ')}
                    </p>

                    <div className="text-[11px] text-stone-600 bg-stone-50 p-2 rounded-xl border border-stone-200/60">
                      <span className="font-semibold text-stone-700">Current Stage: </span>
                      <span>{statusMeta.description}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onPreviewExam(paper)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-200 text-slate-900 border border-stone-200 transition flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isUnlocked ? 'View Paper' : 'Preview (Locked)'}</span>
                    </button>

                    {paper.approvalStatus === 'draft' && (
                      <button
                        onClick={() => handleQuickAdvance(paper, 'Submit for HOD Approval')}
                        className="py-2 px-3 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition flex items-center gap-1.5 shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send to HOD</span>
                      </button>
                    )}

                    {paper.approvalStatus === 'revision_requested' && (
                      <button
                        onClick={() => onPreviewExam(paper)}
                        className="py-2 px-3 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition flex items-center gap-1.5 shadow-sm"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Revise &amp; Resubmit</span>
                      </button>
                    )}

                    {isUnlocked ? (
                      <button
                        onClick={() => onDirectPdfDownload(paper)}
                        className="py-2 px-3.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition flex items-center gap-1.5 shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </button>
                    ) : (
                      paper.approvalStatus !== 'draft' &&
                      paper.approvalStatus !== 'revision_requested' && (
                        <span className="text-[11px] font-semibold text-stone-500 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 border border-stone-200">
                          <Lock className="w-3 h-3 text-amber-600" />
                          <span>In Senior Review</span>
                        </span>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. GUEST / NOT LOGGED IN OVERVIEW */}
      {!currentUser && (
        <div className="bg-gradient-to-r from-stone-50 to-amber-50/40 rounded-2xl p-5 sm:p-6 border border-stone-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="font-serif font-black text-slate-900 text-lg">
                Experience the 4-Stage Faculty Approval Workflow
              </h3>
              <p className="text-xs text-stone-600">
                Sign in or switch roles to test generating papers as a Teacher, moderating as an HOD or Vice Principal, or authorizing as the Principal.
              </p>
            </div>
            <button
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition flex items-center gap-1.5 shadow-sm self-start sm:self-auto shrink-0"
            >
              <UserCheck className="w-4 h-4" />
              <span>Login to Institutional Portal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
            <button
              onClick={() => onOpenAuth('login', 'teacher')}
              className="p-3 rounded-xl bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-left transition space-y-1 group"
            >
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                1. Teacher
              </span>
              <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">
                Author &amp; Submit to HOD
              </p>
              <p className="text-[10px] text-stone-500">
                Generates questions, answers, and rubrics in Preview Mode.
              </p>
            </button>

            <button
              onClick={() => onOpenAuth('login', 'hod')}
              className="p-3 rounded-xl bg-white hover:bg-purple-50 border border-stone-200 hover:border-purple-300 text-left transition space-y-1 group"
            >
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                2. HOD
              </span>
              <p className="text-xs font-bold text-slate-900 group-hover:text-purple-900">
                Review &amp; Forward to VP
              </p>
              <p className="text-[10px] text-stone-500">
                Verifies department syllabus and cognitive sequencing.
              </p>
            </button>

            <button
              onClick={() => onOpenAuth('login', 'vice_principal')}
              className="p-3 rounded-xl bg-white hover:bg-sky-50 border border-stone-200 hover:border-sky-300 text-left transition space-y-1 group"
            >
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800">
                3. Vice Principal
              </span>
              <p className="text-xs font-bold text-slate-900 group-hover:text-sky-900">
                Academic Moderation
              </p>
              <p className="text-[10px] text-stone-500">
                Moderates question timing and forwards to Principal.
              </p>
            </button>

            <button
              onClick={() => onOpenAuth('login', 'principal')}
              className="p-3 rounded-xl bg-white hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-left transition space-y-1 group"
            >
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                4. Principal
              </span>
              <p className="text-xs font-bold text-slate-900 group-hover:text-amber-900">
                Unlock PDF Download
              </p>
              <p className="text-[10px] text-stone-500">
                Grants official seal; releases paper for printing &amp; exams.
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

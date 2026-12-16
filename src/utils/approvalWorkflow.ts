import { ApprovalStatus, ApprovalStepRecord, ExamPaper } from '../types/exam';
import { UserProfile, UserRole } from '../types/auth';

export interface ApprovalStatusMeta {
  code: ApprovalStatus;
  label: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  description: string;
  currentActor: string;
  nextActor: string;
  isDownloadUnlocked: boolean;
  stepIndex: number; // 0: draft, 1: HOD, 2: VP, 3: Principal, 4: Approved
}

export const APPROVAL_STATUS_METADATA: Record<ApprovalStatus, ApprovalStatusMeta> = {
  draft: {
    code: 'draft',
    label: 'Draft (Teacher Authoring)',
    badgeBg: 'bg-stone-100 dark:bg-stone-800',
    badgeText: 'text-stone-700 dark:text-stone-300',
    badgeBorder: 'border-stone-300 dark:border-stone-700',
    description: 'Paper has been drafted by the Subject Teacher and is ready to send to the HOD for departmental review.',
    currentActor: 'Subject Teacher',
    nextActor: 'Head of Department (HOD)',
    isDownloadUnlocked: false,
    stepIndex: 0,
  },
  pending_hod_approval: {
    code: 'pending_hod_approval',
    label: 'Awaiting HOD Review & Approval',
    badgeBg: 'bg-purple-100 dark:bg-purple-950/60',
    badgeText: 'text-purple-800 dark:text-purple-200',
    badgeBorder: 'border-purple-300 dark:border-purple-700',
    description: 'Submitted by Teacher. Awaiting department head verification of syllabus coverage, question quality, and rubrics.',
    currentActor: 'Head of Department (HOD)',
    nextActor: 'Vice Principal',
    isDownloadUnlocked: false,
    stepIndex: 1,
  },
  pending_vp_approval: {
    code: 'pending_vp_approval',
    label: 'Awaiting Vice Principal Moderation',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/60',
    badgeText: 'text-sky-800 dark:text-sky-200',
    badgeBorder: 'border-sky-300 dark:border-sky-700',
    description: 'Approved by HOD. Awaiting Vice Principal review for examination cycle compliance and cognitive balance.',
    currentActor: 'Vice Principal (Academics)',
    nextActor: 'School Principal',
    isDownloadUnlocked: false,
    stepIndex: 2,
  },
  pending_principal_approval: {
    code: 'pending_principal_approval',
    label: 'Awaiting Principal Authorization',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/60',
    badgeText: 'text-amber-900 dark:text-amber-200',
    badgeBorder: 'border-amber-300 dark:border-amber-700',
    description: 'Vetted by HOD and Vice Principal. Awaiting final institutional seal and signature from the School Principal.',
    currentActor: 'School Principal',
    nextActor: 'Download Unlock (All Faculty)',
    isDownloadUnlocked: false,
    stepIndex: 3,
  },
  approved_published: {
    code: 'approved_published',
    label: 'Authorized by Principal • Download Ready',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/60',
    badgeText: 'text-emerald-900 dark:text-emerald-200',
    badgeBorder: 'border-emerald-300 dark:border-emerald-700',
    description: 'Officially signed off by the School Principal. Official student question paper and teacher answer key PDFs are unlocked.',
    currentActor: 'Authorized Institutional Exam',
    nextActor: 'Examination Conduct',
    isDownloadUnlocked: true,
    stepIndex: 4,
  },
  revision_requested: {
    code: 'revision_requested',
    label: 'Revision Requested by Senior Faculty',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/60',
    badgeText: 'text-rose-800 dark:text-rose-200',
    badgeBorder: 'border-rose-300 dark:border-rose-700',
    description: 'Reviewer requested changes to questions, mark allocations, or answer rubrics before approval.',
    currentActor: 'Subject Teacher',
    nextActor: 'Resubmit to Reviewer',
    isDownloadUnlocked: false,
    stepIndex: 0,
  },
};

/**
 * Checks if PDF download is allowed for an exam paper
 */
export function isPaperDownloadUnlocked(paper: ExamPaper): boolean {
  return paper.approvalStatus === 'approved_published';
}

/**
 * Determines whether the given user can perform an action on the current approval stage
 */
export function getAvailableApprovalAction(
  user: UserProfile | null,
  paper: ExamPaper
): {
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  actionLabel?: string;
  rejectLabel?: string;
} {
  if (!user) {
    return { canSubmit: false, canApprove: false, canReject: false };
  }

  const status = paper.approvalStatus || 'draft';

  // 1. Teacher or HOD submitting a draft / revision
  if (status === 'draft' || status === 'revision_requested') {
    if (user.role === 'teacher') {
      return {
        canSubmit: true,
        canApprove: false,
        canReject: false,
        actionLabel: '📤 Send for Approval to HOD',
      };
    }
    if (user.role === 'hod') {
      // HOD generating paper sends directly to Vice Principal
      return {
        canSubmit: true,
        canApprove: false,
        canReject: false,
        actionLabel: '📤 Send for Approval to Vice Principal',
      };
    }
    if (user.role === 'vice_principal') {
      return {
        canSubmit: true,
        canApprove: false,
        canReject: false,
        actionLabel: '📤 Send for Final Approval to Principal',
      };
    }
    if (user.role === 'principal') {
      return {
        canSubmit: false,
        canApprove: true,
        canReject: false,
        actionLabel: '🏆 Grant Final Institutional Authorization',
      };
    }
  }

  // 2. HOD Review Stage
  if (status === 'pending_hod_approval') {
    if (user.role === 'hod' || user.role === 'principal' || user.role === 'vice_principal') {
      return {
        canSubmit: false,
        canApprove: true,
        canReject: true,
        actionLabel: '✅ Approve & Forward to Vice Principal',
        rejectLabel: '↩️ Request Revision from Teacher',
      };
    }
  }

  // 3. Vice Principal Review Stage
  if (status === 'pending_vp_approval') {
    if (user.role === 'vice_principal' || user.role === 'principal') {
      return {
        canSubmit: false,
        canApprove: true,
        canReject: true,
        actionLabel: '✅ Approve & Forward to Principal',
        rejectLabel: '↩️ Return for Revision',
      };
    }
  }

  // 4. Principal Final Sign-off Stage
  if (status === 'pending_principal_approval') {
    if (user.role === 'principal') {
      return {
        canSubmit: false,
        canApprove: true,
        canReject: true,
        actionLabel: '🏆 Grant Final Authorization & Unlock PDF Download',
        rejectLabel: '↩️ Return for Revision',
      };
    }
  }

  return { canSubmit: false, canApprove: false, canReject: false };
}

/**
 * Transitions paper forward to next stage in the approval chain
 */
export function advancePaperApproval(
  paper: ExamPaper,
  user: UserProfile,
  comment?: string
): ExamPaper {
  const currentStatus = paper.approvalStatus || 'draft';
  let nextStatus: ApprovalStatus = currentStatus;
  let action: 'submitted' | 'forwarded' | 'approved' = 'approved';

  if (currentStatus === 'draft' || currentStatus === 'revision_requested') {
    if (user.role === 'teacher') {
      nextStatus = 'pending_hod_approval';
      action = 'submitted';
    } else if (user.role === 'hod') {
      nextStatus = 'pending_vp_approval';
      action = 'submitted';
    } else if (user.role === 'vice_principal') {
      nextStatus = 'pending_principal_approval';
      action = 'submitted';
    } else if (user.role === 'principal') {
      nextStatus = 'approved_published';
      action = 'approved';
    }
  } else if (currentStatus === 'pending_hod_approval') {
    nextStatus = 'pending_vp_approval';
    action = 'forwarded';
  } else if (currentStatus === 'pending_vp_approval') {
    nextStatus = 'pending_principal_approval';
    action = 'forwarded';
  } else if (currentStatus === 'pending_principal_approval') {
    nextStatus = 'approved_published';
    action = 'approved';
  }

  const record: ApprovalStepRecord = {
    role: user.role,
    action,
    userName: user.name,
    userEmail: user.email,
    timestamp: new Date().toISOString(),
    comment: comment?.trim() || undefined,
  };

  const updatedHistory = [...(paper.approvalHistory || []), record];

  return {
    ...paper,
    approvalStatus: nextStatus,
    approvalHistory: updatedHistory,
  };
}

/**
 * Returns paper back for revision
 */
export function rejectPaperForRevision(
  paper: ExamPaper,
  user: UserProfile,
  comment: string
): ExamPaper {
  const record: ApprovalStepRecord = {
    role: user.role,
    action: 'revision_requested',
    userName: user.name,
    userEmail: user.email,
    timestamp: new Date().toISOString(),
    comment: comment.trim(),
  };

  const updatedHistory = [...(paper.approvalHistory || []), record];

  return {
    ...paper,
    approvalStatus: 'revision_requested',
    approvalHistory: updatedHistory,
  };
}

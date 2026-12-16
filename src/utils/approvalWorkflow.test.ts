import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advancePaperApproval,
  rejectPaperForRevision,
  isPaperDownloadUnlocked,
  getAvailableApprovalAction,
} from './approvalWorkflow';
import { ExamPaper } from '../types/exam';
import { UserProfile } from '../types/auth';

const dummyPaper: ExamPaper = {
  id: 'test-paper-01',
  title: 'Grade 10 Mathematics Term Exam',
  schoolName: 'Vidya Mandir High School',
  subject: 'Mathematics',
  grade: 'Grade 10',
  date: '2026-10-28',
  paperPattern: {
    id: 'p1',
    name: 'Standard Pattern',
    examType: 'midterm_exam',
    totalMarks: 40,
    durationMinutes: 120,
    generalInstructions: [],
    sections: [],
  },
  targetDifficultyRatio: { easy: 40, medium: 40, hard: 20 },
  syllabusCovered: ['Linear Equations'],
  sections: [],
  totalMarks: 40,
  createdAt: new Date().toISOString(),
  approvalStatus: 'draft',
};

const teacherUser: UserProfile = {
  id: 'u-teacher',
  role: 'teacher',
  name: 'Anita Sharma',
  email: 'anita.teacher@school.edu.in',
  schoolName: 'Vidya Mandir',
  designation: 'Mathematics Teacher',
  department: 'Mathematics',
  board: 'Maharashtra State SSC',
  avatarInitials: 'AS',
  createdAt: new Date().toISOString(),
};

const hodUser: UserProfile = {
  id: 'u-hod',
  role: 'hod',
  name: 'Sunil Joshi',
  email: 'sunil.hod@school.edu.in',
  schoolName: 'Vidya Mandir',
  designation: 'HOD Mathematics',
  department: 'Mathematics',
  board: 'Maharashtra State SSC',
  avatarInitials: 'SJ',
  createdAt: new Date().toISOString(),
};

const vpUser: UserProfile = {
  id: 'u-vp',
  role: 'vice_principal',
  name: 'Ramesh Nair',
  email: 'ramesh.vp@school.edu.in',
  schoolName: 'Vidya Mandir',
  designation: 'Vice Principal Academics',
  board: 'Maharashtra State SSC',
  avatarInitials: 'RN',
  createdAt: new Date().toISOString(),
};

const principalUser: UserProfile = {
  id: 'u-principal',
  role: 'principal',
  name: 'Dr. Kulkarni',
  email: 'principal@school.edu.in',
  schoolName: 'Vidya Mandir',
  designation: 'School Principal',
  board: 'Maharashtra State SSC',
  avatarInitials: 'DK',
  createdAt: new Date().toISOString(),
};

test('Approval chain transitions strictly: Teacher -> HOD -> VP -> Principal', () => {
  // Initially draft - download MUST be locked
  assert.equal(isPaperDownloadUnlocked(dummyPaper), false);

  // Step 1: Teacher submits to HOD
  const afterTeacher = advancePaperApproval(dummyPaper, teacherUser, 'Submitted for HOD review');
  assert.equal(afterTeacher.approvalStatus, 'pending_hod_approval');
  assert.equal(isPaperDownloadUnlocked(afterTeacher), false);
  assert.equal(afterTeacher.approvalHistory?.length, 1);

  // Step 2: HOD reviews and approves -> forwards to VP
  const afterHOD = advancePaperApproval(afterTeacher, hodUser, 'Syllabus alignment verified');
  assert.equal(afterHOD.approvalStatus, 'pending_vp_approval');
  assert.equal(isPaperDownloadUnlocked(afterHOD), false);
  assert.equal(afterHOD.approvalHistory?.length, 2);

  // Step 3: VP reviews and approves -> forwards to Principal
  const afterVP = advancePaperApproval(afterHOD, vpUser, 'Exam cycle timing and marks verified');
  assert.equal(afterVP.approvalStatus, 'pending_principal_approval');
  assert.equal(isPaperDownloadUnlocked(afterVP), false);
  assert.equal(afterVP.approvalHistory?.length, 3);

  // Step 4: Principal approves -> unlocked!
  const afterPrincipal = advancePaperApproval(afterVP, principalUser, 'Final institutional approval granted');
  assert.equal(afterPrincipal.approvalStatus, 'approved_published');
  assert.equal(isPaperDownloadUnlocked(afterPrincipal), true);
  assert.equal(afterPrincipal.approvalHistory?.length, 4);
});

test('Revision requests return paper to teacher with revision flag and lock download', () => {
  const pendingHod = { ...dummyPaper, approvalStatus: 'pending_hod_approval' as const };
  const revised = rejectPaperForRevision(pendingHod, hodUser, 'Please balance Section B cognitive levels');
  assert.equal(revised.approvalStatus, 'revision_requested');
  assert.equal(isPaperDownloadUnlocked(revised), false);
  assert.ok(revised.approvalHistory?.some((h) => h.action === 'revision_requested'));
});

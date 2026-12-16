import { SubjectPaperPattern } from './exam';

export type UserRole = 'principal' | 'vice_principal' | 'hod' | 'teacher';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  nativeName?: string;
  email: string; // Used as Login ID
  password?: string;
  schoolName: string;
  designation: string;
  department?: string; // e.g. 'Marathi', 'Hindi', 'Science', 'Mathematics', 'All'
  board: 'Maharashtra State SSC' | 'CBSE' | 'ICSE' | 'State Board';
  avatarInitials: string;
  createdAt: string;
  phone?: string;
  staffCode?: string;
}

export interface SchoolInstitution {
  id: string;
  schoolName: string;
  board: 'Maharashtra State SSC' | 'CBSE' | 'ICSE' | 'State Board';
  udiseCode: string;
  address: string;
  principalName: string;
  principalEmail: string;
  createdAt: string;
}

export interface SchoolDatabaseSchema {
  version: string;
  storageEngine: 'HTML5_LocalStorage' | 'Cloud_Firestore';
  lastUpdated: string;
  institution: SchoolInstitution;
  users: UserProfile[];
  subjectPatterns?: SubjectPaperPattern[];
}

export const ROLE_METADATA: Record<
  UserRole,
  {
    title: string;
    marathiTitle: string;
    description: string;
    color: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    icon: string;
    canAddFaculty: boolean;
    canApprovePapers: boolean;
    canCreatePapers: boolean;
    canManagePaperPatterns: boolean;
  }
> = {
  principal: {
    title: 'School Principal',
    marathiTitle: 'मुख्याध्यापक / प्राचार्य',
    description: 'Supreme institutional authority: manages school roster, sets official subject paper patterns, adds Vice Principals, HODs, and Teachers, and audits school-wide cognitive rigor.',
    color: '#b45309', // Amber-700
    badgeBg: 'bg-amber-100 dark:bg-amber-950/60',
    badgeText: 'text-amber-900 dark:text-amber-200',
    badgeBorder: 'border-amber-300 dark:border-amber-700',
    icon: 'Landmark',
    canAddFaculty: true,
    canApprovePapers: true,
    canCreatePapers: true,
    canManagePaperPatterns: true,
  },
  vice_principal: {
    title: 'Vice Principal',
    marathiTitle: 'उपमुख्याध्यापक / उपप्राचार्य',
    description: 'Academic controller: defines official subject paper patterns, supervises examination cycles, moderates departmental question papers, and ensures NEP 2020 compliance.',
    color: '#0369a1', // Sky-700
    badgeBg: 'bg-sky-100 dark:bg-sky-950/60',
    badgeText: 'text-sky-900 dark:text-sky-200',
    badgeBorder: 'border-sky-300 dark:border-sky-700',
    icon: 'ShieldCheck',
    canAddFaculty: false,
    canApprovePapers: true,
    canCreatePapers: true,
    canManagePaperPatterns: true,
  },
  hod: {
    title: 'Head of Department (HOD)',
    marathiTitle: 'विभागप्रमुख (HOD)',
    description: 'Curriculum lead: approves subject blueprints, monitors syllabus coverage, and oversees department teachers in Marathi, Hindi, Science, Math, etc.',
    color: '#7e22ce', // Purple-700
    badgeBg: 'bg-purple-100 dark:bg-purple-950/60',
    badgeText: 'text-purple-900 dark:text-purple-200',
    badgeBorder: 'border-purple-300 dark:border-purple-700',
    icon: 'BookOpenCheck',
    canAddFaculty: false,
    canApprovePapers: true,
    canCreatePapers: true,
    canManagePaperPatterns: false,
  },
  teacher: {
    title: 'Subject Teacher',
    marathiTitle: 'विषय शिक्षक',
    description: 'Paper author: crafts exam blueprints using official subject paper formats, generates L1 to L6 sequenced papers, inspects answer rubrics, and runs quizzes.',
    color: '#047857', // Emerald-700
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/60',
    badgeText: 'text-emerald-900 dark:text-emerald-200',
    badgeBorder: 'border-emerald-300 dark:border-emerald-700',
    icon: 'GraduationCap',
    canAddFaculty: false,
    canApprovePapers: false,
    canCreatePapers: true,
    canManagePaperPatterns: false,
  },
};

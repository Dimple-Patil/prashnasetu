export type ExamType = 'unit_test' | 'semester_exam' | 'midterm_exam' | 'practice_quiz';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type OverallDifficultyTier = 'easy' | 'medium' | 'hard' | 'custom';

export type CognitiveLevel = 
  | 'remembering' 
  | 'understanding' 
  | 'applying' 
  | 'analyzing' 
  | 'evaluating' 
  | 'creating';

export type QuestionType = 
  | 'mcq' 
  | 'true_false' 
  | 'fill_blank' 
  | 'short_answer' 
  | 'long_answer' 
  | 'numerical_problem' 
  | 'case_study';

export interface ExtractedLesson {
  id: string;
  lessonNumber: number;
  title: string;
  unitName?: string;
  summary: string;
  topics: string[];
  keyConcepts?: string[];
  estimatedMarks?: number;
  selected?: boolean;
}

export interface Question {
  id: string;
  sectionId: string;
  questionNumber: number;
  type: QuestionType;
  questionText: string;
  marks: number;
  difficulty: DifficultyLevel;
  cognitiveLevel: CognitiveLevel;
  chapterOrTopic: string;
  options?: string[]; // For MCQ: 4 options
  correctAnswer: string;
  detailedExplanation: string;
  markingScheme: string[]; // Step-by-step rubric/points
  choiceOptionText?: string; // e.g. "OR" alternative question
}

export interface SectionBlueprint {
  id: string;
  title: string; // e.g. "Section A: Objective Type Questions"
  instruction: string; // e.g. "All questions are compulsory. Each question carries 1 mark."
  questionType: QuestionType;
  marksPerQuestion: number;
  numberOfQuestions: number;
  optionalChoiceCount?: number; // e.g. "Answer any 4 out of 5"
  totalSectionMarks: number;
  readingPassage?: string; // Comprehension paragraph for language section A
  passageTitle?: string; // e.g. "पठित गद्य परिच्छेद / Reading Comprehension Passage"
}

export interface PaperPattern {
  id: string;
  name: string;
  examType: ExamType;
  totalMarks: number;
  durationMinutes: number;
  generalInstructions: string[];
  sections: SectionBlueprint[];
}

export interface SubjectPaperPattern {
  id: string;
  subjectKey: string; // Normalized subject key e.g. 'marathi', 'mathematics', 'science'
  subjectName: string; // Human-readable subject name e.g. 'Mathematics'
  grade?: string; // Optional applicable grade e.g. 'Grade 10' or 'All Grades'
  pattern: PaperPattern;
  createdByRole: 'principal' | 'vice_principal';
  createdByName: string;
  updatedAt: string;
  notes?: string; // Official instructions/circular notes for subject teachers
  sourceFileName?: string; // Uploaded paper pattern document filename
  sourceFileType?: string; // Uploaded paper pattern MIME type
}

export interface TeacherProfile {
  id: string;
  name: string;
  marathiName?: string;
  hindiName?: string;
  email: string;
  schoolName: string;
  designation: string;
  subject: string;
  board: 'Maharashtra State SSC' | 'CBSE' | 'ICSE' | 'State Board';
  avatarInitials: string;
}

export const COGNITIVE_LEVEL_ORDER: Record<CognitiveLevel, number> = {
  remembering: 1,
  understanding: 2,
  applying: 3,
  analyzing: 4,
  evaluating: 5,
  creating: 6,
};

export interface CognitiveLevelMeta {
  levelNumber: number;
  code: string;
  englishLabel: string;
  marathiLabel: string;
  hindiLabel: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  dotColor: string;
}

export const COGNITIVE_LEVEL_METADATA: Record<CognitiveLevel, CognitiveLevelMeta> = {
  remembering: {
    levelNumber: 1,
    code: 'L1',
    englishLabel: 'Remembering (Recall)',
    marathiLabel: 'स्मरण / ज्ञान (L1)',
    hindiLabel: 'स्मरण / ज्ञान (L1)',
    description: 'Recalling facts, terms, definitions, formulas, rules',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/60',
    badgeText: 'text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-200 dark:border-blue-800',
    dotColor: 'bg-blue-500',
  },
  understanding: {
    levelNumber: 2,
    code: 'L2',
    englishLabel: 'Understanding (Comprehension)',
    marathiLabel: 'आकलन / अवबोध (L2)',
    hindiLabel: 'अवबोध / समझ (L2)',
    description: 'Explaining ideas, summarising passages, paraphrasing concepts',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800',
    dotColor: 'bg-emerald-500',
  },
  applying: {
    levelNumber: 3,
    code: 'L3',
    englishLabel: 'Applying (Application)',
    marathiLabel: 'उपयोजन (L3)',
    hindiLabel: 'अनुप्रयोग (L3)',
    description: 'Solving numerical problems, using grammatical rules, applying theorems',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/60',
    badgeText: 'text-amber-800 dark:text-amber-300',
    badgeBorder: 'border-amber-200 dark:border-amber-800',
    dotColor: 'bg-amber-500',
  },
  analyzing: {
    levelNumber: 4,
    code: 'L4',
    englishLabel: 'Analyzing (Analysis)',
    marathiLabel: 'विश्लेषण (L4)',
    hindiLabel: 'विश्लेषण (L4)',
    description: 'Differentiating, comparing/contrasting, examining relationships',
    badgeBg: 'bg-purple-50 dark:bg-purple-950/60',
    badgeText: 'text-purple-700 dark:text-purple-300',
    badgeBorder: 'border-purple-200 dark:border-purple-800',
    dotColor: 'bg-purple-500',
  },
  evaluating: {
    levelNumber: 5,
    code: 'L5',
    englishLabel: 'Evaluating (Assessment)',
    marathiLabel: 'मूल्यमापन (L5)',
    hindiLabel: 'मूल्यांकन (L5)',
    description: 'Justifying opinions, judging arguments, critiquing literary passages',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/60',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-200 dark:border-rose-800',
    dotColor: 'bg-rose-500',
  },
  creating: {
    levelNumber: 6,
    code: 'L6',
    englishLabel: 'Creating (Creative Synthesis)',
    marathiLabel: 'सृजनशीलता / रचना (L6)',
    hindiLabel: 'रचनात्मकता / सृजन (L6)',
    description: 'Essay/dialogue writing, constructing solutions, novel synthesis',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/60',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    badgeBorder: 'border-indigo-200 dark:border-indigo-800',
    dotColor: 'bg-indigo-500',
  },
};

export interface DifficultyRatio {
  easy: number; // Percentage 0-100
  medium: number;
  hard: number;
}

export type ApprovalStatus =
  | 'draft'
  | 'pending_hod_approval'
  | 'pending_vp_approval'
  | 'pending_principal_approval'
  | 'approved_published'
  | 'revision_requested';

export interface ApprovalStepRecord {
  role: 'teacher' | 'hod' | 'vice_principal' | 'principal';
  action: 'submitted' | 'forwarded' | 'approved' | 'revision_requested';
  userName: string;
  userEmail?: string;
  timestamp: string;
  comment?: string;
}

export interface ExamPaper {
  id: string;
  title: string;
  schoolName: string;
  subject: string;
  grade: string;
  date: string;
  paperPattern: PaperPattern;
  targetDifficultyRatio: DifficultyRatio;
  difficultyTier?: OverallDifficultyTier;
  syllabusCovered: string[];
  sections: {
    blueprint: SectionBlueprint;
    readingPassage?: string;
    passageTitle?: string;
    questions: Question[];
  }[];
  totalMarks: number;
  createdAt: string;
  isLevelSequenced?: boolean;
  teacherProfile?: TeacherProfile;
  approvalStatus?: ApprovalStatus;
  approvalHistory?: ApprovalStepRecord[];
  authorId?: string;
  authorName?: string;
  authorRole?: string;
  department?: string;
  extractedLessons?: ExtractedLesson[];
  officialPatternId?: string;
  officialPatternSetBy?: string;
  officialPatternSetByRole?: 'principal' | 'vice_principal';
}

export interface QuestionStats {
  totalQuestions: number;
  totalMarks: number;
  difficultyCounts: {
    easy: number;
    medium: number;
    hard: number;
  };
  difficultyPercentages: {
    easy: number;
    medium: number;
    hard: number;
  };
  cognitiveCounts: Record<CognitiveLevel, number>;
  typeCounts: Record<QuestionType, number>;
}


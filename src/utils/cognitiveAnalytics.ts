import { CognitiveLevel, ExamPaper, Question, COGNITIVE_LEVEL_METADATA } from '../types/exam';

export interface CognitiveLevelStat {
  levelKey: CognitiveLevel;
  code: string;
  name: string;
  levelNumber: number;
  questionCount: number;
  totalMarks: number;
  percentage: number;
  color: string;
  description: string;
}

export interface CognitiveTierStat {
  name: string;
  tierKey: 'foundational' | 'application' | 'hots';
  levels: string;
  questionCount: number;
  totalMarks: number;
  percentage: number;
  targetRange: string;
  color: string;
}

export interface PedagogicalRadarPoint {
  dimension: string;
  shortCode: string;
  levelKey: CognitiveLevel;
  actualPercentage: number;
  benchmarkPercentage: number;
  actualQuestions: number;
  actualMarks: number;
  fullMark: number;
}

export interface CognitiveDistributionResult {
  totalExams: number;
  totalQuestions: number;
  totalMarks: number;
  availableSubjects: string[];
  levelStats: CognitiveLevelStat[];
  tierStats: CognitiveTierStat[];
  pedagogicalRadar: PedagogicalRadarPoint[];
  pedagogicalFocusSummary: {
    primaryFocus: string;
    focusType: 'balanced' | 'application_driven' | 'foundational_mastery' | 'inquiry_hots';
    description: string;
  };
  assessment: {
    status: 'optimal' | 'moderate' | 'needs_attention';
    headline: string;
    details: string;
    foundationalPct: number;
    applicationPct: number;
    hotsPct: number;
  };
}

const LEVEL_COLORS: Record<CognitiveLevel, string> = {
  remembering: '#0284c7',   // Sky/Blue L1
  understanding: '#059669', // Emerald L2
  applying: '#d97706',      // Amber L3
  analyzing: '#7c3aed',     // Purple L4
  evaluating: '#e11d48',    // Rose L5
  creating: '#4f46e5',      // Indigo L6
};

// Recommended NEP 2020 pedagogical baseline distribution
const BENCHMARK_PERCENTAGES: Record<CognitiveLevel, number> = {
  remembering: 20,
  understanding: 25,
  applying: 25,
  analyzing: 15,
  evaluating: 10,
  creating: 5,
};

/**
 * Aggregates cognitive level (L1-L6) distributions across an array of examination papers
 */
export function aggregateCognitiveDistribution(
  exams: ExamPaper[],
  subjectFilter?: string
): CognitiveDistributionResult {
  // Extract unique subjects
  const availableSubjects = Array.from(
    new Set(exams.map((e) => e.subject).filter(Boolean))
  );

  // Filter exams if subject is specified and not 'all'
  const filteredExams =
    subjectFilter && subjectFilter !== 'all'
      ? exams.filter(
          (e) =>
            e.subject.toLowerCase().includes(subjectFilter.toLowerCase()) ||
            subjectFilter.toLowerCase().includes(e.subject.toLowerCase())
        )
      : exams;

  // Flatten all questions
  const allQuestions: Question[] = filteredExams.flatMap((exam) =>
    exam.sections.flatMap((sec) => sec.questions)
  );

  const totalExams = filteredExams.length;
  const totalQuestions = allQuestions.length;
  const totalMarks = allQuestions.reduce((acc, q) => acc + (q.marks || 1), 0);

  // Initialize level counts
  const levelCounts: Record<CognitiveLevel, { questions: number; marks: number }> = {
    remembering: { questions: 0, marks: 0 },
    understanding: { questions: 0, marks: 0 },
    applying: { questions: 0, marks: 0 },
    analyzing: { questions: 0, marks: 0 },
    evaluating: { questions: 0, marks: 0 },
    creating: { questions: 0, marks: 0 },
  };

  allQuestions.forEach((q) => {
    const lvl = q.cognitiveLevel || 'remembering';
    if (levelCounts[lvl]) {
      levelCounts[lvl].questions += 1;
      levelCounts[lvl].marks += q.marks || 1;
    } else {
      levelCounts.remembering.questions += 1;
      levelCounts.remembering.marks += q.marks || 1;
    }
  });

  const levelsOrder: CognitiveLevel[] = [
    'remembering',
    'understanding',
    'applying',
    'analyzing',
    'evaluating',
    'creating',
  ];

  const levelStats: CognitiveLevelStat[] = levelsOrder.map((key) => {
    const meta = COGNITIVE_LEVEL_METADATA[key];
    const qCount = levelCounts[key].questions;
    const marks = levelCounts[key].marks;
    const percentage = totalQuestions > 0 ? Math.round((qCount / totalQuestions) * 100) : 0;

    return {
      levelKey: key,
      code: meta.code,
      name: meta.englishLabel.split(' ')[0], // Remembering, Understanding, etc.
      levelNumber: meta.levelNumber,
      questionCount: qCount,
      totalMarks: marks,
      percentage,
      color: LEVEL_COLORS[key],
      description: meta.description,
    };
  });

  // Calculate 3-tier grouping
  const foundationalQ = levelCounts.remembering.questions + levelCounts.understanding.questions;
  const foundationalMarks = levelCounts.remembering.marks + levelCounts.understanding.marks;
  const foundationalPct = totalQuestions > 0 ? Math.round((foundationalQ / totalQuestions) * 100) : 0;

  const applicationQ = levelCounts.applying.questions + levelCounts.analyzing.questions;
  const applicationMarks = levelCounts.applying.marks + levelCounts.analyzing.marks;
  const applicationPct = totalQuestions > 0 ? Math.round((applicationQ / totalQuestions) * 100) : 0;

  const hotsQ = levelCounts.evaluating.questions + levelCounts.creating.questions;
  const hotsMarks = levelCounts.evaluating.marks + levelCounts.creating.marks;
  const hotsPct = totalQuestions > 0 ? Math.round((hotsQ / totalQuestions) * 100) : 0;

  const tierStats: CognitiveTierStat[] = [
    {
      name: 'Foundational Knowledge',
      tierKey: 'foundational',
      levels: 'L1 Recall & L2 Comprehend',
      questionCount: foundationalQ,
      totalMarks: foundationalMarks,
      percentage: foundationalPct,
      targetRange: '35% – 45%',
      color: '#0284c7', // Sky Blue
    },
    {
      name: 'Analytical Application',
      tierKey: 'application',
      levels: 'L3 Apply & L4 Analyze',
      questionCount: applicationQ,
      totalMarks: applicationMarks,
      percentage: applicationPct,
      targetRange: '35% – 45%',
      color: '#d97706', // Amber
    },
    {
      name: 'Higher Order Skills (HOTS)',
      tierKey: 'hots',
      levels: 'L5 Evaluate & L6 Create',
      questionCount: hotsQ,
      totalMarks: hotsMarks,
      percentage: hotsPct,
      targetRange: '15% – 25%',
      color: '#4f46e5', // Indigo
    },
  ];

  // Pedagogical Radar Map across Bloom's 6 dimensions
  const pedagogicalRadar: PedagogicalRadarPoint[] = levelsOrder.map((key) => {
    const meta = COGNITIVE_LEVEL_METADATA[key];
    const qCount = levelCounts[key].questions;
    const marks = levelCounts[key].marks;
    const percentage = totalQuestions > 0 ? Math.round((qCount / totalQuestions) * 100) : 0;
    const benchmark = BENCHMARK_PERCENTAGES[key];

    return {
      dimension: `${meta.code} ${meta.englishLabel.split(' ')[0]}`,
      shortCode: meta.code,
      levelKey: key,
      actualPercentage: percentage,
      benchmarkPercentage: benchmark,
      actualQuestions: qCount,
      actualMarks: marks,
      fullMark: 50,
    };
  });

  // Determine pedagogical teaching emphasis
  let primaryFocus = 'Balanced Holistic Assessment';
  let focusType: 'balanced' | 'application_driven' | 'foundational_mastery' | 'inquiry_hots' = 'balanced';
  let focusDescription =
    'Your examination papers distribute rigor smoothly across recall, conceptual reasoning, and creative application in accordance with national education standards.';

  if (applicationPct >= 45) {
    primaryFocus = 'Application & Analytical Inquiry';
    focusType = 'application_driven';
    focusDescription =
      'Strong emphasis on problem-solving, real-world case analysis, and mathematical/scientific procedure execution (L3 & L4).';
  } else if (foundationalPct >= 55) {
    primaryFocus = 'Foundational Conceptual Mastery';
    focusType = 'foundational_mastery';
    focusDescription =
      'Substantial focus on core definitions, term recall, and basic passage comprehension (L1 & L2). Excellent for diagnostic screening.';
  } else if (hotsPct >= 25) {
    primaryFocus = 'Higher-Order Synthesis & Critique';
    focusType = 'inquiry_hots';
    focusDescription =
      'Advanced focus on evaluation, essay composition, and creative solution formulation (L5 & L6).';
  }

  // NEP 2020 Pedagogical Assessment
  let status: 'optimal' | 'moderate' | 'needs_attention' = 'optimal';
  let headline = 'Optimal Cognitive Progression (NEP 2020 Compliant)';
  let details =
    'Your examination repository demonstrates an exemplary pedagogical progression from foundational recall (L1/L2) to applied analysis (L3/L4) and creative evaluation (L5/L6).';

  if (hotsPct < 10) {
    status = 'needs_attention';
    headline = 'Low Higher-Order Thinking Skills (HOTS) Representation';
    details =
      'Higher Order Thinking questions (L5 Evaluating and L6 Creating) comprise under 10% of total questions. Consider adding more essay or analytical synthesis questions.';
  } else if (foundationalPct > 60) {
    status = 'moderate';
    headline = 'Recall-Heavy Exam Weightage';
    details =
      'Foundational questions (L1/L2) exceed 60%. Consider converting some definitions into application numericals or comparative analysis.';
  } else if (hotsPct > 40) {
    status = 'moderate';
    headline = 'Elevated HOTS Rigor';
    details =
      'Advanced questions (L5/L6) exceed 40%, which may challenge average students during standard term examinations.';
  }

  return {
    totalExams,
    totalQuestions,
    totalMarks,
    availableSubjects,
    levelStats,
    tierStats,
    pedagogicalRadar,
    pedagogicalFocusSummary: {
      primaryFocus,
      focusType,
      description: focusDescription,
    },
    assessment: {
      status,
      headline,
      details,
      foundationalPct,
      applicationPct,
      hotsPct,
    },
  };
}

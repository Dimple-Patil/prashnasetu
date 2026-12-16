import React from 'react';
import {
  Calculator,
  Atom,
  Languages,
  BookMarked,
  BookOpen,
  Globe,
  Feather,
  Cpu,
  Laptop,
  Code2,
  FileText,
  Compass,
  Landmark,
  LucideIcon,
} from 'lucide-react';

export type SubjectKey =
  | 'mathematics'
  | 'science'
  | 'marathi'
  | 'hindi'
  | 'english'
  | 'social_science'
  | 'sanskrit'
  | 'computer_science'
  | 'general';

export interface SubjectVisualConfig {
  key: SubjectKey;
  displayName: string;
  nativeName: string;
  shortLabel: string;
  Icon: LucideIcon;
  gradient: string;
  bgLight: string;
  textLight: string;
  borderLight: string;
  borderActive: string;
  ringActive: string;
  accentHex: string;
  recommendedPatternTitle: string;
  archetypeSections: Array<{
    title: string;
    instruction: string;
    questionType: 'multiple_choice' | 'short_answer' | 'long_answer' | 'case_study' | 'fill_in_blank';
    marksPerQuestion: number;
    numberOfQuestions: number;
    totalSectionMarks: number;
  }>;
}

export const SUBJECT_VISUALS: Record<SubjectKey, SubjectVisualConfig> = {
  mathematics: {
    key: 'mathematics',
    displayName: 'Mathematics',
    nativeName: 'Algebra & Geometry (गणित)',
    shortLabel: 'Math',
    Icon: Calculator,
    gradient: 'from-emerald-600 via-teal-600 to-emerald-700',
    bgLight: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    textLight: 'text-emerald-700',
    borderLight: 'border-emerald-200',
    borderActive: 'border-emerald-600',
    ringActive: 'ring-emerald-500/25',
    accentHex: '#059669',
    recommendedPatternTitle: 'Math Standard: MCQs, Theorems, Calculations & HOTS',
    archetypeSections: [
      {
        title: 'Section A: Objective MCQs & Formulas (L1 Recall)',
        instruction: 'Choose the correct option. Each question carries 1 mark.',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 8,
        totalSectionMarks: 8,
      },
      {
        title: 'Section B: Short Conceptual Problems (L2-L3 Apply)',
        instruction: 'Solve with essential calculation steps.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 4,
        totalSectionMarks: 8,
      },
      {
        title: 'Section C: Geometric Proofs & Algebraic Problems (L3-L4 Apply)',
        instruction: 'Provide step-by-step mathematical working and justifications.',
        questionType: 'short_answer',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        title: 'Section D: HOTS & Word Problems (L5-L6 Evaluate & Create)',
        instruction: 'Solve multi-step non-routine problem solving questions.',
        questionType: 'long_answer',
        marksPerQuestion: 4,
        numberOfQuestions: 3,
        totalSectionMarks: 12,
      },
    ],
  },
  science: {
    key: 'science',
    displayName: 'Science & Technology',
    nativeName: 'General Science (विज्ञान व तंत्रज्ञान)',
    shortLabel: 'Science',
    Icon: Atom,
    gradient: 'from-cyan-600 via-sky-600 to-blue-700',
    bgLight: 'bg-cyan-50 text-cyan-900 border-cyan-200',
    textLight: 'text-cyan-700',
    borderLight: 'border-cyan-200',
    borderActive: 'border-cyan-600',
    ringActive: 'ring-cyan-500/25',
    accentHex: '#0891b2',
    recommendedPatternTitle: 'Science Standard: Concepts, Diagrams, Experiments & Scientific Reasoning',
    archetypeSections: [
      {
        title: 'Section A: Objective & Diagram Labels (L1 Recall)',
        instruction: 'Answer all multiple choice questions and scientific nomenclature.',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        title: 'Section B: Scientific Reasons & Distinctions (L2 Comprehend)',
        instruction: 'Give scientific reasons and state differences (any 4).',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'Section C: Chemical Equations & Life Processes (L3-L4 Analyze)',
        instruction: 'Solve reaction mechanisms, numericals, and process questions.',
        questionType: 'short_answer',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        title: 'Section D: Experimental Design & HOTS Investigation (L5-L6 Create)',
        instruction: 'Draw labeled schematics and explain experimental observations.',
        questionType: 'case_study',
        marksPerQuestion: 4,
        numberOfQuestions: 2,
        totalSectionMarks: 8,
      },
    ],
  },
  marathi: {
    key: 'marathi',
    displayName: 'Marathi (मराठी)',
    nativeName: 'Marathi Kumarbharati / Aksharbharati',
    shortLabel: 'Marathi',
    Icon: BookMarked,
    gradient: 'from-amber-600 via-orange-600 to-amber-700',
    bgLight: 'bg-amber-50 text-amber-950 border-amber-200',
    textLight: 'text-amber-800',
    borderLight: 'border-amber-200',
    borderActive: 'border-amber-600',
    ringActive: 'ring-amber-500/25',
    accentHex: '#d97706',
    recommendedPatternTitle: 'Maharashtra SSC Pattern: गद्य, पद्य, व्याकरण व उपयोजित लेखन',
    archetypeSections: [
      {
        title: 'विभाग १: गद्य व आकलन (Prose Comprehension - L1 to L2)',
        instruction: 'उतारा वाचून खालील कृती पूर्ण करा. (स्वमत कृतीसह)',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'विभाग २: पद्य व रसग्रहण (Poetry Appreciation - L2 to L3)',
        instruction: 'कवितेच्या ओळी वाचून विचारलेल्या कृती व काव्यसौंदर्य स्पष्ट करा.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 4,
        totalSectionMarks: 8,
      },
      {
        title: 'विभाग ३: भाषाभ्यास व व्याकरण (Grammar & Language Study - L3 to L4)',
        instruction: 'वाक्यरूपांतर, समास, वाक्प्रचार व शब्दसंपत्ती कृती अचूक सोडवा.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 6,
        totalSectionMarks: 12,
      },
      {
        title: 'विभाग ४: उपयोजित लेखन व सृजनशीलता (Applied Writing - L5 to L6)',
        instruction: 'पत्रलेखन, जाहिरात लेखन किंवा निबंध (कोणतेही दोन विषय).',
        questionType: 'long_answer',
        marksPerQuestion: 5,
        numberOfQuestions: 2,
        totalSectionMarks: 10,
      },
    ],
  },
  hindi: {
    key: 'hindi',
    displayName: 'Hindi (हिंदी)',
    nativeName: 'Hindi Lokbharati / Sparsh / Kshitij',
    shortLabel: 'Hindi',
    Icon: Languages,
    gradient: 'from-rose-600 via-red-600 to-rose-700',
    bgLight: 'bg-rose-50 text-rose-950 border-rose-200',
    textLight: 'text-rose-700',
    borderLight: 'border-rose-200',
    borderActive: 'border-rose-600',
    ringActive: 'ring-rose-500/25',
    accentHex: '#e11d48',
    recommendedPatternTitle: 'Hindi Board Pattern: अपठित बोध, व्यावहारिक व्याकरण, पाठ्यपुस्तक व रचनात्मक लेखन',
    archetypeSections: [
      {
        title: 'खंड क: अपठित बोध व गद्यांश (Unseen Comprehension - L1 to L2)',
        instruction: 'गद्यांश पढ़कर प्रश्नों के सटीक उत्तर दीजिए।',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 4,
        totalSectionMarks: 8,
      },
      {
        title: 'खंड ख: व्यावहारिक व्याकरण (Applied Hindi Grammar - L3 to L4)',
        instruction: 'संधि, समास, मुहावरे, वाक्य-भेद व पद-परिचय पर आधारित प्रश्न।',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        title: 'खंड ग: पाठ्यपुस्तक प्रश्नोत्तर (Literature & Poetry - L2 to L4)',
        instruction: 'स्पर्श व संचयन के पाठों पर आधारित बोधात्मक व विश्लेषणात्मक प्रश्न।',
        questionType: 'short_answer',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        title: 'खंड घ: रचनात्मक व सृजनात्मक लेखन (Creative Composition - L5 to L6)',
        instruction: 'अनुच्छेद लेखन, औपचारिक पत्र, संदेश अथवा संवाद लेखन।',
        questionType: 'long_answer',
        marksPerQuestion: 5,
        numberOfQuestions: 2,
        totalSectionMarks: 10,
      },
    ],
  },
  english: {
    key: 'english',
    displayName: 'English Language & Literature',
    nativeName: 'English Kumarbharati / First Flight',
    shortLabel: 'English',
    Icon: BookOpen,
    gradient: 'from-blue-600 via-indigo-600 to-blue-800',
    bgLight: 'bg-blue-50 text-blue-950 border-blue-200',
    textLight: 'text-blue-700',
    borderLight: 'border-blue-200',
    borderActive: 'border-blue-600',
    ringActive: 'ring-blue-500/25',
    accentHex: '#2563eb',
    recommendedPatternTitle: 'English CBSE/SSC Pattern: Reading, Grammar, Writing Skills & Literature',
    archetypeSections: [
      {
        title: 'Section A: Reading Skills & Discursive Passage (L1 to L2)',
        instruction: 'Read the unseen passage carefully and answer the comprehension tasks.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'Section B: Grammar & Integrated Language Study (L3 Apply)',
        instruction: 'Error correction, reported speech, tenses, and determiners.',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        title: 'Section C: Creative Writing Skills (L5 to L6 Create)',
        instruction: 'Formal letter to the editor and analytical paragraph writing.',
        questionType: 'long_answer',
        marksPerQuestion: 5,
        numberOfQuestions: 2,
        totalSectionMarks: 10,
      },
      {
        title: 'Section D: Literature Textbooks & Long Answer (L3 to L5)',
        instruction: 'Short and long thematic character analyses from core course texts.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
    ],
  },
  social_science: {
    key: 'social_science',
    displayName: 'Social Sciences',
    nativeName: 'History, Civics & Geography (सामाजिक शास्त्रे)',
    shortLabel: 'Social Studies',
    Icon: Globe,
    gradient: 'from-amber-700 via-orange-700 to-yellow-800',
    bgLight: 'bg-amber-50 text-amber-950 border-amber-300',
    textLight: 'text-amber-800',
    borderLight: 'border-amber-300',
    borderActive: 'border-amber-700',
    ringActive: 'ring-amber-600/25',
    accentHex: '#b45309',
    recommendedPatternTitle: 'Social Science Pattern: Objective Facts, Case Analysis, Maps & Essay Answers',
    archetypeSections: [
      {
        title: 'Section A: Multiple Choice Facts & Chronology (L1 Recall)',
        instruction: 'Choose the appropriate historical event, date, or civic concept.',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        title: 'Section B: Short Conceptual Answers & Map Marking (L2-L3)',
        instruction: 'State historical causes, constitutional features, and locate geographic sites.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'Section C: Source-Based Case Analysis (L3-L4 Analyze)',
        instruction: 'Read the historical extract / resource document and answer questions.',
        questionType: 'case_study',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        title: 'Section D: Detailed Evaluation & Arguments (L5 Evaluate)',
        instruction: 'Provide balanced historical appraisals and geographical explanations.',
        questionType: 'long_answer',
        marksPerQuestion: 4,
        numberOfQuestions: 2,
        totalSectionMarks: 8,
      },
    ],
  },
  sanskrit: {
    key: 'sanskrit',
    displayName: 'Sanskrit (संस्कृत)',
    nativeName: 'Sanskrit Aamod / Anand (आमोदः / आनन्दः)',
    shortLabel: 'Sanskrit',
    Icon: Feather,
    gradient: 'from-purple-600 via-indigo-600 to-purple-800',
    bgLight: 'bg-purple-50 text-purple-950 border-purple-200',
    textLight: 'text-purple-700',
    borderLight: 'border-purple-200',
    borderActive: 'border-purple-600',
    ringActive: 'ring-purple-500/25',
    accentHex: '#9333ea',
    recommendedPatternTitle: 'Sanskrit Board Pattern: सुभाषित, श्लोकपूरण, गद्यांश व व्याकरण',
    archetypeSections: [
      {
        title: 'प्रथमः विभागः: सुगमसंस्कृतम् व चित्रवर्णनम् (L1 Recall)',
        instruction: 'संख्याः, चित्राधारित-वाक्यरचना व शब्दरूपाणि लिखत।',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 8,
        totalSectionMarks: 8,
      },
      {
        title: 'द्वितीयः विभागः: गद्य-पद्य आकलनम् (L2 Comprehend)',
        instruction: 'गद्यांशं पठित्वा अवबोधन-कृतीः कुरुत। श्लोकार्थं च लिखत।',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'तृतीयः विभागः: व्याकरणम् - सन्धि, समास व लकार (L3 Apply)',
        instruction: 'सन्धिविग्रहं कुरुत, समासं निर्दिशत, धातुरूपाणि च योजयत।',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 6,
        totalSectionMarks: 12,
      },
      {
        title: 'चतुर्थः विभागः: श्लोककण्ठस्थीकरणम् व निबंधलेखनम् (L5-L6)',
        instruction: 'शुद्ध-श्लोकपूरणं कुरुत अथवा संस्कृतेन लघुनिबंधं रचयत।',
        questionType: 'long_answer',
        marksPerQuestion: 5,
        numberOfQuestions: 2,
        totalSectionMarks: 10,
      },
    ],
  },
  computer_science: {
    key: 'computer_science',
    displayName: 'Computer Studies / ICT',
    nativeName: 'Computer Science & Informatics',
    shortLabel: 'Computer / ICT',
    Icon: Cpu,
    gradient: 'from-violet-600 via-purple-600 to-indigo-700',
    bgLight: 'bg-violet-50 text-violet-950 border-violet-200',
    textLight: 'text-violet-700',
    borderLight: 'border-violet-200',
    borderActive: 'border-violet-600',
    ringActive: 'ring-violet-500/25',
    accentHex: '#7c3aed',
    recommendedPatternTitle: 'Computer Science Pattern: Syntax MCQs, Code Output, Flowcharts & Algorithms',
    archetypeSections: [
      {
        title: 'Section A: Syntax & Architectural MCQs (L1 Recall)',
        instruction: 'Select the correct output, syntax keyword, or data representation.',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        title: 'Section B: Output Tracing & Error Debugging (L2-L3 Apply)',
        instruction: 'Find syntax/logical bugs in given code snippets and predict output.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'Section C: Algorithmic Logic & Data Structures (L3-L4 Analyze)',
        instruction: 'Construct algorithms, pseudo-code routines, and trace loops/arrays.',
        questionType: 'short_answer',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        title: 'Section D: Complete Program Synthesis & HOTS (L5-L6 Create)',
        instruction: 'Write complete modular code with functions, validations, and edge cases.',
        questionType: 'long_answer',
        marksPerQuestion: 4,
        numberOfQuestions: 2,
        totalSectionMarks: 8,
      },
    ],
  },
  general: {
    key: 'general',
    displayName: 'General School Subject',
    nativeName: 'General School Curriculum',
    shortLabel: 'General',
    Icon: BookOpen,
    gradient: 'from-slate-700 via-stone-700 to-slate-800',
    bgLight: 'bg-stone-100 text-stone-900 border-stone-200',
    textLight: 'text-stone-700',
    borderLight: 'border-stone-200',
    borderActive: 'border-stone-600',
    ringActive: 'ring-stone-500/25',
    accentHex: '#475569',
    recommendedPatternTitle: 'Standard Academic Pattern: Objective, Short & Long Answer Sections',
    archetypeSections: [
      {
        title: 'Section A: Objective Questions (L1 Recall)',
        instruction: 'Answer all multiple choice questions.',
        questionType: 'multiple_choice',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        title: 'Section B: Short Conceptual Questions (L2-L3)',
        instruction: 'Answer with definitions and brief explanations.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        title: 'Section C: Analytical Problem Solving (L3-L4)',
        instruction: 'Answer with full reasoning and working steps.',
        questionType: 'short_answer',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        title: 'Section D: Long Comprehensive Answer (L5-L6)',
        instruction: 'Provide in-depth structured essays or solutions.',
        questionType: 'long_answer',
        marksPerQuestion: 4,
        numberOfQuestions: 2,
        totalSectionMarks: 8,
      },
    ],
  },
};

/**
 * Matches an arbitrary subject string (e.g. from teacher input or presets) to a visual config
 */
export function getSubjectVisualConfig(subjectStr?: string): SubjectVisualConfig {
  if (!subjectStr) return SUBJECT_VISUALS.general;
  const s = subjectStr.toLowerCase().trim();

  // Check compound / multi-word subjects first so "Social Science" or "Computer Science" don't match generic "science"
  if (
    s.includes('computer') ||
    s.includes('ict') ||
    s.includes('code') ||
    s.includes('python') ||
    s.includes('informatics') ||
    s.includes('संगणक')
  ) {
    return SUBJECT_VISUALS.computer_science;
  }
  if (
    s.includes('social') ||
    s.includes('history') ||
    s.includes('geography') ||
    s.includes('civics') ||
    s.includes('इतिहास') ||
    s.includes('भूगोल') ||
    s.includes('नागरिक')
  ) {
    return SUBJECT_VISUALS.social_science;
  }
  if (s.includes('math') || s.includes('गणित') || s.includes('algebra') || s.includes('geometry') || s.includes('calculus')) {
    return SUBJECT_VISUALS.mathematics;
  }
  if (
    s.includes('science') ||
    s.includes('विज्ञान') ||
    s.includes('physics') ||
    s.includes('chem') ||
    s.includes('bio') ||
    s.includes('भौतिक') ||
    s.includes('रसायन')
  ) {
    return SUBJECT_VISUALS.science;
  }
  if (s.includes('marathi') || s.includes('मराठी') || s.includes('kumarbharati') || s.includes('aksharbharati')) {
    return SUBJECT_VISUALS.marathi;
  }
  if (s.includes('hindi') || s.includes('हिंदी') || s.includes('lokbharati') || s.includes('sparsh') || s.includes('kshitij')) {
    return SUBJECT_VISUALS.hindi;
  }
  if (s.includes('sanskrit') || s.includes('संस्कृत') || s.includes('aamod') || s.includes('anand')) {
    return SUBJECT_VISUALS.sanskrit;
  }
  if (s.includes('english') || s.includes('इंग्रजी') || s.includes('first flight') || s.includes('literature')) {
    return SUBJECT_VISUALS.english;
  }

  return SUBJECT_VISUALS.general;
}

interface SubjectIconBadgeProps {
  subject: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'filled' | 'light' | 'outline' | 'icon-only';
  className?: string;
  showLabel?: boolean;
}

export const SubjectIconBadge: React.FC<SubjectIconBadgeProps> = ({
  subject,
  size = 'md',
  variant = 'filled',
  className = '',
  showLabel = false,
}) => {
  const config = getSubjectVisualConfig(subject);
  const Icon = config.Icon;

  const sizeDimensions = {
    xs: { badge: 'w-5 h-5 rounded-md', icon: 'w-3 h-3', text: 'text-[10px]' },
    sm: { badge: 'w-7 h-7 rounded-lg', icon: 'w-3.5 h-3.5', text: 'text-xs' },
    md: { badge: 'w-9 h-9 rounded-xl', icon: 'w-4 h-4', text: 'text-xs' },
    lg: { badge: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5', text: 'text-sm' },
    xl: { badge: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7', text: 'text-base' },
  }[size];

  if (variant === 'icon-only') {
    return <Icon className={`${sizeDimensions.icon} ${className}`} />;
  }

  if (variant === 'light') {
    return (
      <div
        className={`inline-flex items-center gap-2 ${showLabel ? 'px-2.5 py-1' : ''} ${className}`}
        title={`${config.displayName} (${config.nativeName})`}
      >
        <div
          className={`${sizeDimensions.badge} ${config.bgLight} flex items-center justify-center shrink-0 shadow-xs border`}
        >
          <Icon className={sizeDimensions.icon} />
        </div>
        {showLabel && (
          <span className={`font-semibold ${sizeDimensions.text} ${config.textLight}`}>
            {config.shortLabel}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'outline') {
    return (
      <div
        className={`inline-flex items-center gap-2 ${showLabel ? 'px-2.5 py-1' : ''} ${className}`}
        title={`${config.displayName} (${config.nativeName})`}
      >
        <div
          className={`${sizeDimensions.badge} bg-white border ${config.borderLight} ${config.textLight} flex items-center justify-center shrink-0 shadow-xs`}
        >
          <Icon className={sizeDimensions.icon} />
        </div>
        {showLabel && (
          <span className={`font-semibold ${sizeDimensions.text} ${config.textLight}`}>
            {config.shortLabel}
          </span>
        )}
      </div>
    );
  }

  // Default: Filled gradient
  return (
    <div
      className={`inline-flex items-center gap-2 ${showLabel ? 'px-2.5 py-1' : ''} ${className}`}
      title={`${config.displayName} (${config.nativeName})`}
    >
      <div
        className={`${sizeDimensions.badge} bg-gradient-to-br ${config.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
      >
        <Icon className={sizeDimensions.icon} />
      </div>
      {showLabel && (
        <span className={`font-bold ${sizeDimensions.text} text-slate-900`}>
          {config.shortLabel}
        </span>
      )}
    </div>
  );
};

import { ExamPaper, PaperPattern } from '../types/exam.js';
import {
  MARATHI_SYLLABUS,
  HINDI_SYLLABUS,
  SANSKRIT_SYLLABUS,
} from './schoolCurriculumPresets.js';

export interface CuratedSyllabus {
  id: string;
  subject: string;
  grade: string;
  title: string;
  description: string;
  chapters: {
    name: string;
    topics: string[];
    weightageMarks?: number;
  }[];
  sampleTextbookExcerpt: string;
}

export const PRESET_PATTERNS: PaperPattern[] = [
  {
    id: 'pattern-ssc-marathi-40',
    name: 'महाराष्ट्र राज्य मंडळ (SSC) मराठी कृतिपत्रिका (40 Marks / 2 Hours)',
    examType: 'midterm_exam',
    totalMarks: 40,
    durationMinutes: 120,
    generalInstructions: [
      'सर्व कृती सोडवणे आवश्यक आहे.',
      'विभाग १ मधील कृती दिलेल्या गद्य परिच्छेदावर (उताऱ्यावर) आधारित आहेत.',
      'सुवाच्य अक्षरात लेखन करावे. व्याकरण व शुद्धलेखन नियमांचे पालन करावे.',
      'काठिण्यपातळी व ज्ञानात्मक स्तर (L1 स्मरण ते L6 सृजनशीलता) क्रमाने प्रश्नांची मांडणी केली आहे.',
    ],
    sections: [
      {
        id: 'sec-ssc-mar-a',
        title: 'विभाग १: गद्य व आकलन कृती (Reading Comprehension - 10 Marks)',
        instruction: 'खालील उतारा काळजीपूर्वक वाचून त्यावर आधारित विचारलेल्या कृती सोडवा.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
        passageTitle: 'प्र. १ (अ) पठित गद्य परिच्छेद (खालील उतारा काळजीपूर्वक वाचा आणि विचारलेल्या कृती सोडवा):',
        readingPassage: `आपल्या मराठी भाषेत शब्दांची केवढी तरी श्रीमंती आहे! आपण दैनंदिन व्यवहारात सहजगत्या मराठी बोलतो; पण तिचे अंतर्गत सौंदर्य व सामर्थ्य आपण समजून घेतो का? शब्दात अर्थाच्या अनेक छटा लपलेल्या असतात. एकाच शब्दाचे निरनिराळ्या संदर्भात भिन्न अर्थ होतात. भाषेत वाक्प्रचारांना विशेष स्थान असते. वाक्प्रचार ही भाषेची खरी समृद्धी आहे. 'खडे फोडणे' म्हणजे दगड फोडणे नव्हे, तर दुसऱ्याला सतत दोष देणे! जर आपण शब्दांचा नेमका अर्थ समजून घेतला नाही, तर मोठा अनर्थ ओढवू शकतो. म्हणून भाषेचा योग्य अभ्यास आणि शब्दांचे सूक्ष्म अर्थ जाणून घेणे प्रत्येक विद्यार्थ्यासाठी अनिवार्य आहे.`,
      },
      {
        id: 'sec-ssc-mar-b',
        title: 'विभाग २: पद्य व रसग्रहण कृती (Poetry Appreciation - 8 Marks)',
        instruction: 'कवितेच्या ओळींचा संदर्भ लक्षात घेऊन भावार्थ व रसग्रहण स्पष्ट करा.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 4,
        totalSectionMarks: 8,
      },
      {
        id: 'sec-ssc-mar-c',
        title: 'विभाग ३: भाषाभ्यास व व्याकरण कृती (Grammar & Language Study - 12 Marks)',
        instruction: 'वाक्यरूपांतर, समास, वाक्प्रचार व शब्दसंपत्ती कृती अचूक सोडवा.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 6,
        totalSectionMarks: 12,
      },
      {
        id: 'sec-ssc-mar-d',
        title: 'विभाग ४: उपयोजित लेखन व सृजनशीलता (Applied Writing - 10 Marks)',
        instruction: 'पत्रलेखन, सारांश, जाहिरात व निबंध यांपैकी दिलेल्या कृती सोडवा.',
        questionType: 'long_answer',
        marksPerQuestion: 5,
        numberOfQuestions: 2,
        totalSectionMarks: 10,
      },
    ],
  },
  {
    id: 'pattern-unit-test-20',
    name: 'Standard Unit Test (20 Marks / 45 Min)',
    examType: 'unit_test',
    totalMarks: 20,
    durationMinutes: 45,
    generalInstructions: [
      'This question paper contains 3 sections: A, B, and C.',
      'Section A comprises 5 Multiple Choice Questions carrying 1 mark each.',
      'Section B comprises 3 Short Answer Questions carrying 2 marks each.',
      'Section C comprises 3 Analytical/Problem questions carrying 3 marks each.',
      'All questions are compulsory. Internal choice is provided in 1 question of Section C.',
      'Use of calculators is strictly prohibited unless authorized.',
    ],
    sections: [
      {
        id: 'sec-ut-a',
        title: 'Section A: Multiple Choice Questions (MCQ)',
        instruction: 'Select the most appropriate option for each question. Each question carries 1 mark.',
        questionType: 'mcq',
        marksPerQuestion: 1,
        numberOfQuestions: 5,
        totalSectionMarks: 5,
      },
      {
        id: 'sec-ut-b',
        title: 'Section B: Short Answer Questions',
        instruction: 'Answer in 30-50 words. Each question carries 2 marks.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 3,
        totalSectionMarks: 6,
      },
      {
        id: 'sec-ut-c',
        title: 'Section C: Problem Solving & Long Conceptual Questions',
        instruction: 'Answer in 60-90 words. Show complete working steps where applicable. Each question carries 3 marks.',
        questionType: 'numerical_problem',
        marksPerQuestion: 3,
        numberOfQuestions: 3,
        totalSectionMarks: 9,
      },
    ],
  },
  {
    id: 'pattern-semester-80',
    name: 'Semester Board Final (80 Marks / 3 Hours)',
    examType: 'semester_exam',
    totalMarks: 80,
    durationMinutes: 180,
    generalInstructions: [
      'The question paper comprises 5 Sections – A, B, C, D, and E.',
      'Section A comprises 20 Objective Type Questions (MCQ and Assertion-Reasoning) of 1 mark each.',
      'Section B comprises 6 Very Short Answer Type Questions of 2 marks each.',
      'Section C comprises 7 Short Answer Type Questions of 3 marks each.',
      'Section D comprises 3 Long Answer Type Questions of 5 marks each with internal choices.',
      'Section E comprises 3 Source-based / Case-based units of assessment of 4 marks each with sub-parts.',
      'Draw neat diagrams wherever required. Marks are indicated against each question.',
    ],
    sections: [
      {
        id: 'sec-sem-a',
        title: 'Section A: Objective & Multiple Choice',
        instruction: 'Q1 to Q20 are multiple choice questions carrying 1 mark each.',
        questionType: 'mcq',
        marksPerQuestion: 1,
        numberOfQuestions: 20,
        totalSectionMarks: 20,
      },
      {
        id: 'sec-sem-b',
        title: 'Section B: Very Short Answer Questions',
        instruction: 'Q21 to Q26 are very short answer questions carrying 2 marks each. Answer should not exceed 40 words.',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 6,
        totalSectionMarks: 12,
      },
      {
        id: 'sec-sem-c',
        title: 'Section C: Short Answer Questions',
        instruction: 'Q27 to Q33 are short answer questions carrying 3 marks each. Answer should not exceed 80 words.',
        questionType: 'short_answer',
        marksPerQuestion: 3,
        numberOfQuestions: 7,
        totalSectionMarks: 21,
      },
      {
        id: 'sec-sem-d',
        title: 'Section D: Long Answer Questions',
        instruction: 'Q34 to Q36 are long answer questions carrying 5 marks each. Detailed derivations or proofs required.',
        questionType: 'long_answer',
        marksPerQuestion: 5,
        numberOfQuestions: 3,
        totalSectionMarks: 15,
      },
      {
        id: 'sec-sem-e',
        title: 'Section E: Case Study & Integrated Scenarios',
        instruction: 'Q37 to Q39 are case study based questions with sub-parts carrying 4 marks each.',
        questionType: 'case_study',
        marksPerQuestion: 4,
        numberOfQuestions: 3,
        totalSectionMarks: 12,
      },
    ],
  },
  {
    id: 'pattern-midterm-40',
    name: 'Mid-Term Examination (40 Marks / 90 Min)',
    examType: 'midterm_exam',
    totalMarks: 40,
    durationMinutes: 90,
    generalInstructions: [
      'This paper contains 4 sections: A, B, C, and D.',
      'Section A has 10 MCQs of 1 mark each.',
      'Section B has 5 Short Answer questions of 2 marks each.',
      'Section C has 4 Conceptual / Derivation questions of 3 marks each.',
      'Section D has 2 High Order Thinking Skills (HOTS) questions of 4 marks each.',
      'All answers must be written neatly with units specified.',
    ],
    sections: [
      {
        id: 'sec-mid-a',
        title: 'Section A: Objective Assessment',
        instruction: 'Choose the correct option for each question (1 Mark each).',
        questionType: 'mcq',
        marksPerQuestion: 1,
        numberOfQuestions: 10,
        totalSectionMarks: 10,
      },
      {
        id: 'sec-mid-b',
        title: 'Section B: Conceptual Short Questions',
        instruction: 'Brief explanations (2 Marks each).',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        totalSectionMarks: 10,
      },
      {
        id: 'sec-mid-c',
        title: 'Section C: Analytical Problem Solving',
        instruction: 'Step-by-step problem solving (3 Marks each).',
        questionType: 'numerical_problem',
        marksPerQuestion: 3,
        numberOfQuestions: 4,
        totalSectionMarks: 12,
      },
      {
        id: 'sec-mid-d',
        title: 'Section D: High Order Thinking Skills (HOTS)',
        instruction: 'Deep synthesis and real-world application (4 Marks each).',
        questionType: 'case_study',
        marksPerQuestion: 4,
        numberOfQuestions: 2,
        totalSectionMarks: 8,
      },
    ],
  },
  {
    id: 'pattern-quiz-15',
    name: 'Speed Diagnostic Quiz (15 Marks / 20 Min)',
    examType: 'practice_quiz',
    totalMarks: 15,
    durationMinutes: 20,
    generalInstructions: [
      'This diagnostic quiz contains 15 objective questions.',
      'Each question carries 1 mark. There is no negative marking.',
      'Aim for speed and conceptual precision.',
    ],
    sections: [
      {
        id: 'sec-qz-a',
        title: 'Section A: Rapid Diagnostic MCQs',
        instruction: 'Select the best answer for each question.',
        questionType: 'mcq',
        marksPerQuestion: 1,
        numberOfQuestions: 15,
        totalSectionMarks: 15,
      },
    ],
  },
];

export const CURATED_SYLLABI: CuratedSyllabus[] = [
  MARATHI_SYLLABUS,
  HINDI_SYLLABUS,
  SANSKRIT_SYLLABUS,
  {
    id: 'sci-g10',
    subject: 'Science & Physics',
    grade: 'Grade 10',
    title: 'Grade 10 Natural Sciences: Energy, Chemical Reactions & Life Systems',
    description: 'Comprehensive curriculum covering foundational physical sciences, biochemical regulation, and electrical circuits.',
    chapters: [
      {
        name: 'Chemical Reactions and Equations',
        topics: [
          'Types of Chemical Reactions (Combination, Decomposition, Displacement, Redox)',
          'Balancing Chemical Equations',
          'Corrosion and Rancidity prevention',
          'Exothermic and Endothermic dynamics',
        ],
        weightageMarks: 12,
      },
      {
        name: 'Acids, Bases and Salts',
        topics: [
          'pH Scale and its everyday importance',
          'Bleaching powder, Baking soda, Washing soda, and Plaster of Paris preparation',
          'Neutralization reactions and indicators',
        ],
        weightageMarks: 10,
      },
      {
        name: 'Life Processes (Biology)',
        topics: [
          'Autotrophic and Heterotrophic Nutrition in plants and humans',
          'Aerobic vs Anaerobic Respiration and ATP generation',
          'Human Circulatory System and double circulation',
          'Excretion in humans and structure of nephron',
        ],
        weightageMarks: 18,
      },
      {
        name: 'Electricity and Circuits',
        topics: [
          'Ohm Law (V = IR) and resistance factors',
          'Resistors in series and parallel networks',
          'Joule heating effect and electrical power (P = VI = I²R = V²/R)',
          'Domestic electric circuits and safety earthing',
        ],
        weightageMarks: 15,
      },
      {
        name: 'Light: Reflection and Refraction',
        topics: [
          'Spherical mirrors, focal length, and mirror formula',
          'Refraction through glass slab and Snell Law',
          'Lens formula and optical magnification',
          'Power of lenses and ray diagrams',
        ],
        weightageMarks: 15,
      },
    ],
    sampleTextbookExcerpt: `CHAPTER 4: ELECTRICITY AND ITS HEATING EFFECTS
Electric current is expressed by the amount of charge flowing through a particular area in unit time. That is, current I = Q/t, where Q is charge in coulombs and t is time in seconds. The SI unit of electric current is ampere (A). 
Potential difference V across two points in an electric circuit carrying some current is defined as the work done W to move a unit charge Q from one point to the other: V = W/Q.
Georg Simon Ohm found that the electric current flowing through a metallic wire is directly proportional to the potential difference across its ends, provided temperature remains constant: V ∝ I or V = IR, where R is a constant called resistance measured in Ohms (Ω).
Factors affecting resistance: R = ρ(l/A), where ρ is electrical resistivity of the conductor material, l is length, and A is cross-sectional area.
When resistors are connected in series: R_eq = R1 + R2 + R3. The current through each resistor is identical, but potential differences add up.
When connected in parallel: 1/R_eq = 1/R1 + 1/R2 + 1/R3. The potential difference across each parallel branch is equal, while the total current divides.
Joule Law of Heating: Heat produced H = I²Rt. Electric power P = VI = I²R = V²/R. Commercial unit of electrical energy is kilowatt-hour (kWh), where 1 kWh = 3.6 × 10⁶ Joules.`,
  },
  {
    id: 'math-g12',
    subject: 'Mathematics',
    grade: 'Grade 12',
    title: 'Senior Secondary Calculus, Vectors & Differential Equations',
    description: 'Rigorous mathematics curriculum focused on differential and integral calculus, vector algebra, and spatial analysis.',
    chapters: [
      {
        name: 'Continuity and Differentiability',
        topics: [
          'Limits and continuity criteria',
          'Derivative of implicit, inverse trigonometric, and parametric functions',
          'Logarithmic differentiation',
          'Rolle and Mean Value Theorems',
        ],
        weightageMarks: 15,
      },
      {
        name: 'Applications of Derivatives',
        topics: [
          'Rate of change of quantities',
          'Increasing and decreasing functions',
          'Maxima and minima word problems in geometry and economics',
        ],
        weightageMarks: 12,
      },
      {
        name: 'Integrals and Techniques',
        topics: [
          'Integration by substitution, partial fractions, and by parts',
          'Definite integrals and fundamental theorem of calculus',
          'Properties of definite integrals and symmetry',
        ],
        weightageMarks: 20,
      },
      {
        name: 'Differential Equations',
        topics: [
          'Order and degree of differential equations',
          'Separable variables method and homogeneous equations',
          'Linear differential equations (dy/dx + Py = Q)',
        ],
        weightageMarks: 13,
      },
      {
        name: 'Vectors and Three-Dimensional Geometry',
        topics: [
          'Dot product, cross product, and scalar triple products',
          'Direction cosines and direction ratios of a line',
          'Shortest distance between two skew lines',
        ],
        weightageMarks: 20,
      },
    ],
    sampleTextbookExcerpt: `UNIT 3: INTEGRALS AND DIFFERENTIAL CALCULUS
The process of integration is the reverse process of differentiation. Let f(x) be a function. If d/dx [F(x)] = f(x), then ∫ f(x) dx = F(x) + C, where C is the arbitrary constant of integration.
Integration by Parts: ∫ u v dx = u ∫ v dx - ∫ [ (du/dx) ∫ v dx ] dx, often chosen using the ILATE priority rule: Inverse trigonometric, Logarithmic, Algebraic, Trigonometric, Exponential.
Fundamental Theorem of Calculus: If f is continuous on [a, b] and F is an antiderivative of f, then ∫_a^b f(x) dx = F(b) - F(a).
Key Definite Integral Property: ∫_0^a f(x) dx = ∫_0^a f(a - x) dx.
Linear Differential Equation of First Order: dy/dx + P(x)y = Q(x). The integrating factor is I.F. = e^(∫ P(x) dx). The general solution is given by: y · (I.F.) = ∫ (Q(x) · (I.F.)) dx + C.`,
  },
  {
    id: 'cs-g11',
    subject: 'Computer Science',
    grade: 'Grade 11 / 12',
    title: 'Python Programming, Data Structures & Computational Thinking',
    description: 'Foundations of computer science, algorithmic complexity, object-oriented abstractions, and file manipulation.',
    chapters: [
      {
        name: 'Python Fundamentals & Control Flow',
        topics: [
          'Data types, operators, and type casting',
          'Conditional branching (if-elif-else)',
          'Iterative loops (for, while, range, break, continue)',
        ],
        weightageMarks: 15,
      },
      {
        name: 'Data Structures (Strings, Lists, Tuples, Dictionaries)',
        topics: [
          'Slicing, indexing, and immutability rules',
          'List comprehensions and methods (append, extend, pop)',
          'Dictionary key-value mappings and hashing',
        ],
        weightageMarks: 20,
      },
      {
        name: 'Modular Programming with Functions',
        topics: [
          'Positional vs keyword vs default arguments',
          'Scope of variables (Local, Enclosing, Global, Built-in - LEGB)',
          'Recursion vs iteration trade-offs',
        ],
        weightageMarks: 15,
      },
      {
        name: 'File Handling & Exception Management',
        topics: [
          'Text files vs binary files (pickle module)',
          'Context managers (with open ... as f)',
          'Try-except-finally blocks and custom exceptions',
        ],
        weightageMarks: 15,
      },
      {
        name: 'Algorithmic Complexity & Sorting',
        topics: [
          'Linear search vs Binary search (O(log n))',
          'Bubble sort and Insertion sort algorithms',
          'Stack data structure (LIFO: push, pop, peek)',
        ],
        weightageMarks: 15,
      },
    ],
    sampleTextbookExcerpt: `MODULE 2: PYTHON DATA STRUCTURES AND FILE I/O
In Python, strings and tuples are immutable sequences, whereas lists and dictionaries are mutable collections. 
List slicing syntax: sequence[start:stop:step]. Negative indexing counts elements from the end, starting at -1.
Dictionary lookup is implemented via hash tables, giving average time complexity of O(1) for key lookups.
File Handling: Python uses file objects to interact with external storage. 
Opening a file in read mode ('r'), write mode ('w' which truncates existing file), or append mode ('a').
Using 'with open(filename, 'r') as file:' ensures deterministic resource cleanup even when unhandled exceptions occur.
Binary serialization in Python is achieved via the 'pickle' module: pickle.dump(object, file_handle) and pickle.load(file_handle).
Stack abstract data structure: Follows Last-In-First-Out (LIFO). Standard operations: Push (append), Pop (remove from top), Peek (inspect top), IsEmpty (check if length is 0).`,
  },
  {
    id: 'hist-g10',
    subject: 'History & Social Studies',
    grade: 'Grade 9 / 10',
    title: 'Modern World History, Revolutions & Democratic Institutions',
    description: 'Critical analysis of global revolutions, industrial transformations, democratic governance, and economic rights.',
    chapters: [
      {
        name: 'The French Revolution and the Rise of Nationalism',
        topics: [
          'The Three Estates and the socio-economic crisis of 1789',
          'The Fall of the Bastille and the Declaration of the Rights of Man',
          'Reign of Terror under Robespierre and Directory rule',
          'Napoleonic Code of 1804 and legacy across Europe',
        ],
        weightageMarks: 20,
      },
      {
        name: 'Industrial Revolution and Global Empires',
        topics: [
          'Technological breakthroughs in steam, textiles, and coal',
          'Urbanization, child labor, and working-class conditions',
          'Colonial trade networks and raw material extraction',
        ],
        weightageMarks: 20,
      },
      {
        name: 'Democratic Politics & Constitutional Design',
        topics: [
          'Preamble values: Sovereignty, Socialism, Secularism, Democracy, Republic',
          'Separation of Powers between Legislature, Executive, and Judiciary',
          'Fundamental Rights vs Directive Principles',
        ],
        weightageMarks: 20,
      },
    ],
    sampleTextbookExcerpt: `CHAPTER 1: THE FRENCH REVOLUTION (1789)
In 1774, Louis XVI of the Bourbon family ascended the throne of France. The society of eighteenth-century France was divided into three estates: the First Estate (Clergy), Second Estate (Nobility), and Third Estate (Big businessmen, merchants, court officials, lawyers, peasants, and artisans). Only members of the Third Estate paid taxes. The clergy enjoyed privileges including the collection of tithes, while feudal dues were extracted by the nobility.
On 14th July 1789, the agitated crowd stormed and destroyed the fortress-prison, the Bastille, which stood for the despotic power of the king. 
The National Assembly completed the draft of the constitution in 1791 to limit the monarch powers. In 1792, the Jacobin club under Maximilien Robespierre instituted the Reign of Terror, executing political adversaries via the guillotine. 
In 1804, Napoleon Bonaparte crowned himself Emperor of France, introducing the Napoleonic Code which abolished all privileges based on birth, established equality before law, and secured the right to property.`,
  },
];

// Rich ready-to-inspect preloaded exam paper for instant teacher preview
export const SAMPLE_EXAM_PAPER: ExamPaper = {
  id: 'exam-sample-science-10',
  title: 'Mid-Term Examination (2026-27)',
  schoolName: 'St. Augustine International Academy',
  subject: 'Science & Physical Principles',
  grade: 'Grade 10',
  date: 'November 15, 2026',
  totalMarks: 40,
  paperPattern: PRESET_PATTERNS[2], // Mid-Term 40M
  targetDifficultyRatio: {
    easy: 35,
    medium: 45,
    hard: 20,
  },
  approvalStatus: 'pending_hod_approval',
  authorName: 'Science Subject Teacher',
  authorRole: 'teacher',
  department: 'Science',
  approvalHistory: [
    {
      role: 'teacher',
      action: 'submitted',
      userName: 'Science Subject Teacher',
      timestamp: '2026-10-25T10:00:00.000Z',
      comment: 'Curriculum-aligned 40-marks science paper generated with full Bloom taxonomy rubrics. Submitted for HOD approval.',
    },
  ],
  syllabusCovered: [
    'Chemical Reactions and Equations',
    'Acids, Bases and Salts',
    'Life Processes',
    'Electricity and Circuits',
  ],
  createdAt: new Date().toISOString(),
  sections: [
    {
      blueprint: PRESET_PATTERNS[2].sections[0], // Section A: 10 MCQs
      questions: [
        {
          id: 'q-demo-1',
          sectionId: 'sec-mid-a',
          questionNumber: 1,
          type: 'mcq',
          questionText: 'When lead nitrate crystals are strongly heated in a dry boiling tube, what gas emission and residue are observed?',
          marks: 1,
          difficulty: 'easy',
          cognitiveLevel: 'remembering',
          chapterOrTopic: 'Chemical Reactions and Equations',
          options: [
            'Brown fumes of Nitrogen Dioxide (NO2) and yellow Lead Oxide residue',
            'Colorless, odorless gas with white residue',
            'Greenish-yellow chlorine gas with dark grey precipitate',
            'Pungent sulfur dioxide gas with red deposit',
          ],
          correctAnswer: 'Brown fumes of Nitrogen Dioxide (NO2) and yellow Lead Oxide residue',
          detailedExplanation: 'Thermal decomposition of lead nitrate: 2Pb(NO3)2 (s) → 2PbO (s) + 4NO2 (g) + O2 (g). Nitrogen dioxide is a reddish-brown pungent gas and lead(II) oxide (PbO) is yellow when hot/cold.',
          markingScheme: ['[1 Mark] For identifying brown NO2 gas fumes and yellow PbO residue.'],
        },
        {
          id: 'q-demo-2',
          sectionId: 'sec-mid-a',
          questionNumber: 2,
          type: 'mcq',
          questionText: 'A piece of wire having electrical resistance R is cut into 5 equal parts. These 5 parts are then connected in parallel. What is the equivalent resistance R\' of the parallel combination?',
          marks: 1,
          difficulty: 'medium',
          cognitiveLevel: 'applying',
          chapterOrTopic: 'Electricity and Circuits',
          options: [
            'R / 25',
            'R / 5',
            '5 R',
            '25 R',
          ],
          correctAnswer: 'R / 25',
          detailedExplanation: 'Each segment has resistance r = R / 5. When 5 such resistors are placed in parallel: 1/R\' = 5 * (1 / (R/5)) = 5 * (5/R) = 25/R. Therefore, R\' = R / 25.',
          markingScheme: ['[1 Mark] Correct formula application yielding R/25.'],
        },
        {
          id: 'q-demo-3',
          sectionId: 'sec-mid-a',
          questionNumber: 3,
          type: 'mcq',
          questionText: 'Which chamber of the human heart possesses the thickest muscular wall and why?',
          marks: 1,
          difficulty: 'easy',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Life Processes',
          options: [
            'Left Ventricle, because it must pump oxygenated blood throughout the systemic circulation at high pressure',
            'Right Ventricle, because it receives deoxygenated blood from the vena cava',
            'Right Atrium, because it regulates the sinoatrial pacemaker node',
            'Left Atrium, because it receives blood directly from the pulmonary veins',
          ],
          correctAnswer: 'Left Ventricle, because it must pump oxygenated blood throughout the systemic circulation at high pressure',
          detailedExplanation: 'The left ventricle pumps oxygenated blood via the aorta to all organ systems throughout the body, requiring significantly higher contraction force than the right ventricle which only pumps to adjacent lungs.',
          markingScheme: ['[1 Mark] Left Ventricle with high-pressure systemic circulation justification.'],
        },
        {
          id: 'q-demo-4',
          sectionId: 'sec-mid-a',
          questionNumber: 4,
          type: 'mcq',
          questionText: 'An aqueous solution turns red litmus paper blue. Excess addition of which of the following substances would reverse this color change?',
          marks: 1,
          difficulty: 'easy',
          cognitiveLevel: 'remembering',
          chapterOrTopic: 'Acids, Bases and Salts',
          options: [
            'Hydrochloric acid',
            'Baking powder',
            'Lime water',
            'Ammonium hydroxide solution',
          ],
          correctAnswer: 'Hydrochloric acid',
          detailedExplanation: 'Turning red litmus blue indicates the original solution is basic/alkaline. To reverse this change (turn blue litmus back to red), an acid such as Hydrochloric acid (HCl) must be added in excess.',
          markingScheme: ['[1 Mark] Identifying strong acid HCl.'],
        },
        {
          id: 'q-demo-5',
          sectionId: 'sec-mid-a',
          questionNumber: 5,
          type: 'mcq',
          questionText: 'In an experiment to demonstrate that chlorophyll is essential for photosynthesis, why are variegated leaves of Croton or Coleus boiled in alcohol before testing with iodine?',
          marks: 1,
          difficulty: 'medium',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Life Processes',
          options: [
            'To dissolve and remove chlorophyll pigments so that the blue-black starch color reaction is clearly visible',
            'To hydrolyze all glucose into simple monomers',
            'To kill bacterial contaminants on the leaf surface',
            'To soften the epidermal waxy cuticle for stomatal counting',
          ],
          correctAnswer: 'To dissolve and remove chlorophyll pigments so that the blue-black starch color reaction is clearly visible',
          detailedExplanation: 'Alcohol dissolves green chlorophyll pigments, de-colorizing the leaf so that the subsequent iodine test produces a high-contrast blue-black starch stain.',
          markingScheme: ['[1 Mark] Removing green chlorophyll for clear color visualization.'],
        },
        {
          id: 'q-demo-6',
          sectionId: 'sec-mid-a',
          questionNumber: 6,
          type: 'mcq',
          questionText: 'Two metallic conductors of the same material and equal length have radii in the ratio 1 : 2. If connected across the same voltage source, the ratio of heat produced in them in unit time is:',
          marks: 1,
          difficulty: 'hard',
          cognitiveLevel: 'analyzing',
          chapterOrTopic: 'Electricity and Circuits',
          options: [
            '1 : 4',
            '4 : 1',
            '1 : 2',
            '2 : 1',
          ],
          correctAnswer: '1 : 4',
          detailedExplanation: 'Resistance R ∝ 1/Area ∝ 1/r². Since radii ratio is 1:2, Area ratio is 1:4, so Resistance ratio R₁:R₂ = 4:1. With constant voltage V, Heat rate P = V²/R. Therefore P₁/P₂ = R₂/R₁ = 1/4.',
          markingScheme: ['[1 Mark] Correct analysis of P = V²/R giving 1:4.'],
        },
        {
          id: 'q-demo-7',
          sectionId: 'sec-mid-a',
          questionNumber: 7,
          type: 'mcq',
          questionText: 'Which of the following compounds is chemically known as Plaster of Paris?',
          marks: 1,
          difficulty: 'easy',
          cognitiveLevel: 'remembering',
          chapterOrTopic: 'Acids, Bases and Salts',
          options: [
            'CaSO₄ · ½ H₂O (Calcium sulfate hemihydrate)',
            'CaSO₄ · 2 H₂O (Gypsum)',
            'CaCO₃ · H₂O',
            'CaOCl₂ (Bleaching powder)',
          ],
          correctAnswer: 'CaSO₄ · ½ H₂O (Calcium sulfate hemihydrate)',
          detailedExplanation: 'Plaster of Paris is calcium sulfate hemihydrate: CaSO₄ · ½ H₂O. When mixed with water it re-forms gypsum (CaSO₄ · 2 H₂O).',
          markingScheme: ['[1 Mark] Correct formula CaSO₄ · ½ H₂O.'],
        },
        {
          id: 'q-demo-8',
          sectionId: 'sec-mid-a',
          questionNumber: 8,
          type: 'mcq',
          questionText: 'During anaerobic respiration in human skeletal muscle cells during intense sprint exercise, pyruvate is converted into:',
          marks: 1,
          difficulty: 'medium',
          cognitiveLevel: 'remembering',
          chapterOrTopic: 'Life Processes',
          options: [
            'Lactic acid + Energy',
            'Ethanol + Carbon dioxide + Energy',
            'Carbon dioxide + Water + 38 ATP',
            'Pyruvate stays unchanged without glycolysis',
          ],
          correctAnswer: 'Lactic acid + Energy',
          detailedExplanation: 'In oxygen-deprived human muscle cells, pyruvate undergoes lactic acid fermentation catalyzed by lactate dehydrogenase, resulting in muscle cramps.',
          markingScheme: ['[1 Mark] Lactic acid + energy identification.'],
        },
        {
          id: 'q-demo-9',
          sectionId: 'sec-mid-a',
          questionNumber: 9,
          type: 'mcq',
          questionText: 'A fuse wire used in household electrical appliances must possess which combination of physical properties?',
          marks: 1,
          difficulty: 'medium',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Electricity and Circuits',
          options: [
            'High resistivity and low melting point',
            'Low resistivity and high melting point',
            'High resistivity and extremely high melting point',
            'Zero resistance and infinite ductility',
          ],
          correctAnswer: 'High resistivity and low melting point',
          detailedExplanation: 'High resistivity ensures rapid Joule heat generation (H = I²Rt) upon excessive current, and low melting point ensures the alloy melts quickly to break the circuit.',
          markingScheme: ['[1 Mark] High resistivity + low melting point.'],
        },
        {
          id: 'q-demo-10',
          sectionId: 'sec-mid-a',
          questionNumber: 10,
          type: 'mcq',
          questionText: 'When dilute sulfuric acid is added to zinc granules in a conical flask, a colorless odorless gas is evolved that burns with a pop sound. This gas is:',
          marks: 1,
          difficulty: 'easy',
          cognitiveLevel: 'remembering',
          chapterOrTopic: 'Chemical Reactions and Equations',
          options: [
            'Hydrogen gas (H₂)',
            'Sulfur dioxide (SO₂)',
            'Oxygen gas (O₂)',
            'Carbon dioxide (CO₂)',
          ],
          correctAnswer: 'Hydrogen gas (H₂)',
          detailedExplanation: 'Zn (s) + H₂SO₄ (aq) → ZnSO₄ (aq) + H₂ (g). Hydrogen burns with a characteristic pop sound when ignited with a burning splinter.',
          markingScheme: ['[1 Mark] Hydrogen gas identified.'],
        },
      ],
    },
    {
      blueprint: PRESET_PATTERNS[2].sections[1], // Section B: 5 Short Answer (2M each = 10M)
      questions: [
        {
          id: 'q-demo-11',
          sectionId: 'sec-mid-b',
          questionNumber: 11,
          type: 'short_answer',
          questionText: 'Why is respiration considered an exothermic reaction? Write the balanced chemical equation for cellular respiration.',
          marks: 2,
          difficulty: 'easy',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Chemical Reactions and Equations',
          correctAnswer: 'During cellular respiration, glucose breaks down by combining with oxygen to release energy in the form of ATP.\nEquation: C₆H₁₂O₆ (aq) + 6O₂ (aq) → 6CO₂ (aq) + 6H₂O (l) + Energy (ATP)',
          detailedExplanation: 'Exothermic reactions liberate energy into the environment. In living cells, the oxidation of glucose releases 38 ATP molecules per molecule oxidized.',
          markingScheme: [
            '[1 Mark] Explanation that energy/heat is released during glucose oxidation.',
            '[1 Mark] Fully balanced chemical equation with correct coefficients.',
          ],
        },
        {
          id: 'q-demo-12',
          sectionId: 'sec-mid-b',
          questionNumber: 12,
          type: 'short_answer',
          questionText: 'State Ohm Law. Draw a circuit diagram showing the proper arrangement of an ammeter and voltmeter to verify this law experimentally.',
          marks: 2,
          difficulty: 'medium',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Electricity and Circuits',
          correctAnswer: 'Ohm Law states that electric current through a conductor is directly proportional to potential difference across its terminals at constant temperature (V = IR).\nAmmeter is connected in series; Voltmeter is connected in parallel across the resistor.',
          detailedExplanation: 'Ammeters have low resistance so they must be in series. Voltmeters have high resistance so they must be in parallel to avoid altering circuit current.',
          markingScheme: [
            '[1 Mark] Accurate statement of Ohm Law with constant temperature condition.',
            '[1 Mark] Circuit diagram or clear description showing ammeter in series, voltmeter in parallel, rheostat, and cell.',
          ],
        },
        {
          id: 'q-demo-13',
          sectionId: 'sec-mid-b',
          questionNumber: 13,
          type: 'short_answer',
          questionText: 'Fresh milk has a pH of 6. How does its pH change as it turns into curd? Explain the biological reason.',
          marks: 2,
          difficulty: 'medium',
          cognitiveLevel: 'applying',
          chapterOrTopic: 'Acids, Bases and Salts',
          correctAnswer: 'The pH decreases below 6 (becomes more acidic). Lactobacillus bacteria ferment lactose sugar in milk into lactic acid, which increases hydrogen ion [H⁺] concentration and lowers the pH.',
          detailedExplanation: 'Acids have pH < 7. Production of lactic acid by fermentation increases hydronium ion concentration, causing pH to drop between 4.5 and 5.0.',
          markingScheme: [
            '[1 Mark] Stating that pH decreases (becomes more acidic).',
            '[1 Mark] Mentioning Lactobacillus conversion of lactose into lactic acid.',
          ],
        },
        {
          id: 'q-demo-14',
          sectionId: 'sec-mid-b',
          questionNumber: 14,
          type: 'short_answer',
          questionText: 'Differentiate between arteries and veins based on: (a) Wall thickness and elasticity, (b) Direction of blood flow relative to the heart.',
          marks: 2,
          difficulty: 'easy',
          cognitiveLevel: 'remembering',
          chapterOrTopic: 'Life Processes',
          correctAnswer: '(a) Arteries have thick, highly elastic muscular walls to withstand high systolic pressure; Veins have thin, less muscular walls with internal valves.\n(b) Arteries carry blood away from the heart to tissues; Veins carry blood towards the heart from tissues.',
          detailedExplanation: 'Arteries handle high ventricular ejection pressures and lack valves; veins operate under low hydrostatic pressure and feature semilunar pocket valves.',
          markingScheme: [
            '[1 Mark] Correct contrast of wall thickness and elasticity.',
            '[1 Mark] Correct contrast of flow direction relative to the heart.',
          ],
        },
        {
          id: 'q-demo-15',
          sectionId: 'sec-mid-b',
          questionNumber: 15,
          type: 'short_answer',
          questionText: 'An electric heater is rated 220 V, 1100 W. Calculate: (a) The operating current drawn by the heater, (b) The resistance of the heating element.',
          marks: 2,
          difficulty: 'medium',
          cognitiveLevel: 'applying',
          chapterOrTopic: 'Electricity and Circuits',
          correctAnswer: '(a) Current I = P / V = 1100 / 220 = 5 A.\n(b) Resistance R = V / I = 220 / 5 = 44 Ω (or R = V² / P = 220² / 1100 = 44 Ω).',
          detailedExplanation: 'Using basic electrical power relations: P = VI gives current I, and Ohm Law R = V/I yields the resistance.',
          markingScheme: [
            '[1 Mark] Formula and calculation for current I = 5 A with units.',
            '[1 Mark] Formula and calculation for resistance R = 44 Ω with units.',
          ],
        },
      ],
    },
    {
      blueprint: PRESET_PATTERNS[2].sections[2], // Section C: 4 Analytical (3M each = 12M)
      questions: [
        {
          id: 'q-demo-16',
          sectionId: 'sec-mid-c',
          questionNumber: 16,
          type: 'numerical_problem',
          questionText: 'Three resistors of resistances 2 Ω, 3 Ω, and 6 Ω are provided. How can these three resistors be connected to give a total equivalent resistance of: (a) 4 Ω, and (b) 1 Ω? Draw circuit diagrams and show your mathematical calculations for both cases.',
          marks: 3,
          difficulty: 'hard',
          cognitiveLevel: 'analyzing',
          chapterOrTopic: 'Electricity and Circuits',
          correctAnswer: '(a) For 4 Ω: Connect 3 Ω and 6 Ω in parallel, then in series with 2 Ω.\nParallel of 3 and 6: R_p = (3 × 6)/(3 + 6) = 18/9 = 2 Ω. Total R = 2 + 2 = 4 Ω.\n(b) For 1 Ω: Connect all three resistors (2 Ω, 3 Ω, 6 Ω) in parallel.\n1/R_eq = 1/2 + 1/3 + 1/6 = (3 + 2 + 1)/6 = 6/6 = 1 ⇒ R_eq = 1 Ω.',
          detailedExplanation: 'Tests combination synthesis of electrical networks. Combining 3Ω and 6Ω in parallel produces 2Ω, which in series with 2Ω equals 4Ω. All three in parallel yield 1Ω.',
          markingScheme: [
            '[1.5 Marks] Correct arrangement, diagram, and step-by-step arithmetic for 4 Ω.',
            '[1.5 Marks] Correct arrangement, diagram, and step-by-step arithmetic for 1 Ω.',
          ],
        },
        {
          id: 'q-demo-17',
          sectionId: 'sec-mid-c',
          questionNumber: 17,
          type: 'numerical_problem',
          questionText: 'A 2 kW commercial electric oven operates 3 hours daily, and four 60 W light bulbs operate 5 hours daily. Calculate: (a) Total electrical energy consumed in kilowatt-hours (kWh) during a 30-day month, (b) The total electricity bill if the tariff rate is $0.15 per kWh unit.',
          marks: 3,
          difficulty: 'medium',
          cognitiveLevel: 'applying',
          chapterOrTopic: 'Electricity and Circuits',
          correctAnswer: '(a) Daily oven energy = 2 kW × 3 h = 6 kWh.\nDaily bulb energy = 4 × (60/1000 kW) × 5 h = 1.2 kWh.\nTotal daily consumption = 6 + 1.2 = 7.2 kWh.\nMonthly energy (30 days) = 7.2 × 30 = 216 kWh.\n(b) Total bill = 216 units × $0.15 = $32.40.',
          detailedExplanation: 'Commercial unit is 1 kWh = 1 unit. Convert watts to kilowatts before multiplying by operational hours.',
          markingScheme: [
            '[1 Mark] Calculation of daily consumption for oven (6 kWh) and bulbs (1.2 kWh).',
            '[1 Mark] Monthly energy consumption calculation (216 kWh).',
            '[1 Mark] Financial tariff calculation ($32.40).',
          ],
        },
        {
          id: 'q-demo-18',
          sectionId: 'sec-mid-c',
          questionNumber: 18,
          type: 'short_answer',
          questionText: 'Explain the role of the following in the human digestive system:\n(a) Gastric Hydrochloric acid (HCl) in the stomach,\n(b) Bile juice secreted by the liver,\n(c) Villi in the inner lining of the small intestine.',
          marks: 3,
          difficulty: 'medium',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Life Processes',
          correctAnswer: '(a) Gastric HCl creates an acidic pH (~1.5 to 2.5) necessary to activate inactive pepsinogen into pepsin, and kills ingested pathogens/bacteria.\n(b) Bile juice neutralizes acidic chyme from the stomach to provide an alkaline medium for pancreatic enzymes, and emulsifies large lipid globules into small droplets.\n(c) Villi provide an immense surface area for nutrient absorption, equipped with extensive capillary networks and lacteals for fat uptake.',
          detailedExplanation: 'Digestive physiology requires understanding how biochemical conditions (pH, surface area, enzyme activation) facilitate macromolecule breakdown.',
          markingScheme: [
            '[1 Mark] Acidic medium for pepsin activation and killing microbes.',
            '[1 Mark] Alkalinizing chyme and emulsification of fats.',
            '[1 Mark] Maximizing surface area with dense capillaries/lacteals for absorption.',
          ],
        },
        {
          id: 'q-demo-19',
          sectionId: 'sec-mid-c',
          questionNumber: 19,
          type: 'short_answer',
          questionText: 'Identify the compound of calcium that is used as a disinfectant for water purification. Write its chemical formula, industrial preparation equation, and explain what happens when it is exposed to open air.',
          marks: 3,
          difficulty: 'medium',
          cognitiveLevel: 'understanding',
          chapterOrTopic: 'Acids, Bases and Salts',
          correctAnswer: 'Compound: Bleaching powder.\nFormula: CaOCl₂ (Calcium oxychloride).\nPreparation: Produced by passing dry chlorine gas over dry slaked lime: Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O.\nWhen exposed to open air: It reacts slowly with atmospheric carbon dioxide, liberating chlorine gas: CaOCl₂ + CO₂ → CaCO₃ + Cl₂ ↑.',
          detailedExplanation: 'Bleaching powder owes its disinfecting action to nascent chlorine liberation.',
          markingScheme: [
            '[1 Mark] Name and chemical formula CaOCl₂.',
            '[1 Mark] Balanced equation for synthesis using dry slaked lime and chlorine.',
            '[1 Mark] Reaction with atmospheric CO₂ releasing chlorine gas.',
          ],
        },
      ],
    },
    {
      blueprint: PRESET_PATTERNS[2].sections[3], // Section D: 2 HOTS / Case Study (4M each = 8M)
      questions: [
        {
          id: 'q-demo-20',
          sectionId: 'sec-mid-d',
          questionNumber: 20,
          type: 'case_study',
          questionText: `Case Study: An electric iron consumes energy at a rate of 840 W when heating is at the maximum setting and 360 W when heating is at the minimum setting. The mains voltage supply is 220 V.

(a) Calculate the electric current and electrical resistance in each of the two heating states.
(b) Why are the heating elements of electric toasters and irons made of an alloy such as nichrome rather than pure copper or silver? State two specific physical justifications.`,
          marks: 4,
          difficulty: 'hard',
          cognitiveLevel: 'analyzing',
          chapterOrTopic: 'Electricity and Circuits',
          correctAnswer: `(a) For Maximum Heating (P = 840 W, V = 220 V):
Current I_max = 840 / 220 = 3.82 A.
Resistance R_max = V / I = 220 / 3.82 = 57.6 Ω.
For Minimum Heating (P = 360 W, V = 220 V):
Current I_min = 360 / 220 = 1.64 A.
Resistance R_min = 220 / 1.64 = 134.1 Ω.

(b) Alloys like nichrome are chosen because:
1. They possess significantly higher electrical resistivity than pure metals, generating high Joule heating (H ∝ R).
2. They do not easily oxidize (burn) at high operating temperatures (up to 1000°C) and have high mechanical strength.`,
          detailedExplanation: 'Integrates quantitative current and resistance calculations with material science reasoning regarding resistivity and thermal oxidation.',
          markingScheme: [
            '[1 Mark] Current and resistance calculation for maximum state (3.82 A, 57.6 Ω).',
            '[1 Mark] Current and resistance calculation for minimum state (1.64 A, 134.1 Ω).',
            '[1 Mark] Higher resistivity justification generating thermal energy.',
            '[1 Mark] Resistance to high-temperature oxidation/combustion.',
          ],
        },
        {
          id: 'q-demo-21',
          sectionId: 'sec-mid-d',
          questionNumber: 21,
          type: 'case_study',
          questionText: `High Order Thinking Skills (HOTS):
A student adds a pinch of baking soda (sodium hydrogen carbonate) into test tube A containing dilute ethanoic acid, and into test tube B containing sodium hydroxide solution.

(a) In which test tube will vigorous effervescence occur? Name the gas liberated and state how it can be confirmed chemically in the laboratory.
(b) Write the balanced chemical equation for the reaction occurring in that test tube.
(c) State two practical household or medicinal applications of sodium hydrogen carbonate based on its chemical properties.`,
          marks: 4,
          difficulty: 'hard',
          cognitiveLevel: 'evaluating',
          chapterOrTopic: 'Acids, Bases and Salts',
          correctAnswer: `(a) Vigorous effervescence occurs in Test Tube A. The gas liberated is Carbon Dioxide (CO₂). Confirmation: Passing the gas through freshly prepared lime water turns it milky due to the formation of insoluble calcium carbonate: Ca(OH)₂ + CO₂ → CaCO₃ ↓ + H₂O.
(b) Equation: CH₃COOH (aq) + NaHCO₃ (s) → CH₃COONa (aq) + H₂O (l) + CO₂ (g) ↑.
(c) 1. Used as an antacid to neutralize excess stomach acidity due to its mild alkaline nature.
2. Used in baking powder, where it produces CO₂ gas to make cakes and bread soft and spongy.`,
          detailedExplanation: 'Baking soda reacts with acids to produce salt, water, and CO2, but does not react with bases like NaOH under standard conditions.',
          markingScheme: [
            '[1 Mark] Identifying Test Tube A, CO₂ gas, and lime water turning milky.',
            '[1.5 Marks] Balanced chemical equation with sodium acetate, water, and CO₂.',
            '[1.5 Marks] Two valid applications (antacid ingredient and baking leavening agent).',
          ],
        },
      ],
    },
  ],
};

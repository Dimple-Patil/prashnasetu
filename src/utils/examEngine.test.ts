import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePaperPattern,
  calculateTotalMarks,
  calculateQuestionStats,
  scoreQuiz,
  formatDuration,
  sortQuestionsByCognitiveLevel,
  generateDeterministicExam,
  formatChapterOrTopic,
  getSectionPassageInfo,
} from './examEngine';
import { PaperPattern, Question, SectionBlueprint } from '../types/exam';

test('calculateTotalMarks handles standard and optional choice sections', () => {
  const sections: SectionBlueprint[] = [
    {
      id: 's1',
      title: 'Section A',
      instruction: 'MCQs',
      questionType: 'mcq',
      marksPerQuestion: 1,
      numberOfQuestions: 10,
      totalSectionMarks: 10,
    },
    {
      id: 's2',
      title: 'Section B',
      instruction: 'Answer any 4 out of 5',
      questionType: 'short_answer',
      marksPerQuestion: 2,
      numberOfQuestions: 5,
      optionalChoiceCount: 4,
      totalSectionMarks: 8,
    },
  ];

  const total = calculateTotalMarks(sections);
  assert.equal(total, 18); // 10*1 + 4*2 = 18
});

test('validatePaperPattern catches mismatches and validates correct configurations', () => {
  const invalidPattern: PaperPattern = {
    id: 'p1',
    name: 'Invalid Pattern',
    examType: 'unit_test',
    totalMarks: 25, // Intentionally wrong (should be 20)
    durationMinutes: 45,
    generalInstructions: ['Read carefully'],
    sections: [
      {
        id: 's1',
        title: 'Section A',
        instruction: 'All compulsory',
        questionType: 'mcq',
        marksPerQuestion: 2,
        numberOfQuestions: 10,
        totalSectionMarks: 20,
      },
    ],
  };

  const validation = validatePaperPattern(invalidPattern);
  assert.equal(validation.isValid, false);
  assert.ok(validation.errors.some((e) => e.includes('does not match the sum of sections')));

  const validPattern: PaperPattern = {
    ...invalidPattern,
    totalMarks: 20,
  };
  const validCheck = validatePaperPattern(validPattern);
  assert.equal(validCheck.isValid, true);
  assert.equal(validCheck.errors.length, 0);
  assert.equal(validCheck.calculatedTotalMarks, 20);
});

test('calculateQuestionStats aggregates difficulty and cognitive levels correctly', () => {
  const questions: Question[] = [
    {
      id: 'q1',
      sectionId: 's1',
      questionNumber: 1,
      type: 'mcq',
      questionText: 'What is photosynthesis?',
      marks: 1,
      difficulty: 'easy',
      cognitiveLevel: 'remembering',
      chapterOrTopic: 'Life Processes',
      correctAnswer: 'Process of making food',
      detailedExplanation: 'Light reaction + dark reaction',
      markingScheme: ['[1M] Definition'],
    },
    {
      id: 'q2',
      sectionId: 's1',
      questionNumber: 2,
      type: 'short_answer',
      questionText: 'Explain Ohm law.',
      marks: 2,
      difficulty: 'medium',
      cognitiveLevel: 'understanding',
      chapterOrTopic: 'Electricity',
      correctAnswer: 'V = IR at constant temp',
      detailedExplanation: 'Current is proportional to voltage',
      markingScheme: ['[1M] Formula', '[1M] Condition'],
    },
    {
      id: 'q3',
      sectionId: 's1',
      questionNumber: 3,
      type: 'numerical_problem',
      questionText: 'Calculate resistance in parallel.',
      marks: 3,
      difficulty: 'hard',
      cognitiveLevel: 'applying',
      chapterOrTopic: 'Electricity',
      correctAnswer: 'R_eq = 2.4 ohms',
      detailedExplanation: '1/R = 1/R1 + 1/R2',
      markingScheme: ['[1M] Formula', '[2M] Computation'],
    },
  ];

  const stats = calculateQuestionStats(questions);
  assert.equal(stats.totalQuestions, 3);
  assert.equal(stats.totalMarks, 6);
  assert.equal(stats.difficultyCounts.easy, 1);
  assert.equal(stats.difficultyCounts.medium, 1);
  assert.equal(stats.difficultyCounts.hard, 1);
  assert.equal(stats.difficultyPercentages.easy, 33);
  assert.equal(stats.cognitiveCounts.remembering, 1);
  assert.equal(stats.cognitiveCounts.understanding, 1);
  assert.equal(stats.cognitiveCounts.applying, 1);
});

test('scoreQuiz accurately evaluates user submissions', () => {
  const questions: Question[] = [
    {
      id: 'q1',
      sectionId: 's1',
      questionNumber: 1,
      type: 'mcq',
      questionText: 'Capital of France?',
      marks: 2,
      difficulty: 'easy',
      cognitiveLevel: 'remembering',
      chapterOrTopic: 'Geography',
      options: ['Paris', 'London', 'Berlin', 'Rome'],
      correctAnswer: 'Paris',
      detailedExplanation: 'Paris is the capital.',
      markingScheme: ['[2M] Correct selection'],
    },
    {
      id: 'q2',
      sectionId: 's1',
      questionNumber: 2,
      type: 'mcq',
      questionText: 'Is water H2O?',
      marks: 3,
      difficulty: 'easy',
      cognitiveLevel: 'remembering',
      chapterOrTopic: 'Chemistry',
      options: ['True', 'False'],
      correctAnswer: 'True',
      detailedExplanation: 'Water molecule has 2 Hydrogen and 1 Oxygen.',
      markingScheme: ['[3M] Correct'],
    },
  ];

  const submission = {
    q1: 'Paris',
    q2: 'False',
  };

  const result = scoreQuiz(questions, submission);
  assert.equal(result.score, 2);
  assert.equal(result.maxScore, 5);
  assert.equal(result.percentage, 40);
  assert.equal(result.correctCount, 1);
  assert.equal(result.results[0].isCorrect, true);
  assert.equal(result.results[1].isCorrect, false);
});

test('formatDuration formats minutes into clean teacher exam headers', () => {
  assert.equal(formatDuration(45), '45 Minutes');
  assert.equal(formatDuration(60), '1 Hour');
  assert.equal(formatDuration(180), '3 Hours');
  assert.equal(formatDuration(90), '1 hr 30 mins');
});

test('sortQuestionsByCognitiveLevel orders questions strictly from L1 to L6 and renumbers', () => {
  const unorderedQuestions: Question[] = [
    {
      id: 'q-create',
      sectionId: 'sec1',
      questionNumber: 1,
      type: 'long_answer',
      questionText: 'Write an essay on water conservation.',
      marks: 5,
      difficulty: 'hard',
      cognitiveLevel: 'creating', // L6
      chapterOrTopic: 'EVS',
      correctAnswer: 'Essay',
      detailedExplanation: 'Evaluation of synthesis',
      markingScheme: ['[5M] Content'],
    },
    {
      id: 'q-remember',
      sectionId: 'sec1',
      questionNumber: 2,
      type: 'mcq',
      questionText: 'What is the chemical formula of ozone?',
      marks: 1,
      difficulty: 'easy',
      cognitiveLevel: 'remembering', // L1
      chapterOrTopic: 'Chemistry',
      correctAnswer: 'O3',
      detailedExplanation: 'Ozone is triatomic oxygen.',
      markingScheme: ['[1M] Correct'],
    },
    {
      id: 'q-apply',
      sectionId: 'sec1',
      questionNumber: 3,
      type: 'numerical_problem',
      questionText: 'Calculate force given mass 10kg and acc 2m/s2.',
      marks: 3,
      difficulty: 'medium',
      cognitiveLevel: 'applying', // L3
      chapterOrTopic: 'Physics',
      correctAnswer: '20 N',
      detailedExplanation: 'F = ma',
      markingScheme: ['[3M] Correct'],
    },
  ];

  const sorted = sortQuestionsByCognitiveLevel(unorderedQuestions, true);

  assert.equal(sorted.length, 3);
  assert.equal(sorted[0].cognitiveLevel, 'remembering'); // L1 first
  assert.equal(sorted[0].questionNumber, 1);
  assert.equal(sorted[1].cognitiveLevel, 'applying'); // L3 second
  assert.equal(sorted[1].questionNumber, 2);
  assert.equal(sorted[2].cognitiveLevel, 'creating'); // L6 last
  assert.equal(sorted[2].questionNumber, 3);
});

test('generateDeterministicExam produces authentic Marathi exam paper in Devanagari with level sequencing', () => {
  const marathiPattern: PaperPattern = {
    id: 'pat-mar-test',
    name: 'मराठी चाचणी',
    examType: 'unit_test',
    totalMarks: 5,
    durationMinutes: 30,
    generalInstructions: ['सर्व कृती सोडवा.'],
    sections: [
      {
        id: 'sec-1',
        title: 'विभाग १: भाषाभ्यास',
        instruction: 'कृती सोडवा',
        questionType: 'mcq',
        marksPerQuestion: 1,
        numberOfQuestions: 5,
        totalSectionMarks: 5,
      },
    ],
  };

  const exam = generateDeterministicExam({
    schoolName: 'आदर्श विद्यालय',
    title: 'मराठी चाचणी',
    subject: 'मराठी (Marathi Kumarbharati)',
    grade: 'इयत्ता १० वी',
    pattern: marathiPattern,
    difficultyRatio: { easy: 40, medium: 40, hard: 20 },
    syllabusTopics: ['शाल', 'संतवाणी'],
  });

  assert.equal(exam.isLevelSequenced, true);
  assert.equal(exam.sections[0].questions.length, 5);
  // Verify questions contain Devanagari text
  const firstQ = exam.sections[0].questions[0];
  assert.ok(/[\u0900-\u097F]/.test(firstQ.questionText), 'Marathi question text must contain Devanagari characters');
  assert.ok(firstQ.markingScheme[0].includes('गुण'), 'Marathi marking scheme should use गुण');
});

test('formatChapterOrTopic cleans out textbook references and returns clean chapter or topic', () => {
  assert.equal(
    formatChapterOrTopic('Class_10_Science_Textbook.pdf'),
    'Topic: Core Concepts'
  );
  assert.equal(
    formatChapterOrTopic('Lesson 1: Chemical Reactions and Equations.pdf'),
    'Chapter: Chemical Reactions and Equations'
  );
  assert.equal(
    formatChapterOrTopic('धडा २: बोलतो मराठी [Uploaded Balbharati Textbook]'),
    'प्रकरण: बोलतो मराठी'
  );
  assert.equal(
    formatChapterOrTopic('पाठ ३: बड़े भाई साहब'),
    'अध्याय: बड़े भाई साहब'
  );
  assert.equal(
    formatChapterOrTopic('Acids, Bases and Salts'),
    'Chapter: Acids, Bases and Salts'
  );
});

test('Language Section A includes reading passage and questions based directly on the passage', () => {
  const marathiPattern: PaperPattern = {
    id: 'pat-mar-lang',
    name: 'मराठी प्रथम भाषा',
    examType: 'midterm_exam',
    totalMarks: 20,
    durationMinutes: 60,
    generalInstructions: ['सर्व कृती सोडवणे आवश्यक आहे.'],
    sections: [
      {
        id: 'sec-a',
        title: 'विभाग १: गद्य (पठित उतारा व आकलन कृती)',
        instruction: 'खालील उतारा वाचून कृती सोडवा',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 4,
        totalSectionMarks: 8,
      },
      {
        id: 'sec-b',
        title: 'विभाग २: व्याकरण घटक',
        instruction: 'व्याकरण कृती',
        questionType: 'mcq',
        marksPerQuestion: 2,
        numberOfQuestions: 3,
        totalSectionMarks: 6,
      },
    ],
  };

  const exam = generateDeterministicExam({
    schoolName: 'ज्ञान प्रबोधिनी',
    title: 'मराठी सत्र परीक्षा',
    subject: 'मराठी (Marathi Kumarbharati)',
    grade: 'इयत्ता १० वी',
    pattern: marathiPattern,
    difficultyRatio: { easy: 30, medium: 50, hard: 20 },
    syllabusTopics: ['बोलतो मराठी', 'आजी : कुटुंबाचं आगळ'],
  });

  const secA = exam.sections[0];
  assert.ok(secA.readingPassage, 'Section A must contain readingPassage');
  assert.ok(secA.passageTitle, 'Section A must have passageTitle');
  assert.ok(secA.readingPassage.includes('मराठी'), 'Passage should be authentic Marathi text');

  // Verify questions in Section A reference the passage
  const hasPassageReference = secA.questions.some(
    (q) => q.questionText.includes('उताऱ्या') || q.questionText.includes('उतारा')
  );
  assert.ok(hasPassageReference, 'Section A questions must be based on the passage');

  // Verify no textbook names are mentioned in questions
  exam.sections.forEach((sec) => {
    sec.questions.forEach((q) => {
      assert.ok(!/textbook|पाठ्यपुस्तक|Class_10/i.test(q.chapterOrTopic), 'chapterOrTopic must not contain textbook references');
    });
  });
});

test('getSectionPassageInfo provides paragraph and subtitle for questions appearing below it', () => {
  const marathiInfo = getSectionPassageInfo('मराठी (Marathi Kumarbharati)', {}, 0);
  assert.ok(marathiInfo);
  assert.ok(marathiInfo.passage.length > 50);
  assert.ok(marathiInfo.title.includes('पठित गद्य परिच्छेद'));
  assert.ok(marathiInfo.subtitle.includes('खालील प्रश्न'));

  const hindiInfo = getSectionPassageInfo('हिंदी (Hindi Lokbharati)', {}, 0);
  assert.ok(hindiInfo);
  assert.ok(hindiInfo.passage.length > 50);
  assert.ok(hindiInfo.subtitle.includes('उपर्युक्त गद्यांश'));

  const scienceInfo = getSectionPassageInfo('General Science', {}, 0);
  assert.equal(scienceInfo, null, 'Non-language subjects should not have passage by default');
});




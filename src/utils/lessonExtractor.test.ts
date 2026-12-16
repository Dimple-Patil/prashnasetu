import test from 'node:test';
import assert from 'node:assert';
import {
  extractLessonsFromTextOrSubject,
  parseLessonsFromRawText,
} from './lessonExtractor.js';
import { generateDeterministicExam } from './examEngine.js';
import { PRESET_PATTERNS } from '../data/presets.js';

test('extractLessonsFromTextOrSubject returns authentic board lessons for Science, Marathi, Hindi, and Math', () => {
  // Test Science
  const scienceLessons = extractLessonsFromTextOrSubject({
    subject: 'Science',
    grade: 'Grade 10',
  });
  assert.ok(scienceLessons.length >= 5, 'Should return at least 5 science lessons');
  assert.strictEqual(scienceLessons[0].lessonNumber, 1);
  assert.ok(scienceLessons[0].title.includes('Chemical Reactions'));
  assert.ok(scienceLessons[0].topics.length > 0);
  assert.strictEqual(scienceLessons[0].selected, true);

  // Test Marathi (native Devanagari)
  const marathiLessons = extractLessonsFromTextOrSubject({
    subject: 'मराठी (Marathi Kumarbharati)',
    grade: 'इयत्ता १० वी',
  });
  assert.ok(marathiLessons.length >= 6, 'Should return at least 6 marathi lessons');
  assert.ok(marathiLessons[0].title.includes('जय जय हे भारत देशा'));
  assert.ok(marathiLessons[1].title.includes('बोलतो मराठी'));
  assert.ok(marathiLessons[0].keyConcepts && marathiLessons[0].keyConcepts.length > 0);

  // Test Hindi (native Devanagari)
  const hindiLessons = extractLessonsFromTextOrSubject({
    subject: 'हिंदी (Hindi Sparsh)',
    grade: 'कक्षा १०',
  });
  assert.ok(hindiLessons.length >= 5, 'Should return at least 5 hindi lessons');
  assert.ok(hindiLessons[0].title.includes('साखी'));
  assert.ok(hindiLessons[1].title.includes('बड़े भाई साहब'));

  // Test Mathematics
  const mathLessons = extractLessonsFromTextOrSubject({
    subject: 'Mathematics',
    grade: 'Grade 10',
  });
  assert.ok(mathLessons.length >= 5, 'Should return at least 5 math lessons');
  assert.ok(mathLessons[0].title.includes('Real Numbers'));
});

test('parseLessonsFromRawText extracts structured lessons and subtopics from textbook outline', () => {
  const sampleTextbook = `Unit 1: Quantum Physics and Wave Mechanics
- Wave-particle duality and de Broglie wavelength
- Heisenberg uncertainty principle
- Photoelectric effect and Compton scattering

Unit 2: Atomic Structure & Nuclear Energy
- Bohr model of hydrogen atom
- Nuclear fission, fusion, and chain reactions
- Radioactive decay and half-life calculations`;

  const parsed = parseLessonsFromRawText(sampleTextbook, 'Physics');
  assert.strictEqual(parsed.length, 2, 'Should extract exactly 2 lessons');
  assert.strictEqual(parsed[0].lessonNumber, 1);
  assert.ok(parsed[0].title.includes('Quantum Physics'));
  assert.strictEqual(parsed[0].topics.length, 3);
  assert.ok(parsed[0].topics[0].includes('Wave-particle duality'));

  assert.strictEqual(parsed[1].lessonNumber, 2);
  assert.ok(parsed[1].title.includes('Atomic Structure'));
  assert.strictEqual(parsed[1].topics.length, 3);
});

test('generateDeterministicExam attaches extracted lessons and grounds questions in them', () => {
  const sampleLessons = [
    {
      id: 'l-1',
      lessonNumber: 1,
      title: 'Chemical Reactions and Equations',
      unitName: 'Unit 1: Chemical Substances',
      summary: 'Chemical equations and reaction types.',
      topics: ['Types of reactions', 'Balancing equations', 'Corrosion'],
      keyConcepts: ['Redox', 'Decomposition'],
      estimatedMarks: 8,
      selected: true,
    },
    {
      id: 'l-2',
      lessonNumber: 2,
      title: 'Acids, Bases and Salts',
      unitName: 'Unit 1: Chemical Substances',
      summary: 'Acids, bases, pH scale and salts.',
      topics: ['pH scale', 'Bleaching powder preparation', 'Neutralization'],
      keyConcepts: ['Indicators', 'pH values'],
      estimatedMarks: 8,
      selected: true,
    },
  ];

  const exam = generateDeterministicExam({
    schoolName: 'Adarsh High School',
    title: 'Midterm Assessment',
    subject: 'Science',
    grade: 'Grade 10',
    pattern: PRESET_PATTERNS[0],
    difficultyRatio: { easy: 40, medium: 40, hard: 20 },
    syllabusTopics: ['General Science'],
    lessons: sampleLessons,
  });

  assert.ok(exam, 'Exam should be generated');
  assert.ok(exam.extractedLessons, 'Exam should have extractedLessons attached');
  assert.strictEqual(exam.extractedLessons.length, 2);
  assert.strictEqual(exam.extractedLessons[0].title, 'Chemical Reactions and Equations');

  // Verify questions have attached answer keys and rubrics
  const allQ = exam.sections.flatMap((s) => s.questions);
  for (const q of allQ) {
    assert.ok(q.correctAnswer, `Question ${q.questionNumber} must have correctAnswer`);
    assert.ok(q.detailedExplanation, `Question ${q.questionNumber} must have detailedExplanation`);
    assert.ok(Array.isArray(q.markingScheme) && q.markingScheme.length > 0, `Question ${q.questionNumber} must have markingScheme`);
  }
});

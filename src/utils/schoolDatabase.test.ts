import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isDummyUser,
  CLEAN_EMPTY_INSTITUTION,
  normalizeSubjectKey,
  findOfficialPatternInList,
  saveSubjectPattern,
  getSubjectPatterns,
  getSubjectPatternForSubject,
  deleteSubjectPattern,
  clearAllDatabaseData,
} from './schoolDatabase';
import { generateDeterministicExam } from './examEngine';
import { PaperPattern, SubjectPaperPattern } from '../types/exam';

function withMockStorage(fn: () => void) {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };

  const prevWindow = (globalThis as any).window;
  const prevStorage = (globalThis as any).localStorage;
  (globalThis as any).window = {};
  (globalThis as any).localStorage = mockLocalStorage;
  try {
    fn();
  } finally {
    (globalThis as any).window = prevWindow;
    (globalThis as any).localStorage = prevStorage;
  }
}

const SAMPLE_CUSTOM_MATH_PATTERN: PaperPattern = {
  id: 'pat-math-custom-30',
  name: 'Unit Assessment - Mathematics (30 Marks)',
  examType: 'unit_test',
  totalMarks: 30,
  durationMinutes: 60,
  generalInstructions: [
    'All questions are compulsory.',
    'Show clear mathematical working steps.',
  ],
  sections: [
    {
      id: 'sec-m-1',
      title: 'Section A: Objective MCQs',
      instruction: 'Choose the correct option.',
      questionType: 'mcq',
      marksPerQuestion: 1,
      numberOfQuestions: 5,
      totalSectionMarks: 5,
    },
    {
      id: 'sec-m-2',
      title: 'Section B: True or False',
      instruction: 'State whether each statement is True or False.',
      questionType: 'true_false',
      marksPerQuestion: 1,
      numberOfQuestions: 3,
      totalSectionMarks: 3,
    },
    {
      id: 'sec-m-3',
      title: 'Section C: Fill in the Blanks',
      instruction: 'Complete each mathematical statement.',
      questionType: 'fill_blank',
      marksPerQuestion: 1,
      numberOfQuestions: 2,
      totalSectionMarks: 2,
    },
    {
      id: 'sec-m-4',
      title: 'Section D: Numerical Problems',
      instruction: 'Solve any 4 out of 5 problems.',
      questionType: 'numerical_problem',
      marksPerQuestion: 5,
      numberOfQuestions: 5,
      optionalChoiceCount: 4,
      totalSectionMarks: 20,
    },
  ],
};

test('isDummyUser correctly identifies and flags legacy demo accounts', () => {
  assert.equal(isDummyUser({ email: 'principal@adarshvidyalaya.edu.in' }), true);
  assert.equal(isDummyUser({ email: 'vp.academics@adarshvidyalaya.edu.in' }), true);
  assert.equal(isDummyUser({ id: 'user-principal-01' }), true);
  assert.equal(isDummyUser({ id: 'user-vp-01' }), true);
  assert.equal(isDummyUser({ id: 'user-teacher-math' }), true);

  // Real user accounts created by the user should NOT be flagged as dummy
  assert.equal(isDummyUser({ id: 'principal-17192929', email: 'principal@myschool.edu.in' }), false);
  assert.equal(isDummyUser({ id: 'faculty-9912', email: 'meena.joshi@myschool.edu.in' }), false);
  assert.equal(isDummyUser({ id: 'faculty-4421', email: 'sunita@puneschool.org' }), false);
});

test('Clean empty institution schema has valid base structure', () => {
  assert.equal(CLEAN_EMPTY_INSTITUTION.schoolName, '');
  assert.equal(CLEAN_EMPTY_INSTITUTION.principalEmail, '');
  assert.equal(CLEAN_EMPTY_INSTITUTION.board, 'Maharashtra State SSC');
});

test('normalizeSubjectKey canonically maps subject titles, Devanagari names, and departments', () => {
  assert.equal(normalizeSubjectKey('Marathi'), 'marathi');
  assert.equal(normalizeSubjectKey('मराठी (Marathi Kumarbharati)'), 'marathi');
  assert.equal(normalizeSubjectKey('Hindi'), 'hindi');
  assert.equal(normalizeSubjectKey('हिंदी लोकभारती / स्पर्श'), 'hindi');
  assert.equal(normalizeSubjectKey('Mathematics'), 'mathematics');
  assert.equal(normalizeSubjectKey('Algebra & Geometry'), 'mathematics');
  assert.equal(normalizeSubjectKey('Science & Technology'), 'science');
  assert.equal(normalizeSubjectKey('Physics'), 'science');
  assert.equal(normalizeSubjectKey('Social Science'), 'social_science');
  assert.equal(normalizeSubjectKey('History & Civics'), 'social_science');
  assert.equal(normalizeSubjectKey('Computer Science / ICT'), 'computer_science');
  assert.equal(normalizeSubjectKey('Sanskrit'), 'sanskrit');
  assert.equal(normalizeSubjectKey('English Literature'), 'english');
});

test('Principal and Vice Principal can save, query, update, and delete official subject patterns; Teacher/HOD cannot', () => {
  withMockStorage(() => {
    clearAllDatabaseData();

    // Teacher and HOD must be rejected
    assert.throws(() => {
      saveSubjectPattern({
        subjectName: 'Mathematics',
        grade: 'Grade 10',
        pattern: SAMPLE_CUSTOM_MATH_PATTERN,
        actor: { role: 'teacher', name: 'Mr. Kulkarni' },
      });
    }, /Principal or Vice Principal/);

    assert.throws(() => {
      saveSubjectPattern({
        subjectName: 'Mathematics',
        grade: 'Grade 10',
        pattern: SAMPLE_CUSTOM_MATH_PATTERN,
        actor: { role: 'hod', name: 'Mrs. Deshmukh' },
      });
    }, /Principal or Vice Principal/);

    // Principal creates official Mathematics pattern
    const savedByPrincipal = saveSubjectPattern({
      subjectName: 'Mathematics (Algebra & Geometry)',
      grade: 'Grade 10',
      pattern: SAMPLE_CUSTOM_MATH_PATTERN,
      notes: 'Follow new board marking scheme strictly.',
      actor: { role: 'principal', name: 'Dr. R. Sharma' },
    });

    assert.equal(savedByPrincipal.subjectKey, 'mathematics');
    assert.equal(savedByPrincipal.createdByRole, 'principal');
    assert.equal(getSubjectPatterns().length, 1);

    // Subject-assigned Math teacher's department ("Mathematics") matches the Principal's official pattern
    const teacherMatched = getSubjectPatternForSubject('Mathematics');
    assert.ok(teacherMatched);
    assert.equal(teacherMatched.id, savedByPrincipal.id);
    assert.equal(teacherMatched.pattern.totalMarks, 30);

    // Vice Principal updates the same subject pattern (upserts cleanly without duplicates)
    const updatedByVP = saveSubjectPattern({
      subjectName: 'Mathematics',
      grade: 'Grade 10',
      pattern: { ...SAMPLE_CUSTOM_MATH_PATTERN, name: 'VP Revised Math Format (30 Marks)' },
      actor: { role: 'vice_principal', name: 'Prof. S. Patil' },
    });

    assert.equal(updatedByVP.id, savedByPrincipal.id);
    assert.equal(updatedByVP.createdByRole, 'vice_principal');
    assert.equal(getSubjectPatterns().length, 1);
    assert.equal(getSubjectPatternForSubject('गणित (Math)')?.pattern.name, 'VP Revised Math Format (30 Marks)');

    // Teacher cannot delete
    assert.throws(() => {
      deleteSubjectPattern(updatedByVP.id, { role: 'teacher', name: 'Mr. Kulkarni' });
    }, /Principal or Vice Principal/);

    // Vice Principal can delete
    const remaining = deleteSubjectPattern(updatedByVP.id, {
      role: 'vice_principal',
      name: 'Prof. S. Patil',
    });
    assert.equal(remaining.length, 0);
    assert.equal(getSubjectPatternForSubject('Mathematics'), null);
  });
});

test('findOfficialPatternInList matches across list entries and exam generation honors custom official pattern', () => {
  const list: SubjectPaperPattern[] = [
    {
      id: 'subpat-math-1',
      subjectKey: 'mathematics',
      subjectName: 'Mathematics (Algebra & Geometry)',
      grade: 'Grade 10',
      pattern: SAMPLE_CUSTOM_MATH_PATTERN,
      createdByRole: 'principal',
      createdByName: 'Dr. R. Sharma',
      updatedAt: new Date().toISOString(),
    },
  ];

  const found = findOfficialPatternInList('Mathematics', list);
  assert.ok(found);
  assert.equal(found.pattern.sections.length, 4);

  const generatedExam = generateDeterministicExam({
    schoolName: 'Vidya Mandir High School',
    title: 'Unit Assessment 1',
    subject: 'Mathematics',
    grade: 'Grade 10',
    pattern: found.pattern,
    difficultyRatio: { easy: 30, medium: 50, hard: 20 },
    syllabusTopics: ['Quadratic Equations', 'Arithmetic Progressions', 'Trigonometry'],
  });

  assert.equal(generatedExam.totalMarks, 30);
  assert.equal(generatedExam.sections.length, 4);
  assert.equal(generatedExam.sections[0].questions.length, 5);
  assert.equal(generatedExam.sections[1].questions.length, 3);
  assert.equal(generatedExam.sections[1].questions[0].type, 'true_false');
  assert.equal(generatedExam.sections[2].questions.length, 2);
  assert.equal(generatedExam.sections[2].questions[0].type, 'fill_blank');
  assert.equal(generatedExam.sections[3].questions.length, 5);
  assert.equal(generatedExam.sections[3].blueprint.optionalChoiceCount, 4);
});


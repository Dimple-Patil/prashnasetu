import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeParsedPatternPayload,
  parsePaperPatternFromText,
} from './patternParser';

test('parsePaperPatternFromText parses uploaded text paper pattern with sections, optional choices, duration, and instructions', () => {
  const sampleText = `
Term 1 Examination Paper Pattern - Mathematics
Grade: Grade 10
Time: 2 Hours
Section A: Multiple Choice Questions - 10 x 1 = 10 Marks
Section B: Short Answer Questions (Attempt any 5 out of 6, 2 marks each)
Section C: Numerical Problems - 4 x 3 = 12 Marks
Section D: Long Answer - 2 x 4 = 8 Marks
General Instructions:
1. All questions are compulsory unless internal choice is indicated.
2. Show clear mathematical working steps.
`;

  const result = parsePaperPatternFromText(sampleText, 'Mathematics', 'Math_Term1_Pattern.txt');
  assert.ok(result);
  assert.equal(result.pattern.durationMinutes, 120);
  assert.equal(result.pattern.sections.length, 4);
  assert.equal(result.pattern.sections[0].questionType, 'mcq');
  assert.equal(result.pattern.sections[0].numberOfQuestions, 10);
  assert.equal(result.pattern.sections[0].marksPerQuestion, 1);
  assert.equal(result.pattern.sections[0].totalSectionMarks, 10);

  // Section B has optional choice: 5 out of 6 at 2 marks = 10 marks
  assert.equal(result.pattern.sections[1].numberOfQuestions, 6);
  assert.equal(result.pattern.sections[1].optionalChoiceCount, 5);
  assert.equal(result.pattern.sections[1].marksPerQuestion, 2);
  assert.equal(result.pattern.sections[1].totalSectionMarks, 10);

  assert.equal(result.pattern.sections[2].questionType, 'numerical_problem');
  assert.equal(result.pattern.sections[2].totalSectionMarks, 12);

  assert.equal(result.pattern.sections[3].questionType, 'long_answer');
  assert.equal(result.pattern.sections[3].totalSectionMarks, 8);

  assert.equal(result.pattern.totalMarks, 40);
  assert.equal(result.pattern.generalInstructions.length, 2);
});

test('parsePaperPatternFromText parses uploaded JSON paper pattern files accurately', () => {
  const jsonContent = JSON.stringify({
    patternName: 'Unit Test Science Blueprint',
    examType: 'unit_test',
    grade: 'Grade 9',
    durationMinutes: 60,
    generalInstructions: ['Draw neat labelled diagrams wherever necessary.'],
    sections: [
      {
        title: 'Section A: True or False',
        questionType: 'true_false',
        marksPerQuestion: 1,
        numberOfQuestions: 5,
      },
      {
        title: 'Section B: Fill in the Blanks',
        questionType: 'fill_blank',
        marksPerQuestion: 1,
        numberOfQuestions: 5,
      },
      {
        title: 'Section C: Short Answers',
        questionType: 'short_answer',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
      },
    ],
  });

  const result = parsePaperPatternFromText(jsonContent, 'Science', 'science_ut.json');
  assert.ok(result);
  assert.equal(result.pattern.name, 'Unit Test Science Blueprint');
  assert.equal(result.pattern.examType, 'unit_test');
  assert.equal(result.grade, 'Grade 9');
  assert.equal(result.pattern.totalMarks, 20);
  assert.equal(result.pattern.sections[0].questionType, 'true_false');
  assert.equal(result.pattern.sections[1].questionType, 'fill_blank');
});

test('normalizeParsedPatternPayload sanitizes AI output and computes exact marks', () => {
  const aiPayload = {
    patternName: 'SSC Marathi Board Format',
    examType: 'Semester Final',
    grade: 'Class 10',
    durationMinutes: 180,
    sections: [
      {
        title: 'विभाग १: गद्य विभाग (Prose Passage)',
        questionType: 'comprehension',
        marksPerQuestion: 2,
        numberOfQuestions: 5,
        optionalChoiceCount: 0,
      },
      {
        title: 'विभाग २: उपयोजित लेखन (Essay)',
        questionType: 'essay',
        marksPerQuestion: 5,
        numberOfQuestions: 3,
        optionalChoiceCount: 2,
      },
    ],
  };

  const normalized = normalizeParsedPatternPayload(aiPayload, 'Marathi', 'marathi_board.pdf');
  assert.ok(normalized);
  assert.equal(normalized.pattern.examType, 'semester_exam');
  assert.equal(normalized.pattern.sections[0].questionType, 'case_study');
  assert.equal(normalized.pattern.sections[0].totalSectionMarks, 10);
  assert.equal(normalized.pattern.sections[1].questionType, 'long_answer');
  assert.equal(normalized.pattern.sections[1].optionalChoiceCount, 2);
  assert.equal(normalized.pattern.sections[1].totalSectionMarks, 10);
  assert.equal(normalized.pattern.totalMarks, 20);
});

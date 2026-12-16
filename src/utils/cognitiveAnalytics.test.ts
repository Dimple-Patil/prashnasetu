import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateCognitiveDistribution } from './cognitiveAnalytics';
import { SAMPLE_MARATHI_EXAM_PAPER } from '../data/schoolCurriculumPresets';
import { SAMPLE_EXAM_PAPER } from '../data/presets';

test('aggregateCognitiveDistribution processes multiple exams and computes L1-L6 distributions', () => {
  const result = aggregateCognitiveDistribution([SAMPLE_MARATHI_EXAM_PAPER, SAMPLE_EXAM_PAPER]);

  assert.equal(result.totalExams, 2);
  assert.ok(result.totalQuestions > 0);
  assert.ok(result.totalMarks > 0);

  // Check that all 6 levels are present
  assert.equal(result.levelStats.length, 6);
  const codes = result.levelStats.map((s) => s.code);
  assert.deepEqual(codes, ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']);

  // Check sum of question counts matches totalQuestions
  const sumQuestions = result.levelStats.reduce((acc, s) => acc + s.questionCount, 0);
  assert.equal(sumQuestions, result.totalQuestions);

  // Check sum of marks matches totalMarks
  const sumMarks = result.levelStats.reduce((acc, s) => acc + s.totalMarks, 0);
  assert.equal(sumMarks, result.totalMarks);

  // Check tierStats
  assert.equal(result.tierStats.length, 3);
  assert.equal(result.tierStats[0].tierKey, 'foundational');
  assert.equal(result.tierStats[1].tierKey, 'application');
  assert.equal(result.tierStats[2].tierKey, 'hots');

  // Check pedagogicalRadar has 6 dimensions matching L1-L6
  assert.equal(result.pedagogicalRadar.length, 6);
  assert.ok(result.pedagogicalFocusSummary.primaryFocus.length > 0);
  assert.ok(result.pedagogicalFocusSummary.description.length > 0);

  // Check subject filter functionality
  const marathiResult = aggregateCognitiveDistribution(
    [SAMPLE_MARATHI_EXAM_PAPER, SAMPLE_EXAM_PAPER],
    'Marathi'
  );
  assert.equal(marathiResult.totalExams, 1);
  assert.ok(marathiResult.totalQuestions > 0);
});

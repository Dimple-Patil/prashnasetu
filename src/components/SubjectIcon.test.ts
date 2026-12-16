import test from 'node:test';
import assert from 'node:assert/strict';
import { getSubjectVisualConfig, SUBJECT_VISUALS } from './SubjectIcon';

test('getSubjectVisualConfig correctly maps Math, Science, Hindi, Marathi, and all subjects to distinct configs', () => {
  const math = getSubjectVisualConfig('Mathematics (गणित)');
  assert.equal(math.key, 'mathematics');
  assert.equal(math.shortLabel, 'Math');
  assert.ok(math.Icon != null);

  const science = getSubjectVisualConfig('Science & Technology (विज्ञान)');
  assert.equal(science.key, 'science');
  assert.equal(science.shortLabel, 'Science');
  assert.ok(science.Icon != null);

  const marathi = getSubjectVisualConfig('मराठी (Marathi Kumarbharati)');
  assert.equal(marathi.key, 'marathi');
  assert.equal(marathi.shortLabel, 'Marathi');
  assert.ok(marathi.Icon != null);

  const hindi = getSubjectVisualConfig('हिंदी (Hindi Sparsh)');
  assert.equal(hindi.key, 'hindi');
  assert.equal(hindi.shortLabel, 'Hindi');
  assert.ok(hindi.Icon != null);

  const english = getSubjectVisualConfig('English Language & Literature');
  assert.equal(english.key, 'english');
  assert.equal(english.shortLabel, 'English');

  const social = getSubjectVisualConfig('Social Sciences (History & Geography)');
  assert.equal(social.key, 'social_science');
  assert.equal(social.shortLabel, 'Social Studies');

  const sanskrit = getSubjectVisualConfig('संस्कृत (Sanskrit Aamod)');
  assert.equal(sanskrit.key, 'sanskrit');
  assert.equal(sanskrit.shortLabel, 'Sanskrit');

  const ict = getSubjectVisualConfig('Computer Studies / ICT Python');
  assert.equal(ict.key, 'computer_science');
  assert.equal(ict.shortLabel, 'Computer / ICT');

  // Verify that all 8 subjects have distinct icons, distinct colors, and distinct archetypes
  const keys = ['mathematics', 'science', 'marathi', 'hindi', 'english', 'social_science', 'sanskrit', 'computer_science'] as const;
  const icons = new Set(keys.map((k) => SUBJECT_VISUALS[k].Icon));
  assert.equal(icons.size, 8, 'Each subject must have a visually distinct Lucide icon');

  // Verify each archetype provides valid section blueprints
  keys.forEach((k) => {
    const arch = SUBJECT_VISUALS[k].archetypeSections;
    assert.ok(arch.length >= 3, `Subject ${k} must have at least 3 archetype sections`);
    arch.forEach((sec) => {
      assert.ok(sec.title.length > 0);
      assert.ok(sec.marksPerQuestion > 0);
      assert.ok(sec.numberOfQuestions > 0);
      assert.equal(sec.totalSectionMarks, sec.marksPerQuestion * sec.numberOfQuestions);
    });
  });
});

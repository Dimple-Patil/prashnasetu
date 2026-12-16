import test from 'node:test';
import assert from 'node:assert/strict';
import { exportExamPaperToPdf } from './pdfGenerator';
import { SAMPLE_EXAM_PAPER } from '../data/presets';

test('exportExamPaperToPdf generates valid student question paper PDF', () => {
  const doc = exportExamPaperToPdf(SAMPLE_EXAM_PAPER, { includeAnswers: false });
  assert.ok(doc, 'jsPDF instance should be created');
  const pageCount = doc.getNumberOfPages();
  assert.ok(pageCount >= 1, `Expected at least 1 page, got ${pageCount}`);
  
  // Output binary string or array buffer to verify content generation
  const pdfOutput = doc.output('datauristring');
  assert.ok(pdfOutput.startsWith('data:application/pdf'), 'Output should be valid data URI PDF');
  assert.ok(pdfOutput.length > 1000, 'PDF should contain substantial formatted content');
});

test('exportExamPaperToPdf generates teacher answer key PDF with rubrics', () => {
  const doc = exportExamPaperToPdf(SAMPLE_EXAM_PAPER, { includeAnswers: true });
  assert.ok(doc, 'jsPDF instance should be created');
  const pageCount = doc.getNumberOfPages();
  assert.ok(pageCount >= 1, `Expected at least 1 page, got ${pageCount}`);

  const pdfOutput = doc.output('datauristring');
  assert.ok(pdfOutput.startsWith('data:application/pdf'), 'Output should be valid data URI PDF');
});

test('exportExamPaperToPdf generates combined question paper with attached answer key', () => {
  const doc = exportExamPaperToPdf(SAMPLE_EXAM_PAPER, { combinedPaperAndAnswerKey: true });
  assert.ok(doc, 'jsPDF instance should be created');
  const pageCount = doc.getNumberOfPages();
  assert.ok(pageCount >= 2, `Expected at least 2 pages for combined paper, got ${pageCount}`);

  const pdfOutput = doc.output('datauristring');
  assert.ok(pdfOutput.startsWith('data:application/pdf'), 'Output should be valid data URI PDF');
});

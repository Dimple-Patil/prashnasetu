import { jsPDF } from 'jspdf';
import { ExamPaper, Question } from '../types/exam';
import { formatDuration, getSectionPassageInfo } from './examEngine';

export interface PdfExportOptions {
  includeAnswers?: boolean; // false for Student Paper, true for Teacher Key
  combinedPaperAndAnswerKey?: boolean; // true for Combined Question Paper + Attached Teacher Answer Key
  watermarkText?: string;
}

export function exportExamPaperToPdf(
  exam: ExamPaper,
  options: PdfExportOptions = {}
): jsPDF {
  const { includeAnswers = false, combinedPaperAndAnswerKey = false, watermarkText } = options;

  // Create A4 portrait document (210mm x 297mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 16;
  const marginRight = 16;
  const marginTop = 18;
  const marginBottom = 18;
  const contentWidth = pageWidth - marginLeft - marginRight;

  let currentY = marginTop;
  let answerKeyStartPage = 0;

  // Helper to ensure page bounds
  const checkPageBreak = (neededHeight: number, isAnswerKeySection: boolean = false) => {
    if (currentY + neededHeight > pageHeight - marginBottom) {
      doc.addPage();
      currentY = marginTop;
      renderSubsequentHeader(isAnswerKeySection);
    }
  };

  const renderSubsequentHeader = (isAnswerKeySection: boolean = false) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `${exam.schoolName} — ${exam.title} (${exam.subject})${isAnswerKeySection ? ' [ATTACHED ANSWER KEY]' : ''}`,
      marginLeft,
      currentY
    );
    currentY += 4;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(marginLeft, currentY, pageWidth - marginRight, currentY);
    currentY += 6;
  };

  // --- Helper to render question sections ---
  const renderSections = (withAnswers: boolean) => {
    exam.sections.forEach((sec, secIdx) => {
      // Section Header
      checkPageBreak(14, withAnswers);

      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(marginLeft, currentY - 3.5, contentWidth, 8, 'F');
      doc.setDrawColor(203, 213, 225);
      doc.rect(marginLeft, currentY - 3.5, contentWidth, 8, 'S');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sec.blueprint.title.toUpperCase(), pageWidth / 2, currentY + 1.5, {
        align: 'center',
      });
      currentY += 8.5;

      if (sec.blueprint.instruction) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(sec.blueprint.instruction, pageWidth / 2, currentY, {
          align: 'center',
        });
        currentY += 5;
      }

      // Reading Comprehension Passage Box (Language Section A)
      const passageInfo = getSectionPassageInfo(exam.subject, sec, secIdx);
      if (passageInfo) {
        const passageLines = doc.splitTextToSize(passageInfo.passage, contentWidth - 8);
        const boxHeight = 8 + passageLines.length * 3.8 + 6;

        checkPageBreak(Math.min(boxHeight + 8, 70), withAnswers);

        doc.setFillColor(254, 252, 232); // light amber-50
        doc.rect(marginLeft, currentY, contentWidth, boxHeight, 'F');
        doc.setDrawColor(217, 119, 6); // amber-600
        doc.setLineWidth(0.4);
        doc.rect(marginLeft, currentY, contentWidth, boxHeight, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(120, 53, 15); // amber-900
        doc.text(passageInfo.title, marginLeft + 4, currentY + 4.5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        doc.text(passageLines, marginLeft + 4, currentY + 9);

        currentY += boxHeight + 3;

        // Subtitle line indicating questions based on the above passage appear below
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(180, 83, 9); // Warm amber
        doc.text(`[${passageInfo.subtitle}]`, marginLeft + 2, currentY);
        currentY += 4.5;
      }

      // Questions in this section
      sec.questions.forEach((q) => {
        const qNumStr = `Q${q.questionNumber}. `;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        const qNumWidth = doc.getTextWidth(qNumStr);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const textIndent = marginLeft + qNumWidth;
        const textAvailWidth = contentWidth - qNumWidth - 22; // leave room for marks on right
        const questionLines = doc.splitTextToSize(q.questionText, textAvailWidth);

        let estimatedHeight = questionLines.length * 4.2 + 8;
        if (q.options && q.options.length > 0) {
          estimatedHeight += q.options.length * 4 + 4;
        }
        if (q.choiceOptionText) {
          estimatedHeight += 12;
        }
        if (withAnswers) {
          estimatedHeight += 18 + (q.markingScheme?.length || 1) * 4;
        }

        checkPageBreak(Math.min(estimatedHeight, 60), withAnswers);

        // Draw Q Number & Question Text
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(qNumStr, marginLeft, currentY);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(questionLines, textIndent, currentY);

        // Marks & Level on the far right
        const levelCodeMap: Record<string, string> = {
          remembering: 'L1',
          understanding: 'L2',
          applying: 'L3',
          analyzing: 'L4',
          evaluating: 'L5',
          creating: 'L6',
        };
        const lvlCode = levelCodeMap[q.cognitiveLevel] || 'L2';
        const marksStr = `[${lvlCode} • ${q.marks} Mark${q.marks > 1 ? 's' : ''}]`;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(marksStr, pageWidth - marginRight, currentY, { align: 'right' });

        currentY += questionLines.length * 4.2 + 2;

        // Options for MCQ
        if (q.options && q.options.length > 0) {
          q.options.forEach((opt, oIdx) => {
            checkPageBreak(5, withAnswers);
            const optLetter = String.fromCharCode(65 + oIdx);
            const isCorrect =
              withAnswers &&
              (opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ||
                q.correctAnswer.includes(opt));

            if (isCorrect) {
              doc.setFont('helvetica', 'bold');
              doc.setTextColor(16, 122, 63); // Forest Emerald
            } else {
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(51, 65, 85);
            }

            doc.setFontSize(8.5);
            const optText = `(${optLetter})  ${opt}${isCorrect ? '  [CORRECT OPTION]' : ''}`;
            doc.text(optText, textIndent + 2, currentY);
            currentY += 4.5;
          });
        }

        // Choice Option "OR"
        if (q.choiceOptionText) {
          checkPageBreak(10, withAnswers);
          currentY += 1.5;
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(180, 83, 9); // Amber
          doc.text('[OR]', textIndent + 2, currentY);
          currentY += 3.5;

          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          const choiceLines = doc.splitTextToSize(q.choiceOptionText, textAvailWidth);
          doc.text(choiceLines, textIndent + 2, currentY);
          currentY += choiceLines.length * 4.2 + 2;
        }

        // If withAnswers: render solution and marking scheme
        if (withAnswers) {
          checkPageBreak(18, withAnswers);
          currentY += 2;

          doc.setFillColor(248, 250, 252); // slate-50
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.3);

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(15, 23, 42);
          doc.text('Model Answer:', textIndent, currentY);

          doc.setFont('helvetica', 'normal');
          doc.setTextColor(22, 101, 52); // green-800
          const ansLines = doc.splitTextToSize(q.correctAnswer || 'Answer provided in curriculum syllabus.', textAvailWidth - 24);
          doc.text(ansLines, textIndent + 24, currentY);
          currentY += ansLines.length * 4 + 2;

          // Marking Scheme Breakdown
          if (q.markingScheme && q.markingScheme.length > 0) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(71, 85, 105);
            doc.text('Step-by-Step Marking Rubric:', textIndent, currentY);
            currentY += 3.8;

            doc.setFont('helvetica', 'normal');
            doc.setTextColor(51, 65, 85);
            q.markingScheme.forEach((step) => {
              checkPageBreak(4.5, withAnswers);
              const stepLines = doc.splitTextToSize(`• ${step}`, textAvailWidth);
              doc.text(stepLines, textIndent + 4, currentY);
              currentY += stepLines.length * 3.8;
            });
          }

          if (q.detailedExplanation) {
            checkPageBreak(4.5, withAnswers);
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            const explLines = doc.splitTextToSize(`Rationale: ${q.detailedExplanation}`, textAvailWidth);
            doc.text(explLines, textIndent + 4, currentY);
            currentY += explLines.length * 3.5;
          }

          currentY += 2;
        }

        // Small separator line between questions
        currentY += 3;
        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.2);
        doc.line(marginLeft, currentY, pageWidth - marginRight, currentY);
        currentY += 4;
      });

      currentY += 4;
    });
  };

  // --- 1. Top Formal Header ---
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(20, 30, 55); // Deep Oxford Navy
  doc.text(exam.schoolName.toUpperCase(), pageWidth / 2, currentY, {
    align: 'center',
  });
  currentY += 6.5;

  // Exam Title
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text(exam.title, pageWidth / 2, currentY, { align: 'center' });
  currentY += 5.5;

  // If Answer Key Only mode
  if (includeAnswers && !combinedPaperAndAnswerKey) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(180, 83, 9); // Warm Amber
    doc.text('OFFICIAL TEACHER ANSWER KEY & MARKING SCHEME', pageWidth / 2, currentY, {
      align: 'center',
    });
    currentY += 5;
  }

  // Subject, Grade, Date
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const metaText = `SUBJECT: ${exam.subject.toUpperCase()}   •   GRADE / CLASS: ${exam.grade.toUpperCase()}   •   DATE: ${exam.date.toUpperCase()}`;
  doc.text(metaText, pageWidth / 2, currentY, { align: 'center' });
  currentY += 5;

  // Time Allowed & Max Marks
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.4);
  doc.line(marginLeft, currentY, pageWidth - marginRight, currentY);
  currentY += 4.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Time Allowed: ${formatDuration(exam.paperPattern.durationMinutes)}`, marginLeft, currentY);
  doc.text(`Maximum Marks: ${exam.totalMarks}`, pageWidth - marginRight, currentY, {
    align: 'right',
  });
  currentY += 3;

  doc.setLineWidth(0.8);
  doc.setDrawColor(30, 41, 59);
  doc.line(marginLeft, currentY, pageWidth - marginRight, currentY);
  currentY += 6;

  // Candidate Details (if not answers-only)
  if (!includeAnswers || combinedPaperAndAnswerKey) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text('Candidate Name: ________________________________________', marginLeft, currentY);
    doc.text('Roll No / Seat No: ____________________', pageWidth - marginRight, currentY, {
      align: 'right',
    });
    currentY += 6;
  }

  // General Instructions
  if (exam.paperPattern.generalInstructions.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('GENERAL INSTRUCTIONS:', marginLeft + 2, currentY);
    currentY += 4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);

    exam.paperPattern.generalInstructions.forEach((inst, idx) => {
      const bullet = `${idx + 1}. `;
      const fullLine = bullet + inst;
      const splitLines = doc.splitTextToSize(fullLine, contentWidth - 4);
      checkPageBreak(splitLines.length * 3.6);
      doc.text(splitLines, marginLeft + 2, currentY);
      currentY += splitLines.length * 3.6;
    });

    currentY += 2;
    doc.setDrawColor(210, 215, 225);
    doc.setLineWidth(0.3);
    doc.line(marginLeft, currentY, pageWidth - marginRight, currentY);
    currentY += 6;
  }

  // --- PASS 1: Render Question Paper ---
  // In combined mode: render student paper first
  const renderAnswersInFirstPass = includeAnswers && !combinedPaperAndAnswerKey;
  renderSections(renderAnswersInFirstPass);

  // End of Student Question Paper marker
  checkPageBreak(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text('*** END OF QUESTION PAPER ***', pageWidth / 2, currentY, {
    align: 'center',
  });
  currentY += 10;

  // --- PASS 2 (COMBINED MODE): Attached Teacher Answer Key & Marking Scheme ---
  if (combinedPaperAndAnswerKey) {
    doc.addPage();
    answerKeyStartPage = doc.getNumberOfPages();
    currentY = marginTop;

    // Major Attachment Header
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(180, 83, 9); // Warm amber border
    doc.setLineWidth(0.6);
    doc.rect(marginLeft, currentY, contentWidth, 22, 'FD');

    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(180, 83, 9);
    doc.text('ATTACHED OFFICIAL TEACHER ANSWER KEY & MARKING SCHEME', pageWidth / 2, currentY + 7, {
      align: 'center',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Institutional Evaluation Rubrics for: ${exam.title} (${exam.subject})`, pageWidth / 2, currentY + 12, {
      align: 'center',
    });

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Contains model answers, point-wise partial credit allocations, and cognitive Bloom\'s taxonomy references.', pageWidth / 2, currentY + 17, {
      align: 'center',
    });

    currentY += 28;

    // Render all sections with answers and marking schemes
    renderSections(true);

    checkPageBreak(12, true);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text('*** END OF ATTACHED ANSWER KEY & MARKING SCHEME ***', pageWidth / 2, currentY, {
      align: 'center',
    });
  }

  // --- Footer & Page Numbers Pass ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);

    // Footer divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(marginLeft, pageHeight - marginBottom + 4, pageWidth - marginRight, pageHeight - marginBottom + 4);

    // Left info
    doc.text(
      `PrashnaSetu • ${exam.subject} — ${exam.grade}`,
      marginLeft,
      pageHeight - marginBottom + 9
    );

    // Center confidentiality / status
    const isAnswerKeyPage = (combinedPaperAndAnswerKey && i >= answerKeyStartPage) || includeAnswers;
    if (isAnswerKeyPage) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(180, 83, 9);
      doc.text('ATTACHED TEACHER ANSWER KEY • OFFICIAL MARKING SCHEME', pageWidth / 2, pageHeight - marginBottom + 9, {
        align: 'center',
      });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
    }

    // Right page number
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - marginRight,
      pageHeight - marginBottom + 9,
      { align: 'right' }
    );
  }

  return doc;
}

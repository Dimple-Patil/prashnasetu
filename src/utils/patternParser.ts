import {
  ExamType,
  PaperPattern,
  QuestionType,
  SectionBlueprint,
} from '../types/exam';
import { calculateTotalMarks } from './examEngine';

export interface ParsedPaperPatternResult {
  pattern: PaperPattern;
  grade?: string;
  notes?: string;
}

const VALID_QUESTION_TYPES: QuestionType[] = [
  'mcq',
  'true_false',
  'fill_blank',
  'short_answer',
  'long_answer',
  'numerical_problem',
  'case_study',
];

const VALID_EXAM_TYPES: ExamType[] = [
  'unit_test',
  'midterm_exam',
  'semester_exam',
  'practice_quiz',
];

export function normalizeQuestionType(raw: string | undefined): QuestionType {
  const lower = (raw || '').trim().toLowerCase();
  if (VALID_QUESTION_TYPES.includes(lower as QuestionType)) {
    return lower as QuestionType;
  }
  if (
    lower.includes('mcq') ||
    lower.includes('multiple choice') ||
    lower.includes('objective') ||
    lower.includes('बहुपर्यायी') ||
    lower.includes('बहुविकल्पीय')
  ) {
    return 'mcq';
  }
  if (lower.includes('true') || lower.includes('false') || lower.includes('चूक की बरोबर') || lower.includes('सत्य')) {
    return 'true_false';
  }
  if (lower.includes('fill') || lower.includes('blank') || lower.includes('रिकाम्या') || lower.includes('रिक्त')) {
    return 'fill_blank';
  }
  if (
    lower.includes('numerical') ||
    lower.includes('problem') ||
    lower.includes('solve') ||
    lower.includes('calculation') ||
    lower.includes('theorem') ||
    lower.includes('गणित')
  ) {
    return 'numerical_problem';
  }
  if (
    lower.includes('case') ||
    lower.includes('source') ||
    lower.includes('passage') ||
    lower.includes('comprehension') ||
    lower.includes('unseen') ||
    lower.includes('गद्य') ||
    lower.includes('उतारा') ||
    lower.includes('गद्यांश')
  ) {
    return 'case_study';
  }
  if (
    lower.includes('long') ||
    lower.includes('essay') ||
    lower.includes('composition') ||
    lower.includes('writing') ||
    lower.includes('letter') ||
    lower.includes('निबंध') ||
    lower.includes('उपयोजित') ||
    lower.includes('रचना') ||
    lower.includes('दीर्घ')
  ) {
    return 'long_answer';
  }
  return 'short_answer';
}

export function normalizeExamType(raw: string | undefined): ExamType {
  const lower = (raw || '').trim().toLowerCase();
  if (VALID_EXAM_TYPES.includes(lower as ExamType)) {
    return lower as ExamType;
  }
  if (lower.includes('unit') || lower.includes('घटक') || lower.includes('इकाई')) {
    return 'unit_test';
  }
  if (
    lower.includes('semester') ||
    lower.includes('final') ||
    lower.includes('board') ||
    lower.includes('annual') ||
    lower.includes('वार्षिक')
  ) {
    return 'semester_exam';
  }
  if (lower.includes('quiz') || lower.includes('practice') || lower.includes('diagnostic')) {
    return 'practice_quiz';
  }
  return 'midterm_exam';
}

/**
 * Sanitizes and computes accurate marks for an AI-extracted or JSON-uploaded pattern payload.
 */
export function normalizeParsedPatternPayload(
  raw: any,
  fallbackSubject: string,
  fileName?: string
): ParsedPaperPatternResult | null {
  if (!raw || typeof raw !== 'object') return null;

  const sourceObj = raw.pattern && typeof raw.pattern === 'object' ? raw.pattern : raw;
  const rawSections: any[] = Array.isArray(sourceObj.sections) ? sourceObj.sections : [];
  if (rawSections.length === 0) return null;

  const sections: SectionBlueprint[] = rawSections
    .map((sec, idx): SectionBlueprint | null => {
      if (!sec || typeof sec !== 'object') return null;
      const title =
        String(sec.title || sec.name || `Section ${String.fromCharCode(65 + idx)}`).trim();
      const questionType = normalizeQuestionType(
        String(sec.questionType || sec.type || title)
      );
      const marksPerQuestion = Math.max(
        1,
        Math.min(50, Math.round(Number(sec.marksPerQuestion ?? sec.marks ?? 2) || 1))
      );
      const numberOfQuestions = Math.max(
        1,
        Math.min(100, Math.round(Number(sec.numberOfQuestions ?? sec.count ?? 1) || 1))
      );

      let optionalChoiceCount: number | undefined;
      const rawOpt = sec.optionalChoiceCount ?? sec.attemptCount ?? sec.requiredCount;
      if (rawOpt !== undefined && rawOpt !== null && rawOpt !== '') {
        const parsedOpt = Math.round(Number(rawOpt));
        if (parsedOpt > 0 && parsedOpt < numberOfQuestions) {
          optionalChoiceCount = parsedOpt;
        }
      }

      const effectiveCount = optionalChoiceCount || numberOfQuestions;
      const totalSectionMarks = effectiveCount * marksPerQuestion;

      const defaultInstruction = optionalChoiceCount
        ? `Attempt any ${optionalChoiceCount} out of ${numberOfQuestions} questions. Each question carries ${marksPerQuestion} mark${marksPerQuestion > 1 ? 's' : ''}.`
        : `All questions are compulsory. Each question carries ${marksPerQuestion} mark${marksPerQuestion > 1 ? 's' : ''}.`;

      return {
        id: `sec-uploaded-${idx + 1}-${Date.now()}`,
        title,
        instruction: String(sec.instruction || sec.instructions || defaultInstruction).trim(),
        questionType,
        marksPerQuestion,
        numberOfQuestions,
        optionalChoiceCount,
        totalSectionMarks,
      };
    })
    .filter((s): s is SectionBlueprint => s !== null);

  if (sections.length === 0) return null;

  const totalMarks = calculateTotalMarks(sections);
  const rawDuration = Number(sourceObj.durationMinutes ?? raw.durationMinutes);
  const durationMinutes =
    Number.isFinite(rawDuration) && rawDuration >= 15 && rawDuration <= 360
      ? Math.round(rawDuration)
      : totalMarks >= 70
      ? 180
      : totalMarks >= 35
      ? 120
      : 60;

  const rawInstructions: any[] = Array.isArray(sourceObj.generalInstructions)
    ? sourceObj.generalInstructions
    : Array.isArray(raw.generalInstructions)
    ? raw.generalInstructions
    : [];

  const generalInstructions = rawInstructions
    .map((line) => String(line || '').trim())
    .filter(Boolean);

  const cleanFileBase = (fileName || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  const patternName = String(
    sourceObj.patternName ||
      sourceObj.name ||
      raw.patternName ||
      raw.name ||
      (cleanFileBase ? `${cleanFileBase} (${totalMarks} Marks)` : `${fallbackSubject} Paper Pattern (${totalMarks} Marks)`)
  ).trim();

  const pattern: PaperPattern = {
    id: `pat-uploaded-${Date.now()}`,
    name: patternName,
    examType: normalizeExamType(String(sourceObj.examType || raw.examType || patternName)),
    totalMarks,
    durationMinutes,
    generalInstructions:
      generalInstructions.length > 0
        ? generalInstructions
        : [
            'All questions are compulsory unless internal choice is specified.',
            'Figures to the right indicate full marks.',
          ],
    sections,
  };

  return {
    pattern,
    grade: raw.grade ? String(raw.grade).trim() : undefined,
    notes: raw.notes ? String(raw.notes).trim() : undefined,
  };
}

/**
 * Deterministic parser for uploaded text/markdown/JSON paper pattern files.
 */
export function parsePaperPatternFromText(
  rawText: string,
  subjectName: string = 'Subject',
  fileName?: string
): ParsedPaperPatternResult | null {
  const trimmed = (rawText || '').trim();
  if (!trimmed) return null;

  // 1. Try JSON directly first
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      const payload = Array.isArray(parsed) ? { sections: parsed } : parsed;
      const normalized = normalizeParsedPatternPayload(payload, subjectName, fileName);
      if (normalized) return normalized;
    } catch {
      // Fall through to text parsing
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Detect duration (e.g. "Time: 2 Hours", "Duration: 90 mins", "2.5 hrs", "वेळ: २ तास")
  let durationMinutes: number | undefined;
  let grade: string | undefined;
  let patternName: string | undefined;
  const generalInstructions: string[] = [];
  const extractedSections: Array<{
    title: string;
    instruction: string;
    questionType: QuestionType;
    marksPerQuestion: number;
    numberOfQuestions: number;
    optionalChoiceCount?: number;
  }> = [];

  let inInstructionsBlock = false;

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Detect instructions header
    if (/^(general\s+instructions|instructions|सूचना|सामान्य\s+निर्देश)\s*:?$/i.test(line)) {
      inInstructionsBlock = true;
      continue;
    }

    // Detect duration
    if (!durationMinutes) {
      const hrMatch = line.match(/(?:time|duration|वेळ|समय)[^0-9]*(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|तास|घंटे)/i);
      const minMatch = line.match(/(?:time|duration|वेळ|समय)[^0-9]*(\d+)\s*(?:minutes?|mins?|मिनिटे|मिनट)/i);
      if (hrMatch) {
        durationMinutes = Math.round(parseFloat(hrMatch[1]) * 60);
      } else if (minMatch) {
        durationMinutes = parseInt(minMatch[1], 10);
      }
    }

    // Detect grade/class
    if (!grade) {
      const gradeMatch = line.match(/(?:grade|class|std|standard|इयत्ता|कक्षा)\s*[:\-]?\s*([A-Za-z0-9\s/-]{1,25})/i);
      if (gradeMatch) {
        grade = gradeMatch[0].replace(/^[:\-\s]+/, '').trim();
      }
    }

    // Detect explicit title line
    if (
      !patternName &&
      /(?:paper\s+pattern|examination|exam|unit\s+test|mid-?term|semester|term|कृतिपत्रिका|परीक्षा)/i.test(line) &&
      !/^(section|part|q\.?\s*\d|विभाग|खंड)/i.test(line) &&
      line.length <= 90
    ) {
      patternName = line.replace(/^(title|exam|pattern)\s*:\s*/i, '').trim();
      continue;
    }

    // Detect section lines:
    // Examples:
    // "Section A: Multiple Choice Questions - 10 x 1 = 10 Marks"
    // "Section B: Short Answer (Answer any 4 out of 5) | 3 marks each"
    // "Q.1 Objective MCQs (5 questions, 1 mark each)"
    // "विभाग १: गद्य विभाग - ५ प्रश्न × २ गुण = १० गुण"
    const isSectionHeader =
      /^(?:section|part|unit|q\.?\s*\d+|question\s*\d+|विभाग|खंड|प्रश्न)\b/i.test(line) ||
      (/\d+\s*[x×*]\s*\d+/i.test(line) && /(?:mark|m\b|गुण|अंक|question|q\b)/i.test(line));

    if (isSectionHeader) {
      inInstructionsBlock = false;

      // Try "count x marks" pattern (e.g. 10 x 1, 5 × 2, 4Q x 3M)
      const multMatch = line.match(/(\d+)\s*(?:q(?:s|uestions?)?|प्रश्न)?\s*[x×*]\s*(\d+)\s*(?:m(?:arks?)?|गुण|अंक)?/i);
      // Try "answer any X out of Y" / "attempt X of Y"
      const choiceMatch = line.match(/(?:any|attempt|solve)\s+(\d+)\s+(?:out\s+of|of|\/)\s+(\d+)/i);
      // Try separate counts: "5 questions", "3 marks each"
      const qCountMatch = line.match(/(\d+)\s*(?:questions?|qs\b|प्रश्न)/i);
      const marksEachMatch = line.match(/(\d+)\s*(?:marks?\s*each|marks?\s*per\s*question|m\s*each|गुण\s*प्रत्येकी)/i);
      const totalMarksMatch = line.match(/(?:=|\()\s*(\d+)\s*(?:marks?|m\b|गुण|अंक)/i);

      let numberOfQuestions = 4;
      let marksPerQuestion = 2;
      let optionalChoiceCount: number | undefined;

      if (multMatch) {
        numberOfQuestions = parseInt(multMatch[1], 10);
        marksPerQuestion = parseInt(multMatch[2], 10);
      } else {
        if (qCountMatch) numberOfQuestions = parseInt(qCountMatch[1], 10);
        if (marksEachMatch) marksPerQuestion = parseInt(marksEachMatch[1], 10);
        else if (totalMarksMatch && qCountMatch) {
          const tot = parseInt(totalMarksMatch[1], 10);
          if (tot > 0 && numberOfQuestions > 0 && tot % numberOfQuestions === 0) {
            marksPerQuestion = tot / numberOfQuestions;
          }
        }
      }

      if (choiceMatch) {
        const attempt = parseInt(choiceMatch[1], 10);
        const totalAvail = parseInt(choiceMatch[2], 10);
        if (totalAvail > attempt && attempt > 0) {
          numberOfQuestions = totalAvail;
          optionalChoiceCount = attempt;
        }
      }

      // Clean section title by stripping trailing mark equations
      const cleanTitle = line
        .replace(/[-|–—]\s*\d+\s*(?:q(?:s|uestions?)?)?\s*[x×*]\s*\d+.*$/i, '')
        .replace(/\(\s*\d+\s*[x×*]\s*\d+[^)]*\)/gi, '')
        .replace(/\s*=\s*\d+\s*(?:marks?|m\b|गुण|अंक).*$/i, '')
        .replace(/\s*\|\s*.*$/, '')
        .trim();

      const qType = normalizeQuestionType(line);
      const instruction = optionalChoiceCount
        ? `Attempt any ${optionalChoiceCount} out of ${numberOfQuestions} questions (${marksPerQuestion} mark${marksPerQuestion > 1 ? 's' : ''} each).`
        : `All questions are compulsory (${marksPerQuestion} mark${marksPerQuestion > 1 ? 's' : ''} each).`;

      extractedSections.push({
        title: cleanTitle || `Section ${String.fromCharCode(65 + extractedSections.length)}`,
        instruction,
        questionType: qType,
        marksPerQuestion: Math.max(1, marksPerQuestion),
        numberOfQuestions: Math.max(1, numberOfQuestions),
        optionalChoiceCount,
      });
      continue;
    }

    if (inInstructionsBlock || /^(\d+\.|[-•*])\s+/.test(line)) {
      const cleanedInst = line.replace(/^(\d+\.|[-•*])\s+/, '').trim();
      if (cleanedInst.length > 5 && !lower.startsWith('total marks')) {
        generalInstructions.push(cleanedInst);
      }
    }
  }

  if (extractedSections.length === 0) return null;

  return normalizeParsedPatternPayload(
    {
      patternName,
      durationMinutes,
      grade,
      generalInstructions,
      sections: extractedSections,
    },
    subjectName,
    fileName
  );
}

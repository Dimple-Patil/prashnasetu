import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  DifficultyRatio,
  ExamPaper,
  PaperPattern,
  Question,
  SectionBlueprint,
  ExtractedLesson,
} from './src/types/exam.js';
import {
  generateDeterministicExam,
  sortExamByCognitiveLevel,
  buildSubjectQuestion,
  formatChapterOrTopic,
  getSectionPassageInfo,
} from './src/utils/examEngine.js';
import { extractLessonsFromTextOrSubject } from './src/utils/lessonExtractor.js';
import {
  normalizeParsedPatternPayload,
  parsePaperPatternFromText,
} from './src/utils/patternParser.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Body parser with 50mb limit for large textbook PDFs and syllabi
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Shared Gemini client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(apiKey),
    timestamp: new Date().toISOString(),
  });
});

// Upload & Parse Official Paper Pattern Document (PDF, Image, TXT, JSON)
app.post('/api/parse-paper-pattern', async (req: Request, res: Response) => {
  const {
    subjectName = 'Subject',
    fileName = '',
    mimeType = 'application/pdf',
    fileBase64,
    rawText = '',
  }: {
    subjectName?: string;
    fileName?: string;
    mimeType?: string;
    fileBase64?: string;
    rawText?: string;
  } = req.body || {};

  if (!fileBase64 && !rawText.trim()) {
    res.status(400).json({
      success: false,
      error: 'Please upload a paper pattern file (PDF, image, or text) or paste the pattern outline.',
    });
    return;
  }

  // Fast path: if uploaded JSON file already matches structured sections
  if (rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
    const jsonParsed = parsePaperPatternFromText(rawText, subjectName, fileName);
    if (jsonParsed) {
      res.json({
        success: true,
        ...jsonParsed,
        source: 'json_parser',
      });
      return;
    }
  }

  // Primary multimodal extraction with Gemini for PDF, Images, and unstructured text
  if (ai) {
    try {
      const parsePrompt = `You are an expert school examination controller and curriculum analyst.
Read the uploaded official examination paper pattern / blueprint document for the subject "${subjectName}"${fileName ? ` (File: ${fileName})` : ''}.

TASK:
Extract the EXACT examination paper format strictly as specified in the uploaded document. Do NOT invent sections that are not present in the document.
Extract:
1. patternName: Official title of the examination paper pattern (e.g. "Term 1 Examination Pattern - Mathematics (40 Marks)").
2. examType: One of "unit_test", "midterm_exam", "semester_exam", or "practice_quiz".
3. grade: Applicable class/grade if mentioned (e.g. "Grade 10", "Class IX", or empty string if not specified).
4. durationMinutes: Total time duration converted to minutes (e.g. "2 Hours" -> 120, "1.5 Hours" -> 90, "3 Hours" -> 180).
5. generalInstructions: Array of general examination instructions printed in the document.
6. notes: Any circular instructions or paper-setter remarks mentioned in the document.
7. sections: Ordered array of ALL sections/parts/question groups in the uploaded pattern. For each section:
   - title: Exact section name/heading (preserve Devanagari script for Marathi/Hindi/Sanskrit if present).
   - questionType: Map strictly to one of: "mcq", "true_false", "fill_blank", "short_answer", "long_answer", "numerical_problem", "case_study".
   - marksPerQuestion: Integer marks per individual question in that section.
   - numberOfQuestions: Total number of questions given in that section.
   - optionalChoiceCount: If the section specifies internal choice like "Answer any 4 out of 5", set optionalChoiceCount = 4 and numberOfQuestions = 5. Otherwise set 0.
   - instruction: Specific instruction for that section.

${rawText.trim() ? `UPLOADED PATTERN TEXT:\n${rawText.slice(0, 18000)}` : 'Analyze the attached paper pattern document carefully.'}`;

      const contents: any = fileBase64
        ? {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || 'application/pdf',
                  data: fileBase64,
                },
              },
              { text: parsePrompt },
            ],
          }
        : parsePrompt;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction:
            'You extract exact examination paper blueprints from uploaded school documents and return strictly valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              patternName: { type: Type.STRING },
              examType: { type: Type.STRING },
              grade: { type: Type.STRING },
              durationMinutes: { type: Type.INTEGER },
              generalInstructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              notes: { type: Type.STRING },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    questionType: { type: Type.STRING },
                    marksPerQuestion: { type: Type.INTEGER },
                    numberOfQuestions: { type: Type.INTEGER },
                    optionalChoiceCount: { type: Type.INTEGER },
                    instruction: { type: Type.STRING },
                  },
                  required: [
                    'title',
                    'questionType',
                    'marksPerQuestion',
                    'numberOfQuestions',
                  ],
                },
              },
            },
            required: ['patternName', 'sections'],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      let parsed: any;
      try {
        parsed = JSON.parse(rawJson);
      } catch {
        const clean = rawJson.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
        parsed = JSON.parse(clean);
      }

      const normalized = normalizeParsedPatternPayload(parsed, subjectName, fileName);
      if (normalized) {
        res.json({
          success: true,
          ...normalized,
          source: 'gemini',
        });
        return;
      }
    } catch (err: any) {
      console.warn('Gemini paper pattern parsing error:', err?.message || err);
      // If text was provided, try deterministic text parser below; otherwise return explicit error
      if (!rawText.trim()) {
        res.status(422).json({
          success: false,
          error:
            'Could not extract sections from the uploaded file. Please ensure the PDF/image clearly lists sections and marks, or try uploading a clear image/text file.',
        });
        return;
      }
    }
  }

  // Fallback for text documents if Gemini is unavailable or returned empty
  if (rawText.trim()) {
    const textParsed = parsePaperPatternFromText(rawText, subjectName, fileName);
    if (textParsed) {
      res.json({
        success: true,
        ...textParsed,
        source: 'text_parser',
      });
      return;
    }
  }

  res.status(422).json({
    success: false,
    error:
      'No paper pattern sections could be recognized in the uploaded document. Please include section titles with question counts and marks (e.g., "Section A: MCQs - 10 x 1 = 10 Marks") or add sections manually.',
  });
});

// Textbook & Syllabus Lesson Extraction Endpoint
app.post('/api/extract-lessons', async (req: Request, res: Response) => {
  const {
    text = '',
    fileName = '',
    subject = 'General Science',
    grade = 'Grade 10',
    pdfBase64,
    pdfMimeType = 'application/pdf',
  }: {
    text?: string;
    fileName?: string;
    subject?: string;
    grade?: string;
    pdfBase64?: string;
    pdfMimeType?: string;
  } = req.body;

  // Attempt AI-powered extraction if Gemini is active
  if (ai) {
    try {
      const extractionPrompt = `You are an expert school board curriculum specialist and textbook author.
Analyze the uploaded textbook, syllabus document, or curriculum content for:
- Subject: ${subject}
- Grade / Standard: ${grade}
- Document / File Name: ${fileName || 'Uploaded Curriculum File'}

TASK:
Extract the full sequential list of lessons/chapters from this material.
For each lesson, extract:
1. lessonNumber: integer (1, 2, 3...)
2. title: Chapter or lesson title (Use native Devanagari script for Marathi and Hindi, e.g. "धडा १: ...", "पाठ १: ...", or English for Science/Math)
3. unitName: Broad unit or section name (e.g. "Unit 1: Chemical Substances", "विभाग १: गद्य विभाग", "Unit 2: World of Living")
4. summary: 1-2 concise sentences outlining the core learning goals and theme
5. topics: Array of 3-7 specific subtopics, experiments, or grammatical concepts
6. keyConcepts: Array of 3-5 core laws, terms, formulas, or grammar rules
7. estimatedMarks: Recommended weightage (e.g. 5-10 marks) in a standard exam paper

DOCUMENT CONTENT:
${text ? text.slice(0, 16000) : 'Analyze the attached textbook document.'}

Return strictly a JSON object with this exact shape:
{
  "lessons": [
    {
      "lessonNumber": 1,
      "title": "Chemical Reactions and Equations",
      "unitName": "Unit 1: Chemical Substances",
      "summary": "Covers chemical equations, reaction types, and oxidation effects.",
      "topics": ["Types of reactions", "Balancing equations", "Corrosion and rancidity"],
      "keyConcepts": ["Combination reaction", "Decomposition", "Redox"],
      "estimatedMarks": 8
    }
  ]
}`;

      let contents: any;
      if (pdfBase64) {
        contents = [
          {
            inlineData: {
              mimeType: pdfMimeType,
              data: pdfBase64,
            },
          },
          { text: extractionPrompt },
        ];
      } else {
        contents = extractionPrompt;
      }

      const geminiPromise = ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction:
            'You are an expert curriculum director. Always return strictly valid JSON conforming to the requested lessons schema. Never enclose in conversational markdown.',
          responseMimeType: 'application/json',
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Lesson extraction timed out')), 7000)
      );

      const response: any = await Promise.race([geminiPromise, timeoutPromise]);

      const rawJson = (response.text || '').trim();
      let parsed: any;
      try {
        parsed = JSON.parse(rawJson);
      } catch (e) {
        const clean = rawJson.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
        parsed = JSON.parse(clean);
      }

      if (parsed && Array.isArray(parsed.lessons) && parsed.lessons.length > 0) {
        const formattedLessons: ExtractedLesson[] = parsed.lessons.map((l: any, idx: number) => ({
          id: `lesson-${l.lessonNumber || idx + 1}-${Date.now()}-${idx}`,
          lessonNumber: l.lessonNumber || idx + 1,
          title: l.title || `Lesson ${idx + 1}`,
          unitName: l.unitName || `Unit ${Math.ceil((idx + 1) / 2)}`,
          summary: l.summary || `Study material and learning outcomes for ${l.title || `Lesson ${idx + 1}`}`,
          topics: Array.isArray(l.topics) && l.topics.length > 0 ? l.topics : [`${l.title || 'Core'} Concepts`, `${l.title || 'Core'} Applications`],
          keyConcepts: Array.isArray(l.keyConcepts) ? l.keyConcepts : [],
          estimatedMarks: typeof l.estimatedMarks === 'number' ? l.estimatedMarks : 8,
          selected: true,
        }));

        res.json({
          success: true,
          lessons: formattedLessons,
          source: 'gemini',
          count: formattedLessons.length,
        });
        return;
      }
    } catch (err: any) {
      console.warn('Gemini lesson extraction error, falling back to curriculum engine:', err?.message || err);
    }
  }

  // Fallback to deterministic curriculum extractor
  const fallbackLessons = extractLessonsFromTextOrSubject({
    text,
    fileName,
    subject,
    grade,
  });

  res.json({
    success: true,
    lessons: fallbackLessons,
    source: 'engine_fallback',
    count: fallbackLessons.length,
  });
});

// Primary Exam Paper Generation Endpoint
app.post('/api/generate-exam', async (req: Request, res: Response) => {
  const {
    schoolName = 'Oakridge International School',
    title = 'Examination Paper',
    subject = 'General Science',
    grade = 'Grade 10',
    pattern,
    difficultyRatio = { easy: 40, medium: 40, hard: 20 },
    difficultyTier = 'medium',
    syllabusText = '',
    syllabusTopics = [],
    lessons = [],
    pdfBase64,
    pdfMimeType = 'application/pdf',
    instructionsNote = '',
  }: {
    schoolName?: string;
    title?: string;
    subject?: string;
    grade?: string;
    pattern: PaperPattern;
    difficultyRatio: DifficultyRatio;
    difficultyTier?: 'easy' | 'medium' | 'hard' | 'custom';
    syllabusText?: string;
    syllabusTopics?: string[];
    lessons?: ExtractedLesson[];
    pdfBase64?: string;
    pdfMimeType?: string;
    instructionsNote?: string;
  } = req.body;

  if (!pattern || !pattern.sections || pattern.sections.length === 0) {
    res.status(400).json({ error: 'Valid paper pattern with sections is required.' });
    return;
  }

  // Derive active difficulty tier guidance
  const activeTier =
    difficultyTier === 'easy' || (difficultyRatio.easy >= 60 && difficultyTier !== 'custom')
      ? 'easy'
      : difficultyTier === 'hard' || (difficultyRatio.hard >= 40 && difficultyTier !== 'custom')
      ? 'hard'
      : 'medium';

  const difficultyInstruction =
    activeTier === 'easy'
      ? `DIFFICULTY LEVEL SELECTED: EASY (FOUNDATIONAL / REMEDIAL LEVEL)
- Complexity: Keep question stems direct, concise, and accessible. Focus heavily on Bloom Level 1 (Remembering) and Level 2 (Understanding).
- Questions: Avoid convoluted compound scenarios. In MCQs, provide distinct, non-tricky options where correct facts stand out clearly.
- Calculations: Single-step arithmetic or basic formula substitutions with simple integer values.
- Expected Answers & Rubrics: Focus on basic conceptual correctness; provide generous step-credit in marking rubrics.`
      : activeTier === 'hard'
      ? `DIFFICULTY LEVEL SELECTED: HARD (CHALLENGING / HOTS & COMPETITIVE RIGOR)
- Complexity: Demand deep conceptual mastery, multi-step analytical reasoning, and higher-order thinking (Bloom L4 Analyzing, L5 Evaluating, L6 Creating).
- Questions: Include non-routine problem scenarios, case-based questions, nuanced distractors in MCQs requiring careful discrimination.
- Calculations: Multi-step problems requiring combination of formulas, unit conversions, and algebraic manipulations.
- Expected Answers & Rubrics: Rigorous, exacting rubrics requiring precise technical/scientific vocabulary, clear rationale, and rigorous step-wise justifications.`
      : `DIFFICULTY LEVEL SELECTED: BALANCED / MEDIUM (STANDARD CURRICULUM BOARD RIGOR)
- Complexity: Standard state and national board standards (SSC, CBSE, ICSE).
- Questions: Balanced mix of direct recall (35%), conceptual application (45%), and analytical problem solving (20%).
- Expected Answers & Rubrics: Structured solutions with standard step-wise partial credit allocations.`;

  // If Gemini is available, attempt AI-powered generation
  if (ai) {
    try {
      const activeLessons = Array.isArray(lessons) && lessons.length > 0 ? lessons.filter((l) => l.selected !== false) : [];

      const promptText = `You are a master teacher, curriculum specialist, and examination board setter.
Generate an official, rigorous, and flawlessly aligned Examination Question Paper with complete step-by-step Teacher Answer Key and detailed Marking Rubric based on the provided blueprint and syllabus content.

EXAMINATION DETAILS:
- Institution: ${schoolName}
- Examination: ${title}
- Subject: ${subject}
- Grade / Level: ${grade}
- Total Marks: ${pattern.totalMarks} Marks
- Duration: ${pattern.durationMinutes} Minutes
- Overall Selected Difficulty Profile: ${activeTier.toUpperCase()}
- Target Difficulty Breakdown: ${difficultyRatio.easy}% Easy, ${difficultyRatio.medium}% Medium, ${difficultyRatio.hard}% Hard
${instructionsNote ? `- Special Teacher Instructions: ${instructionsNote}` : ''}

PEDAGOGICAL DIFFICULTY SPECIFICATION:
${difficultyInstruction}

${
  activeLessons.length > 0
    ? `FETCHED & SELECTED TEXTBOOK LESSONS TO TEST (STRICT GROUNDING):
${activeLessons
  .map(
    (l) =>
      `• Lesson ${l.lessonNumber}: "${l.title}" (${l.unitName || 'Core Unit'})
   - Summary: ${l.summary}
   - Core Topics: ${l.topics.join(', ')}
   - Key Concepts & Rules: ${(l.keyConcepts || []).join(', ')}
   - Target Lesson Weightage: ${l.estimatedMarks || 8} Marks`
  )
  .join('\n\n')}`
    : `TOPICS COVERED:
${syllabusTopics.length > 0 ? syllabusTopics.map((t) => `- ${t}`).join('\n') : 'All core topics in the attached syllabus.'}`
}

SYLLABUS & TEXTBOOK CONTEXT:
${syllabusText ? syllabusText.slice(0, 15000) : 'Use the attached document/topics.'}

REQUIRED BLUEPRINT SECTIONS (FOLLOW THIS OFFICIAL FORMAT STRICTLY):
${pattern.sections
  .map(
    (sec, idx) =>
      `Section ${idx + 1}: "${sec.title}"
  - Question Type: ${sec.questionType}
  - Marks per Question: ${sec.marksPerQuestion}
  - Required Questions Count: ${sec.numberOfQuestions}${sec.optionalChoiceCount ? ` (Students attempt any ${sec.optionalChoiceCount} out of ${sec.numberOfQuestions})` : ''}
  - Section Total: ${sec.totalSectionMarks} Marks
  - Specific Instructions: ${sec.instruction}`
  )
  .join('\n\n')}
${
  Array.isArray(pattern.generalInstructions) && pattern.generalInstructions.length > 0
    ? `\nOFFICIAL PAPER GENERAL INSTRUCTIONS:\n${pattern.generalInstructions.map((inst, i) => `${i + 1}. ${inst}`).join('\n')}`
    : ''
}

CRITICAL PEDAGOGICAL REQUIREMENTS:
1. Every section must have EXACTLY the requested number of questions.
2. STRICT UPLOADED SYLLABUS GROUNDING:
   - All questions, concepts, terminology, and answers MUST be strictly synthesized from and grounded in the provided syllabus and topics above.
   - Do not test topics outside the scope of this uploaded syllabus.
3. ATTACHED COMPLETE TEACHER ANSWER KEY & MARKING SCHEME:
   - For every question, provide an exhaustive, point-wise model answer and marking scheme.
   - For MCQs: Specify the exact correct option text and letter, plus a 2-3 sentence explanation of the underlying concept and distractor pitfalls.
   - For Descriptive / Numerical / Case Study / Short & Long Answers:
     * Provide the complete step-by-step model solution.
     * Provide a point-wise "markingScheme" breakdown specifying partial credit (e.g. "[1 Mark] Correct formula / governing principle", "[1 Mark] Proper substitution and intermediate step", "[1 Mark] Final answer with accurate SI units").
4. Cognitive Level must follow Bloom's Taxonomy: remembering, understanding, applying, analyzing, evaluating, or creating.
5. STRICT COGNITIVE LEVEL PROGRESSION: Questions within each section MUST be sequenced strictly by cognitive level in ascending order:
   Level 1: remembering (recall, definitions, formulas)
   Level 2: understanding (comprehension, meaning, summary)
   Level 3: applying (problem solving, calculation, grammar rules)
   Level 4: analyzing (comparing, contrasting, breaking down)
   Level 5: evaluating (critique, justification, assessment)
   Level 6: creating (composition, synthesis, novel design)
6. INDIAN SCHOOL LANGUAGES & DEVANAGARI:
   If the subject is Marathi (मराठी), Hindi (हिंदी), or Sanskrit (संस्कृत), ALL questions, options, answers, and marking rubrics MUST be generated in native Devanagari script adhering to official school board terminology (e.g. महाराष्ट्र राज्य मंडळ SSC किंवा CBSE / NCERT).
7. LANGUAGE SECTION A READING PASSAGE REQUIREMENT:
   If the subject is a language (Marathi, Hindi, English, Sanskrit, etc.), Section 1 (Section A / विभाग १ / खंड क) MUST start with a reading comprehension passage / paragraph (a rich, authentic literary prose excerpt of 4-7 sentences) from the syllabus/topics.
   Include "readingPassage" and "passageTitle" (e.g. "पठित गद्य परिच्छेद (खालील उतारा काळजीपूर्वक वाचून त्यावर आधारित कृती सोडवा):" or "पठित/अपठित गद्यांश:" or "Reading Comprehension Passage:") on Section 1.
   ALL questions in Section 1 MUST be directly generated from and test comprehension, vocabulary, and personal reflection on this readingPassage!
8. DO NOT MENTION TEXTBOOK NAMES:
   Do NOT mention any textbook titles, textbook publishers, or file names anywhere in the exam paper, questions, answers, or rubrics.
   In 'chapterOrTopic', provide ONLY the clean Chapter or Topic name (e.g. "Chapter: बोलतो मराठी (गद्य विभाग)", "Chapter: Chemical Reactions and Equations", "Topic: Prose Reading & Comprehension").

Return a valid JSON object matching the following structure:
{
  "sections": [
    {
      "sectionId": string,
      "readingPassage": string (only if language Section A, the complete paragraph text),
      "passageTitle": string (e.g. "पठित गद्य परिच्छेद / Reading Comprehension Passage"),
      "questions": [
        {
          "questionNumber": number,
          "type": "mcq" | "short_answer" | "long_answer" | "numerical_problem" | "case_study" | "true_false" | "fill_blank",
          "questionText": string,
          "marks": number,
          "difficulty": "easy" | "medium" | "hard",
          "cognitiveLevel": "remembering" | "understanding" | "applying" | "analyzing" | "evaluating" | "creating",
          "chapterOrTopic": string (clean chapter or topic name, NO textbook name),
          "options": ["Option A", "Option B", "Option C", "Option D"] (only if mcq),
          "correctAnswer": string,
          "detailedExplanation": string,
          "markingScheme": [string],
          "choiceOptionText": string (optional "OR" question)
        }
      ]
    }
  ]
}`;

      let geminiContents: any;
      if (pdfBase64) {
        geminiContents = [
          {
            inlineData: {
              mimeType: pdfMimeType,
              data: pdfBase64,
            },
          },
          { text: promptText },
        ];
      } else {
        geminiContents = promptText;
      }

      const geminiPromise = ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: geminiContents,
        config: {
          systemInstruction:
            'You are an expert examination board setter. Always output strictly valid JSON conforming to the requested blueprint format.',
          responseMimeType: 'application/json',
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('AI response timed out, using curriculum engine')), 65000)
      );

      const response: any = await Promise.race([geminiPromise, timeoutPromise]);

      const rawText = response.text || '';
      let parsedData: any;
      try {
        parsedData = JSON.parse(rawText);
      } catch (e) {
        // Attempt cleaning markdown block if wrapped
        const clean = rawText.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
        parsedData = JSON.parse(clean);
      }

      if (parsedData && Array.isArray(parsedData.sections)) {
        let globalQIndex = 1;
        const isLanguageSubject = /marathi|मराठी|hindi|हिंदी|english|sanskrit|संस्कृत/i.test(subject);

        const examSections = pattern.sections.map((secBlueprint, sIdx) => {
          const generatedSection = parsedData.sections[sIdx] || parsedData.sections.find((s: any) => s.sectionId === secBlueprint.id);
          const rawQuestions: any[] = (generatedSection && Array.isArray(generatedSection.questions))
            ? generatedSection.questions
            : [];

          // Extract reading passage reliably for Section A of language subjects
          let sectionPassage =
            generatedSection?.readingPassage ||
            generatedSection?.passage ||
            generatedSection?.paragraph ||
            (sIdx === 0 ? parsedData.readingPassage || parsedData.passage : undefined);

          let sectionPassageTitle =
            generatedSection?.passageTitle ||
            generatedSection?.titleOfPassage ||
            (sIdx === 0 ? parsedData.passageTitle : undefined);

          // If still missing for Section A of a language paper, inject authentic passage
          if (sIdx === 0 && isLanguageSubject && !sectionPassage) {
            const passageInfo = getSectionPassageInfo(subject, secBlueprint, 0);
            if (passageInfo) {
              sectionPassage = passageInfo.passage;
              sectionPassageTitle = passageInfo.title;
            }
          }

          const questions: Question[] = rawQuestions.map((rq, qIdx) => {
            const qNum = rq.questionNumber || globalQIndex++;
            const cleanTopic = formatChapterOrTopic(rq.chapterOrTopic || syllabusTopics[qIdx % Math.max(1, syllabusTopics.length)] || subject);

            return {
              id: `q-${secBlueprint.id}-${qIdx + 1}-${Date.now()}`,
              sectionId: secBlueprint.id,
              questionNumber: qNum,
              type: rq.type || secBlueprint.questionType,
              questionText: rq.questionText || `Question ${qNum}`,
              marks: rq.marks || secBlueprint.marksPerQuestion,
              difficulty: rq.difficulty || 'medium',
              cognitiveLevel: rq.cognitiveLevel || 'understanding',
              chapterOrTopic: cleanTopic,
              options: Array.isArray(rq.options) ? rq.options : undefined,
              correctAnswer: rq.correctAnswer || '',
              detailedExplanation: rq.detailedExplanation || '',
              markingScheme: Array.isArray(rq.markingScheme) ? rq.markingScheme : [`[${secBlueprint.marksPerQuestion} Marks] Correct answer`],
              choiceOptionText: rq.choiceOptionText || undefined,
            };
          });

          // Ensure question count matches blueprint using subject-appropriate generator
          while (questions.length < secBlueprint.numberOfQuestions) {
            const extraQNum = globalQIndex++;
            const topic = syllabusTopics[questions.length % Math.max(1, syllabusTopics.length)] || subject;
            const extraQ = buildSubjectQuestion({
              qNum: extraQNum,
              sectionId: secBlueprint.id,
              type: secBlueprint.questionType,
              marks: secBlueprint.marksPerQuestion,
              difficulty: 'medium',
              cognitiveLevel: 'understanding',
              subject,
              topic,
              grade,
              isSectionA: sIdx === 0 && isLanguageSubject,
              readingPassage: sectionPassage,
              questionIndexInSection: questions.length,
            });
            questions.push(extraQ);
          }

          return {
            blueprint: secBlueprint,
            readingPassage: sectionPassage || undefined,
            passageTitle: sectionPassageTitle || undefined,
            questions: questions.slice(0, secBlueprint.numberOfQuestions),
          };
        });

        const exam: ExamPaper = {
          id: `exam-${Date.now()}`,
          title,
          schoolName,
          subject,
          grade,
          date: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          paperPattern: pattern,
          targetDifficultyRatio: difficultyRatio,
          difficultyTier: activeTier,
          syllabusCovered: syllabusTopics.length > 0 ? syllabusTopics : [subject],
          extractedLessons: lessons && lessons.length > 0 ? lessons : undefined,
          sections: examSections,
          totalMarks: pattern.totalMarks,
          createdAt: new Date().toISOString(),
          isLevelSequenced: true,
        };

        const sequencedExam = sortExamByCognitiveLevel(exam);

        res.json({
          success: true,
          exam: sequencedExam,
          source: 'gemini',
        });
        return;
      }
    } catch (err: any) {
      console.warn('Gemini generation error, utilizing high-fidelity exam engine fallback:', err?.message || err);
      // Seamlessly fallback to deterministic generation
    }
  }

  // Deterministic fallback generator
  const fallbackExam = generateDeterministicExam({
    schoolName,
    title,
    subject,
    grade,
    pattern,
    difficultyRatio,
    syllabusTopics,
    rawSyllabusText: syllabusText,
    lessons: lessons && lessons.length > 0 ? lessons : undefined,
  });

  fallbackExam.difficultyTier = activeTier;
  if (lessons && lessons.length > 0) {
    fallbackExam.extractedLessons = lessons;
  }

  res.json({
    success: true,
    exam: fallbackExam,
    source: 'engine_fallback',
    note: apiKey ? 'Generated with curated curriculum engine due to network/model fallback.' : 'Generated with deterministic curriculum engine (Add GEMINI_API_KEY for live LLM customization).',
  });
});

// Regenerate single question endpoint
app.post('/api/regenerate-question', async (req: Request, res: Response) => {
  const {
    question,
    mode = 'different', // 'easier' | 'harder' | 'different'
    subject = 'General Science',
    topic,
  }: {
    question: Question;
    mode?: 'easier' | 'harder' | 'different';
    subject?: string;
    topic?: string;
  } = req.body;

  if (!question) {
    res.status(400).json({ error: 'Question data is required.' });
    return;
  }

  const newDiff = mode === 'easier' ? 'easy' : mode === 'harder' ? 'hard' : question.difficulty;

  if (ai) {
    try {
      const prompt = `You are an examination setter. Generate a single replacement question for:
Subject: ${subject}
Topic: ${topic || question.chapterOrTopic}
Current Question: "${question.questionText}"
Question Type: ${question.type}
Marks: ${question.marks}
Target Difficulty: ${newDiff} (Adjusted because teacher requested: ${mode})
Provide:
- questionText
- options (if mcq)
- correctAnswer
- detailedExplanation
- markingScheme (array of grading points)

Output strictly JSON:
{
  "questionText": string,
  "options": [string],
  "correctAnswer": string,
  "detailedExplanation": string,
  "markingScheme": [string],
  "choiceOptionText": string
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      if (parsed.questionText) {
        const updatedQuestion: Question = {
          ...question,
          id: `q-regen-${Date.now()}`,
          difficulty: newDiff,
          questionText: parsed.questionText,
          options: parsed.options || question.options,
          correctAnswer: parsed.correctAnswer || question.correctAnswer,
          detailedExplanation: parsed.detailedExplanation || question.detailedExplanation,
          markingScheme: parsed.markingScheme || question.markingScheme,
          choiceOptionText: parsed.choiceOptionText || question.choiceOptionText,
        };

        res.json({ success: true, question: updatedQuestion, source: 'gemini' });
        return;
      }
    } catch (e: any) {
      console.warn('Single question regeneration fallback:', e.message);
    }
  }

  // Fallback single question generator
  const updatedQuestion: Question = {
    ...question,
    id: `q-regen-${Date.now()}`,
    difficulty: newDiff,
    questionText: `[Revised ${newDiff.toUpperCase()}] Elaborate on the core mechanism and experimental verification of ${topic || question.chapterOrTopic} in ${subject}.`,
    correctAnswer: `Comprehensive solution for ${topic || question.chapterOrTopic} addressing primary equations, standard values, and boundary conditions.`,
    detailedExplanation: `Designed with ${newDiff} cognitive complexity according to teacher adjustment request.`,
    markingScheme: [
      `[${Math.max(1, Math.floor(question.marks / 2))} Marks] Theoretical foundation and core definitions.`,
      `[${Math.ceil(question.marks / 2)} Marks] Derivation, numerical solving, or critical analysis.`,
    ],
  };

  res.json({ success: true, question: updatedQuestion, source: 'fallback' });
});

// Vite middleware for development or express.static for production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`ExamCraft AI server listening on port ${PORT} (Node ${process.version})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

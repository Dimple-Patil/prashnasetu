import {
  DifficultyRatio,
  ExamPaper,
  PaperPattern,
  Question,
  QuestionStats,
  SectionBlueprint,
  COGNITIVE_LEVEL_ORDER,
  ExtractedLesson,
} from '../types/exam.js';

/**
 * Sorts questions strictly in sequence of Bloom's cognitive taxonomy level:
 * L1 (remembering) -> L2 (understanding) -> L3 (applying) -> L4 (analyzing) -> L5 (evaluating) -> L6 (creating)
 * Secondary sort by difficulty (easy -> medium -> hard) and marks.
 */
export function sortQuestionsByCognitiveLevel(
  questions: Question[],
  renumber: boolean = true
): Question[] {
  const sorted = [...questions].sort((a, b) => {
    const orderA = COGNITIVE_LEVEL_ORDER[a.cognitiveLevel] || 3;
    const orderB = COGNITIVE_LEVEL_ORDER[b.cognitiveLevel] || 3;
    if (orderA !== orderB) return orderA - orderB;

    const diffMap = { easy: 1, medium: 2, hard: 3 };
    const diffA = diffMap[a.difficulty] || 2;
    const diffB = diffMap[b.difficulty] || 2;
    if (diffA !== diffB) return diffA - diffB;

    return a.marks - b.marks;
  });

  if (renumber) {
    return sorted.map((q, idx) => ({ ...q, questionNumber: idx + 1 }));
  }
  return sorted;
}

/**
 * Sequences an entire exam paper so questions within every section follow
 * strict cognitive level progression (L1 to L6) with seamless global numbering.
 */
export function sortExamByCognitiveLevel(exam: ExamPaper): ExamPaper {
  let runningNumber = 1;
  const sequencedSections = exam.sections.map((sec) => {
    const sortedQuestions = sortQuestionsByCognitiveLevel(sec.questions, false).map((q) => ({
      ...q,
      questionNumber: runningNumber++,
    }));
    return {
      ...sec,
      questions: sortedQuestions,
    };
  });

  return {
    ...exam,
    isLevelSequenced: true,
    sections: sequencedSections,
  };
}

/**
 * Validates a paper pattern configuration to ensure mathematical consistency
 */
export function validatePaperPattern(pattern: PaperPattern): {
  isValid: boolean;
  errors: string[];
  calculatedTotalMarks: number;
} {
  const errors: string[] = [];

  if (!pattern.name || pattern.name.trim() === '') {
    errors.push('Pattern name cannot be empty.');
  }

  if (pattern.durationMinutes <= 0) {
    errors.push('Exam duration must be greater than 0 minutes.');
  }

  if (!pattern.sections || pattern.sections.length === 0) {
    errors.push('Pattern must contain at least one section.');
  }

  let calculatedTotalMarks = 0;

  for (const [idx, section] of pattern.sections.entries()) {
    const sectionNum = idx + 1;
    if (section.numberOfQuestions <= 0) {
      errors.push(`Section ${sectionNum} must have at least 1 question.`);
    }
    if (section.marksPerQuestion <= 0) {
      errors.push(`Section ${sectionNum} marks per question must be greater than 0.`);
    }

    // If optionalChoiceCount is provided (e.g., attempt 4 out of 5),
    // evaluated questions count is optionalChoiceCount, otherwise numberOfQuestions.
    const questionsEvaluated =
      section.optionalChoiceCount && section.optionalChoiceCount > 0
        ? section.optionalChoiceCount
        : section.numberOfQuestions;

    if (
      section.optionalChoiceCount &&
      section.optionalChoiceCount > section.numberOfQuestions
    ) {
      errors.push(
        `Section ${sectionNum}: required choices (${section.optionalChoiceCount}) cannot exceed total questions (${section.numberOfQuestions}).`
      );
    }

    const expectedSectionMarks = questionsEvaluated * section.marksPerQuestion;
    calculatedTotalMarks += expectedSectionMarks;
  }

  if (pattern.totalMarks !== calculatedTotalMarks) {
    errors.push(
      `Specified total marks (${pattern.totalMarks}) does not match the sum of sections (${calculatedTotalMarks} marks).`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    calculatedTotalMarks,
  };
}

/**
 * Calculate total marks for a list of section blueprints
 */
export function calculateTotalMarks(sections: SectionBlueprint[]): number {
  return sections.reduce((acc, sec) => {
    const questionsToCount =
      sec.optionalChoiceCount && sec.optionalChoiceCount > 0
        ? sec.optionalChoiceCount
        : sec.numberOfQuestions;
    return acc + questionsToCount * sec.marksPerQuestion;
  }, 0);
}

/**
 * Computes difficulty percentages, cognitive level breakdown, and question statistics
 */
export function calculateQuestionStats(questions: Question[]): QuestionStats {
  const totalQuestions = questions.length;
  let totalMarks = 0;

  const difficultyCounts = {
    easy: 0,
    medium: 0,
    hard: 0,
  };

  const cognitiveCounts: QuestionStats['cognitiveCounts'] = {
    remembering: 0,
    understanding: 0,
    applying: 0,
    analyzing: 0,
    evaluating: 0,
    creating: 0,
  };

  const typeCounts: QuestionStats['typeCounts'] = {
    mcq: 0,
    true_false: 0,
    fill_blank: 0,
    short_answer: 0,
    long_answer: 0,
    numerical_problem: 0,
    case_study: 0,
  };

  for (const q of questions) {
    totalMarks += q.marks;
    if (q.difficulty in difficultyCounts) {
      difficultyCounts[q.difficulty]++;
    }
    if (q.cognitiveLevel in cognitiveCounts) {
      cognitiveCounts[q.cognitiveLevel]++;
    }
    if (q.type in typeCounts) {
      typeCounts[q.type]++;
    }
  }

  const calcPct = (count: number) =>
    totalQuestions > 0 ? Math.round((count / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    totalMarks,
    difficultyCounts,
    difficultyPercentages: {
      easy: calcPct(difficultyCounts.easy),
      medium: calcPct(difficultyCounts.medium),
      hard: calcPct(difficultyCounts.hard),
    },
    cognitiveCounts,
    typeCounts,
  };
}

/**
 * Evaluates student answers against questions for the interactive quiz taker
 */
export function scoreQuiz(
  questions: Question[],
  userAnswers: Record<string, string>
): {
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  totalQuestions: number;
  results: {
    questionId: string;
    questionText: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    marksAwarded: number;
    explanation: string;
  }[];
} {
  let score = 0;
  let maxScore = 0;
  let correctCount = 0;

  const results = questions.map((q) => {
    maxScore += q.marks;
    const userAnswer = (userAnswers[q.id] || '').trim();
    const correctAnswer = q.correctAnswer.trim();

    let isCorrect = false;

    if (q.type === 'mcq' || q.type === 'true_false') {
      // Direct comparison, case-insensitive, strip common leading "A) ", "1. ", etc.
      const cleanUser = userAnswer.toLowerCase().replace(/^[a-d]\)\s*/i, '').trim();
      const cleanCorrect = correctAnswer.toLowerCase().replace(/^[a-d]\)\s*/i, '').trim();
      isCorrect = cleanUser === cleanCorrect || userAnswer.toLowerCase() === correctAnswer.toLowerCase();
    } else {
      // For short answer/fill blank, check containment or exact match
      const normUser = userAnswer.toLowerCase();
      const normCorrect = correctAnswer.toLowerCase();
      isCorrect = normUser === normCorrect || (normUser.length > 2 && normCorrect.includes(normUser));
    }

    const marksAwarded = isCorrect ? q.marks : 0;
    if (isCorrect) {
      score += q.marks;
      correctCount++;
    }

    return {
      questionId: q.id,
      questionText: q.questionText,
      userAnswer: userAnswer || '(No answer provided)',
      correctAnswer: q.correctAnswer,
      isCorrect,
      marksAwarded,
      explanation: q.detailedExplanation,
    };
  });

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  return {
    score,
    maxScore,
    percentage,
    correctCount,
    totalQuestions: questions.length,
    results,
  };
}

/**
 * Formats duration in minutes to readable hours and minutes (e.g. 180 min -> "3 Hours", 90 min -> "1 hr 30 mins")
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} Minutes`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) {
    return `${hours} ${hours === 1 ? 'Hour' : 'Hours'}`;
  }
  return `${hours} hr ${remainingMins} mins`;
}

/**
 * Generates an exam using high quality algorithmic templates tailored to the pattern, syllabus, and difficulty
 */
/**
 * Formats chapter or topic name cleanly without mentioning any textbook or file names
 */
export function formatChapterOrTopic(raw: string): string {
  if (!raw) return 'Topic: Core Concepts';
  let cleaned = raw
    .replace(/\.(pdf|docx|txt|md|epub)/gi, '')
    .replace(/\[Uploaded.*?\]/gi, '')
    .replace(/(?:class|std|grade)[_\s-]*\d+[_\s-]*(?:science|maths|marathi|hindi|english|history|geography)?[_\s-]*(?:textbook|book)?/gi, '')
    .replace(/(?:balbharati|ncert|cbse|state[_\s-]*board)[_\s-]*(?:textbook|book)?/gi, '')
    .replace(/[_\s-]*textbook[_\s-]*/gi, ' ')
    .replace(/[_\s-]*book[_\s-]*/gi, ' ')
    .replace(/^[_\s-]+|[_\s-]+$/g, '')
    .trim();

  cleaned = cleaned
    .replace(/^Lesson\s*[\dIVX\.\-:]*\s*/i, 'Chapter: ')
    .replace(/^Unit\s*[\dIVX\.\-:]*\s*/i, 'Unit: ')
    .replace(/^धडा\s*[\d०-९\.\-:]*\s*/i, 'प्रकरण: ')
    .replace(/^पाठ\s*[\d०-९\.\-:]*\s*/i, 'अध्याय: ')
    .trim();

  if (
    cleaned.startsWith('Chapter:') ||
    cleaned.startsWith('Topic:') ||
    cleaned.startsWith('Unit:') ||
    cleaned.startsWith('प्रकरण:') ||
    cleaned.startsWith('अध्याय:')
  ) {
    return cleaned;
  }
  return cleaned ? `Chapter: ${cleaned}` : 'Topic: Core Concepts';
}

export interface SectionPassageInfo {
  passage: string;
  title: string;
  subtitle: string;
}

/**
 * Resolves reading comprehension paragraph details for language papers (Section A)
 */
export function getSectionPassageInfo(
  subject: string,
  section: {
    readingPassage?: string;
    passageTitle?: string;
    blueprint?: { readingPassage?: string; passageTitle?: string };
  },
  sectionIndex: number = 0
): SectionPassageInfo | null {
  const isLanguageSubject =
    /marathi|मराठी|hindi|हिंदी|english|sanskrit|संस्कृत|urdu|उर्दू|gujarati|गुजराती/i.test(
      subject
    );

  const rawPassage = section.readingPassage || section.blueprint?.readingPassage;
  const rawTitle = section.passageTitle || section.blueprint?.passageTitle;

  if (rawPassage) {
    let subtitle = 'Answer the following questions based directly on the above passage:';
    if (/marathi|मराठी/i.test(subject)) {
      subtitle = 'खालील प्रश्न व कृती वरील परिच्छेदावर (उताऱ्यावर) आधारित आहेत:';
    } else if (/hindi|हिंदी/i.test(subject)) {
      subtitle = 'निम्नलिखित प्रश्न उपर्युक्त गद्यांश (परिच्छेद) पर आधारित हैं:';
    }

    return {
      passage: rawPassage,
      title:
        rawTitle ||
        (/marathi|मराठी/i.test(subject)
          ? 'प्र. १ (अ) पठित गद्य परिच्छेद (खालील उतारा काळजीपूर्वक वाचा आणि विचारलेल्या कृती सोडवा):'
          : /hindi|हिंदी/i.test(subject)
          ? 'प्रश्न १ (क) पठित गद्यांश (निम्नलिखित गद्यांश ध्यानपूर्वक पढ़कर प्रश्नों के उत्तर दीजिए):'
          : 'Q.1 (A) Reading Comprehension Passage (Read the paragraph carefully and answer the questions below):'),
      subtitle,
    };
  }

  // Automatic guarantee for Section A of language subjects
  if (sectionIndex === 0 && isLanguageSubject) {
    if (/marathi|मराठी/i.test(subject)) {
      return {
        title:
          'प्र. १ (अ) पठित गद्य परिच्छेद (खालील उतारा काळजीपूर्वक वाचा आणि त्यावर आधारित विचारलेल्या कृती सोडवा):',
        passage: `आपल्या मराठी भाषेत शब्दांची केवढी तरी श्रीमंती आहे! आपण दैनंदिन व्यवहारात सहजगत्या मराठी बोलतो; पण तिचे अंतर्गत सौंदर्य व सामर्थ्य आपण समजून घेतो का? शब्दात अर्थाच्या अनेक छटा लपलेल्या असतात. एकाच शब्दाचे निरनिराळ्या संदर्भात भिन्न अर्थ होतात. भाषेत वाक्प्रचारांना विशेष स्थान असते. वाक्प्रचार ही भाषेची खरी समृद्धी आहे. 'खडे फोडणे' म्हणजे दगड फोडणे नव्हे, तर दुसऱ्याला सतत दोष देणे! जर आपण शब्दांचा नेमका अर्थ समजून घेतला नाही, तर मोठा अनर्थ ओढवू शकतो. म्हणून भाषेचा योग्य अभ्यास आणि शब्दांचे सूक्ष्म अर्थ जाणून घेणे प्रत्येक विद्यार्थ्यासाठी अनिवार्य आहे.`,
        subtitle: 'खालील प्रश्न व कृती वरील परिच्छेदावर (उताऱ्यावर) आधारित आहेत:',
      };
    } else if (/hindi|हिंदी/i.test(subject)) {
      return {
        title:
          'प्रश्न १ (क) पठित / अपठित गद्यांश (निम्नलिखित गद्यांश को ध्यानपूर्वक पढ़कर उस पर आधारित प्रश्नों के उत्तर दीजिए):',
        passage: `सच्ची शिक्षा केवल किताबी ज्ञान और परीक्षा उत्तीर्ण करने तक सीमित नहीं होती, बल्कि वह मनुष्य के चरित्र और सर्वांगीण विकास का सशक्त साधन है। अनुभव की खुली पाठशाला में सीखी गई बातें जीवन के कठिन मोड़ों पर हमारा मार्गदर्शन करती हैं। बड़े भाई साहब का मानना था कि परीक्षा में अच्छे अंक प्राप्त कर लेना ही सब कुछ नहीं है; जीवन की वास्तविक समझ दुनिया को देखने, संघर्षों से जूझने और अनुभवों को आत्मसात करने से आती है। जो व्यक्ति बड़ों के त्याग और परिश्रम का सम्मान करता है, वही समाज में प्रतिष्ठा पाता है।`,
        subtitle: 'निम्नलिखित प्रश्न उपर्युक्त गद्यांश (परिच्छेद) पर आधारित हैं:',
      };
    } else {
      return {
        title:
          'Q.1 (A) Reading Comprehension Passage (Read the following passage carefully and answer the questions that follow):',
        passage: `Language is not merely a medium of daily conversation; it is the living repository of a civilization's thoughts, values, and cultural heritage. When we read literature with deep reflection, we cultivate empathy and critical inquiry. True education goes beyond memorizing textual facts; it fosters the ability to analyze perspectives and question assumptions. Cultivating thoughtful reading habits equips students to navigate an increasingly complex information landscape with clarity and moral courage.`,
        subtitle: 'Answer the following questions based directly on the passage above:',
      };
    }
  }

  return null;
}

export function generateDeterministicExam(params: {
  schoolName: string;
  title: string;
  subject: string;
  grade: string;
  pattern: PaperPattern;
  difficultyRatio: DifficultyRatio;
  syllabusTopics: string[];
  rawSyllabusText?: string;
  lessons?: ExtractedLesson[];
}): ExamPaper {
  const { schoolName, title, subject, grade, pattern, difficultyRatio, syllabusTopics, lessons } = params;

  const isLanguageSubject = /marathi|मराठी|hindi|हिंदी|english|sanskrit|संस्कृत/i.test(subject);

  // Ground topics in fetched lessons if available (only topic or chapter name, no textbook title)
  let topics: string[] = [];
  if (lessons && lessons.length > 0) {
    const selectedLessons = lessons.filter((l) => l.selected !== false);
    const activeLessons = selectedLessons.length > 0 ? selectedLessons : lessons;
    topics = activeLessons.flatMap((l) => [
      formatChapterOrTopic(l.title),
      ...(l.topics && l.topics.length > 0 ? l.topics.map((t) => formatChapterOrTopic(t)) : []),
    ]);
  } else if (syllabusTopics.length > 0) {
    topics = syllabusTopics.map((t) => formatChapterOrTopic(t));
  } else {
    topics = [
      formatChapterOrTopic(`${subject} Core Principles`),
      formatChapterOrTopic(`Fundamental Concepts and Mechanisms`),
      formatChapterOrTopic(`Problem Analysis & Analytical Skills`),
      formatChapterOrTopic(`Applications & Synthesis`),
    ];
  }

  let globalQuestionNumber = 1;
  const sections = pattern.sections.map((blueprint, secIdx) => {
    let readingPassage: string | undefined = blueprint.readingPassage;
    let passageTitle: string | undefined = blueprint.passageTitle;

    // For language papers, Section A must have an authentic reading paragraph/passage
    if (secIdx === 0 && isLanguageSubject && !readingPassage) {
      if (/marathi|मराठी/i.test(subject)) {
        passageTitle = 'पठित गद्य परिच्छेद (खालील उतारा काळजीपूर्वक वाचून त्यावर आधारित कृती सोडवा):';
        readingPassage = `आपल्या मराठी भाषेत शब्दांची केवढी तरी श्रीमंती आहे! आपण दैनंदिन व्यवहारात सहजगत्या मराठी बोलतो; पण तिचे अंतर्गत सौंदर्य व सामर्थ्य आपण समजून घेतो का? शब्दात अर्थाच्या अनेक छटा लपलेल्या असतात. एकाच शब्दाचे निरनिराळ्या संदर्भात भिन्न अर्थ होतात. भाषेत वाक्प्रचारांना विशेष स्थान असते. वाक्प्रचार ही भाषेची खरी समृद्धी आहे. 'खडे फोडणे' म्हणजे दगड फोडणे नव्हे, तर दुसऱ्याला सतत दोष देणे! जर आपण शब्दांचा नेमका अर्थ समजून घेतला नाही, तर मोठा अनर्थ ओढवू शकतो. म्हणून भाषेचा योग्य अभ्यास आणि शब्दांचे सूक्ष्म अर्थ जाणून घेणे प्रत्येक विद्यार्थ्यासाठी अनिवार्य आहे.`;
      } else if (/hindi|हिंदी/i.test(subject)) {
        passageTitle = 'पठित / अपठित गद्यांश (निम्नलिखित गद्यांश को ध्यानपूर्वक पढ़कर उस पर आधारित प्रश्नों के उत्तर दीजिए):';
        readingPassage = `सच्ची शिक्षा केवल किताबी ज्ञान और परीक्षा उत्तीर्ण करने तक सीमित नहीं होती, बल्कि वह मनुष्य के चरित्र और सर्वांगीण विकास का सशक्त साधन है। अनुभव की खुली पाठशाला में सीखी गई बातें जीवन के कठिन मोड़ों पर हमारा मार्गदर्शन करती हैं। बड़े भाई साहब का मानना था कि परीक्षा में अच्छे अंक प्राप्त कर लेना ही सब कुछ नहीं है; जीवन की वास्तविक समझ दुनिया को देखने, संघर्षों से जूझने और अनुभवों को आत्मसात करने से आती है। जो व्यक्ति बड़ों के त्याग और परिश्रम का सम्मान करता है, वही समाज में प्रतिष्ठा पाता है।`;
      } else {
        passageTitle = 'Reading Comprehension Passage (Read the following passage carefully and answer the questions that follow):';
        readingPassage = `Language is not merely a medium of daily conversation; it is the living repository of a civilization's thoughts, values, and cultural heritage. When we read literature with deep reflection, we cultivate empathy and critical inquiry. True education goes beyond memorizing textual facts; it fosters the ability to analyze perspectives and question assumptions. Cultivating thoughtful reading habits equips students to navigate an increasingly complex information landscape with clarity and moral courage.`;
      }
    }

    const questions: Question[] = [];

    for (let i = 0; i < blueprint.numberOfQuestions; i++) {
      const qNum = globalQuestionNumber++;
      const topic = topics[i % topics.length];

      // Assign difficulty according to target ratio
      let diff: 'easy' | 'medium' | 'hard' = 'medium';
      const pct = ((i + 1) / blueprint.numberOfQuestions) * 100;
      if (pct <= difficultyRatio.easy) {
        diff = 'easy';
      } else if (pct <= difficultyRatio.easy + difficultyRatio.medium) {
        diff = 'medium';
      } else {
        diff = 'hard';
      }

      // Cognitive level determination
      let cognitive: Question['cognitiveLevel'] = 'understanding';
      if (diff === 'easy') {
        cognitive = i % 2 === 0 ? 'remembering' : 'understanding';
      } else if (diff === 'medium') {
        cognitive = i % 2 === 0 ? 'applying' : 'analyzing';
      } else {
        cognitive = i % 2 === 0 ? 'evaluating' : 'creating';
      }

      const q = buildSubjectQuestion({
        qNum,
        sectionId: blueprint.id,
        type: blueprint.questionType,
        marks: blueprint.marksPerQuestion,
        difficulty: diff,
        cognitiveLevel: cognitive,
        subject,
        topic,
        grade,
        isSectionA: secIdx === 0 && isLanguageSubject,
        readingPassage,
        questionIndexInSection: i,
      });

      questions.push(q);
    }

    return {
      blueprint,
      readingPassage,
      passageTitle,
      questions,
    };
  });

  const rawExam: ExamPaper = {
    id: `exam-${Date.now()}`,
    title: title || `${subject} Examination`,
    schoolName: schoolName || 'Springfield Academy',
    subject,
    grade,
    date: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    paperPattern: pattern,
    targetDifficultyRatio: difficultyRatio,
    syllabusCovered: topics,
    extractedLessons: lessons,
    sections,
    totalMarks: pattern.totalMarks,
    createdAt: new Date().toISOString(),
    isLevelSequenced: true,
  };

  return sortExamByCognitiveLevel(rawExam);
}

export function buildSubjectQuestion(args: {
  qNum: number;
  sectionId: string;
  type: Question['type'];
  marks: number;
  difficulty: Question['difficulty'];
  cognitiveLevel: Question['cognitiveLevel'];
  subject: string;
  topic: string;
  grade: string;
  isSectionA?: boolean;
  readingPassage?: string;
  questionIndexInSection?: number;
}): Question {
  const {
    qNum,
    sectionId,
    type,
    marks,
    difficulty,
    cognitiveLevel,
    subject,
    topic,
    isSectionA,
    readingPassage,
    questionIndexInSection = 0,
  } = args;

  // Check if subject is Marathi or Hindi
  const isMarathi = /marathi|मराठी|कुमारभारती|अक्षरभारती/i.test(subject);
  const isHindi = /hindi|हिंदी|लोकभारती|स्पर्श|क्षितिज/i.test(subject);

  if (isMarathi) {
    return buildMarathiQuestion({
      qNum,
      sectionId,
      type,
      marks,
      difficulty,
      cognitiveLevel,
      subject,
      topic,
      isSectionA,
      readingPassage,
      questionIndexInSection,
    });
  }

  if (isHindi) {
    return buildHindiQuestion({
      qNum,
      sectionId,
      type,
      marks,
      difficulty,
      cognitiveLevel,
      subject,
      topic,
      isSectionA,
      readingPassage,
      questionIndexInSection,
    });
  }

  // Language Section A (e.g. English Reading Comprehension)
  if (isSectionA && readingPassage) {
    const passageQuestions = [
      {
        text: `According to the reading comprehension passage, what is the role and importance of language beyond everyday conversation?`,
        correctAnswer: `Language serves as the living repository of a civilization's thoughts, values, and cultural heritage, developing critical inquiry and empathy.`,
        expl: `Factual retrieval and understanding directly based on the opening lines of the passage.`,
        scheme: [`[${marks} Marks] Accurate answer citing cultural repository and empathy from the passage.`],
      },
      {
        text: `Based on the passage, identify two key differences between rote memorization and true education.`,
        correctAnswer: `1. Rote memorization focuses on superficial textual recall.\n2. True education fosters perspective analysis, questioning assumptions, and moral courage.`,
        expl: `Comprehension and comparison of contrasting ideas presented in the passage.`,
        scheme: [`[${Math.round(marks / 2)} Mark] First contrast point.`, `[${Math.round(marks / 2)} Mark] Second contrast point with explanation.`],
      },
      {
        text: `Find words or phrases from the passage that mean the following: (a) Storehouse / treasure trove  (b) Foster / develop.`,
        correctAnswer: `(a) Repository\n(b) Cultivate`,
        expl: `Contextual vocabulary assessment directly from the passage text.`,
        scheme: [`[${marks / 2} Mark] Correct word for (a).`, `[${marks / 2} Mark] Correct word for (b).`],
      },
      {
        text: `Personal Reflection: 'Cultivating thoughtful reading habits equips students to navigate an increasingly complex world.' Explain your perspective on this statement in 4-5 sentences with reference to the passage.`,
        correctAnswer: `1. Reflective reading develops critical discernment in an era of information overload.\n2. It sharpens empathy and enables students to evaluate varying points of view objectively.\n3. It builds moral clarity and ethical decision-making.`,
        expl: `Higher-order evaluative response connecting passage themes to real-world context.`,
        scheme: [`[${marks * 0.5} Marks] Clear alignment with passage idea.`, `[${marks * 0.5} Marks] Personal examples and fluent expression.`],
      },
    ];

    const pick = passageQuestions[questionIndexInSection % passageQuestions.length];
    return {
      id: `q-lang-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type,
      questionText: pick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      correctAnswer: pick.correctAnswer,
      detailedExplanation: pick.expl,
      markingScheme: pick.scheme,
    };
  }

  // Domain-specific realistic question banks for STEM / English / General
  if (type === 'mcq') {
    const mcqBank = [
      {
        text: `Which of the following fundamental principles best describes the behavior of ${topic}?`,
        options: [
          `Conservation of energy and equilibrium states`,
          `Linear degradation without entropy increase`,
          `Static inertia under constant external excitation`,
          `Unbounded exponential growth irrespective of system constraints`,
        ],
        correct: `Conservation of energy and equilibrium states`,
        expl: `In ${subject}, ${topic} is governed by conservation laws and thermodynamic/equilibrium constraints.`,
      },
      {
        text: `When analyzing ${topic}, what is the primary consequence of changing the operating parameter from steady-state to transient conditions?`,
        options: [
          `Rate of reaction/response shifts proportionally to gradient variations`,
          `All internal resistances instantaneously become zero`,
          `The governing differential equations collapse to simple constants`,
          `Potential difference reverses polarity without energy exchange`,
        ],
        correct: `Rate of reaction/response shifts proportionally to gradient variations`,
        expl: `Under non-steady conditions, rate of change is proportional to gradient variations.`,
      },
      {
        text: `What is the standard unit or quantitative indicator used to evaluate ${topic}?`,
        options: [
          `Rate of change per unit area per unit time (flux / transfer coefficient)`,
          `Arbitrary dimensionless parameter without physical dimensions`,
          `Logarithmic inverse variance without baseline calibration`,
          `Constant isotropic scalar invariant`,
        ],
        correct: `Rate of change per unit area per unit time (flux / transfer coefficient)`,
        expl: `Physical rate processes in ${topic} are measured per unit cross-sectional geometry per unit time.`,
      },
    ];

    const pick = mcqBank[(qNum - 1) % mcqBank.length];

    return {
      id: `q-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'mcq',
      questionText: pick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      options: pick.options,
      correctAnswer: pick.correct,
      detailedExplanation: pick.expl,
      markingScheme: [
        `[${marks} Mark] Correct option selection: "${pick.correct}".`,
      ],
    };
  }

  if (type === 'true_false') {
    return {
      id: `q-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'true_false',
      questionText: `State whether the following statement is True or False, and justify briefly:\n"${topic} follows deterministic laws and measurable principles within ${subject}."`,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      options: ['True', 'False'],
      correctAnswer: 'True',
      detailedExplanation: `Core concepts in ${topic} operate under well-established principles in ${subject}.`,
      markingScheme: [
        `[${marks} Mark] Correct identification as True${marks > 1 ? ' with brief justification' : ''}.`,
      ],
    };
  }

  if (type === 'fill_blank') {
    return {
      id: `q-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'fill_blank',
      questionText: `Fill in the blank with the most appropriate term from ${topic}:\nIn ${subject}, the core mechanism governing ${topic} is primarily characterized by _____________.`,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      correctAnswer: `Systematic equilibrium and conservation principles of ${topic}`,
      detailedExplanation: `Tests precise conceptual terminology from ${topic}.`,
      markingScheme: [
        `[${marks} Mark] Accurate key terminology filling the blank.`,
      ],
    };
  }

  if (type === 'short_answer') {
    return {
      id: `q-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'short_answer',
      questionText: `State two key principles or characteristics of ${topic} and explain their practical significance in ${subject}.`,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      correctAnswer: `1. It maintains structural and functional continuity under varying parameters.\n2. It enables predictable transformation across physical or analytical domains.`,
      detailedExplanation: `Requires understanding fundamental properties specific to ${topic} and linking them to ${subject}.`,
      markingScheme: [
        `[${Math.round(marks / 2)} Mark] Identification of core principles.`,
        `[${Math.round(marks / 2)} Mark] Concise explanation of scientific/academic significance.`,
      ],
    };
  }

  if (type === 'numerical_problem') {
    return {
      id: `q-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'numerical_problem',
      questionText: `In an investigation regarding ${topic}, an initial reading of 120 units at t = 0 increases at a uniform rate of 15 units/min over 6 minutes. Calculate the final magnitude and the percentage increase. Show complete working steps.`,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      correctAnswer: `Total Increase = 15 × 6 = 90 units; Final Magnitude = 120 + 90 = 210 units; Percentage Increase = (90 / 120) × 100% = 75.0%`,
      detailedExplanation: `Step-by-step mathematical derivation testing applied problem-solving skills.`,
      markingScheme: [
        `[1 Mark] Stating appropriate mathematical equation and substitution.`,
        `[1 Mark] Calculating net increment (90 units).`,
        `[1 Mark] Final value with units (210 units).`,
        marks > 3 ? `[1 Mark] Correct percentage increase calculation (75%).` : `[0.5 Mark] Neat presentation.`,
      ],
    };
  }

  if (type === 'case_study') {
    return {
      id: `q-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'case_study',
      questionText: `Case Study on ${topic}:\nA research team observes unexpected deviations during standard laboratory evaluation of ${topic}. While baseline parameters remained stable, environmental temperature increased by 10°C, causing an efficiency drop of 24%.\n\n(a) Identify the theoretical principle explaining this behavior.\n(b) Propose two methods to stabilize this process.\n(c) How does this concept apply in real-world school or industrial contexts?`,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: topic,
      correctAnswer: `(a) Thermal disturbance altering molecular kinetic rates.\n(b) 1. Implement insulation/heat dissipation. 2. Establish active feedback temperature regulation.\n(c) Ensures safety and reliability in engineering and domestic appliances.`,
      detailedExplanation: `Tests analytical and evaluative reasoning connecting textbook theory to real situations.`,
      markingScheme: [
        `[1 Mark] Identification of governing scientific principle.`,
        `[2 Marks] Two viable stabilization proposals.`,
        `[1 Mark] Real-world context analysis.`,
      ],
    };
  }

  // Default long answer / descriptive
  return {
    id: `q-${qNum}-${Date.now()}`,
    sectionId,
    questionNumber: qNum,
    type: 'long_answer',
    questionText: `Critically evaluate the importance of ${topic} in ${subject}. Illustrate your answer with a neat labeled diagram or schematic representation, and discuss two practical applications.`,
    marks,
    difficulty,
    cognitiveLevel,
    chapterOrTopic: topic,
    correctAnswer: `A comprehensive answer containing: 1. Core theoretical definition, 2. Neatly labeled diagram, 3. Step-by-step description, 4. Two detailed real-world applications.`,
    detailedExplanation: `Requires higher-order cognitive synthesis, clear diagrams, and precise subject terminology.`,
    markingScheme: [
      `[1.5 Marks] Clear explanation of theoretical framework.`,
      `[1.5 Marks] Neatly labeled diagram or conceptual framework.`,
      `[1 Mark] First practical application with context.`,
      `[1 Mark] Second application and comparative advantages.`,
    ],
    choiceOptionText: `OR\nDiscuss alternative methodologies used to analyze ${topic}. Compare advantages and limitations in terms of cost, precision, and feasibility.`,
  };
}

/**
 * Native Marathi question generator with authentic Devanagari terminology and board formats
 */
export function buildMarathiQuestion(args: {
  qNum: number;
  sectionId: string;
  type: Question['type'];
  marks: number;
  difficulty: Question['difficulty'];
  cognitiveLevel: Question['cognitiveLevel'];
  subject: string;
  topic: string;
  isSectionA?: boolean;
  readingPassage?: string;
  questionIndexInSection?: number;
}): Question {
  const {
    qNum,
    sectionId,
    type,
    marks,
    difficulty,
    cognitiveLevel,
    topic,
    isSectionA,
    readingPassage,
    questionIndexInSection = 0,
  } = args;

  const cleanTopic = formatChapterOrTopic(topic);
  const secLower = sectionId.toLowerCase();

  // Language Section A: Questions generated directly based on the Reading Passage
  if (isSectionA && readingPassage) {
    const marathiPassageQuestions = [
      {
        text: `उताऱ्याच्या आधारे खालील विधान पूर्ण करा:\nभाषेत वाक्प्रचारांना विशेष स्थान का असते आणि ते भाषेची काय मानले जातात?`,
        correctAnswer: `१. वाक्प्रचार ही भाषेची खरी समृद्धी आहे.\n२. वाक्प्रचारांमुळे भाषेत अर्थाच्या सूक्ष्म छटा आणि सौंदर्य प्रभावीपणे व्यक्त होते.`,
        expl: `उताऱ्यातील पहिल्या परिच्छेदातील आशयावर आधारित थेट आकलन कृती.`,
        scheme: [`[${marks} गुण] उताऱ्यातील अचूक विधानाचा संदर्भ दिल्यास पूर्ण गुण.`],
      },
      {
        text: `उताऱ्याच्या आधारे योग्य पर्याय निवडून विधान पुन्हा लिहा:\nलेखकाच्या मते शब्दांचा नेमका अर्थ समजून न घेतल्यास काय ओढवू शकते?`,
        options: [
          `मोठा अनर्थ ओढवू शकतो व गैरसमज निर्माण होतात`,
          `भाषेची प्रगती वेगाने होते`,
          `शब्दांची संख्या दुप्पट वाढते`,
          `व्याकरण नियमांमध्ये आपोआप सुधारणा होते`,
        ],
        correct: `मोठा अनर्थ ओढवू शकतो व गैरसमज निर्माण होतात`,
        expl: `उताऱ्यातील मध्यवर्ती विचारावर आधारित योग्य पर्याय निवड कृती.`,
        scheme: [`[${marks} गुण] अचूक पर्याय निवडून पूर्ण विधान लिहिल्यास पूर्ण गुण.`],
      },
      {
        text: `चौकट / आकृतीबंध पूर्ण करा:\n(१) आपल्या मराठी भाषेत असलेली गोष्ट: _____________\n(२) भाषेची खरी समृद्धी: _____________`,
        correctAnswer: `(१) शब्दांची केवढी तरी श्रीमंती\n(२) वाक्प्रचार`,
        expl: `उताऱ्यातील मूळ मजकुरावर आधारित तथ्यात्मक आकलन कृती.`,
        scheme: [
          `[${Math.round(marks / 2)} गुण] पहिल्या चौकटीत अचूक शब्द लिहिणे.`,
          `[${Math.round(marks / 2)} गुण] दुसऱ्या चौकटीत अचूक शब्द लिहिणे.`,
        ],
      },
      {
        text: `उताऱ्यातील शब्दसंपत्ती व व्याकरण कृती सोडवा:\n(अ) उताऱ्यातील पुढील शब्दांचे समानार्थी शब्द लिहा: (१) श्रीमंती  (२) अभ्यास\n(ब) 'खडे फोडणे' या वाक्प्रचाराचा उताऱ्यानुसार योग्य अर्थ सांगा.`,
        correctAnswer: `(अ) (१) श्रीमंती = समृद्धी / वैभव, (२) अभ्यास = व्यासंग / अध्ययन\n(ब) 'खडे फोडणे' = दुसऱ्याला सतत दोष देणे.`,
        expl: `उताऱ्यातील भाषिक घटकांचे आणि वाक्प्रचारांचे नेमके आकलन.`,
        scheme: [
          `[${Math.round(marks / 2)} गुण] समानार्थी शब्दांचे अचूक लेखन.`,
          `[${Math.round(marks / 2)} गुण] वाक्प्रचाराचा योग्य अर्थ.`,
        ],
      },
      {
        text: `सत्य की असत्य ते ओळखून लिहा:\n(१) 'खडे फोडणे' या वाक्प्रचाराचा शाब्दिक अर्थ दगड फोडणे असा होतो.\n(२) भाषेचा योग्य अभ्यास आणि शब्दांचे सूक्ष्म अर्थ जाणून घेणे प्रत्येक विद्यार्थ्यासाठी अनिवार्य आहे.`,
        correctAnswer: `(१) असत्य (वाक्प्रचाराचा खरा अर्थ दुसऱ्याला दोष देणे असा होतो).\n(२) सत्य.`,
        expl: `उताऱ्यातील भाषिक मूल्यांचे व संदर्भाचे मूल्यमापन.`,
        scheme: [
          `[${Math.round(marks / 2)} गुण] पहिल्या विधानाचे अचूक वर्गीकरण.`,
          `[${Math.round(marks / 2)} गुण] दुसऱ्या विधानाचे अचूक वर्गीकरण.`,
        ],
      },
      {
        text: `उताऱ्यातून शोधून विरुद्धार्थी शब्द लिहा:\n(१) दारिद्र्य × _____________\n(२) अर्थ × _____________`,
        correctAnswer: `(१) दारिद्र्य × श्रीमंती\n(२) अर्थ × अनर्थ`,
        expl: `उताऱ्यातील विरुद्धार्थी शब्दांची अचूक निवड.`,
        scheme: [
          `[${Math.round(marks / 2)} गुण] पहिल्या शब्दाचा अचूक विरुद्धार्थी शब्द.`,
          `[${Math.round(marks / 2)} गुण] दुसऱ्या शब्दाचा अचूक विरुद्धार्थी शब्द.`,
        ],
      },
      {
        text: `उताऱ्याच्या आधारे थोडक्यात उत्तर लिहा:\n'एकाच शब्दाचे निरनिराळ्या संदर्भात भिन्न अर्थ होतात' हे स्पष्ट करण्यासाठी भाषेतील दोन उदाहरणे किंवा उताऱ्यातील विचार सांगा.`,
        correctAnswer: `भाषेमध्ये शब्दांना संदर्भाचे अधिष्ठान असते. जसे 'तीर' म्हणजे नदीचा काठ किंवा बाण. उताऱ्यात सांगितल्याप्रमाणे शब्दांचा संदर्भ जाणून घेतल्याशिवाय अचूक अर्थ समजत नाही.`,
        expl: `भाषिक संदर्भाचे महत्त्व स्पष्ट करणारे विश्लेषणात्मक उत्तर.`,
        scheme: [
          `[${marks} गुण] भाषिक संदर्भाचे स्पष्टीकरण व उदाहरणांची सुसंगत मांडणी.`,
        ],
      },
      {
        text: `स्वमत विचार (अभिव्यक्ती कृती):\n'आपण शब्दांचा नेमका अर्थ समजून घेतला नाही, तर मोठा अनर्थ ओढवू शकतो.' या विधानाबाबत तुमचे मत ५ ते ६ ओळींत सोदाहरण स्पष्ट करा.`,
        correctAnswer: `१. शब्दांमध्ये विचारांची आणि भावनांची ताकद असते.\n२. संदर्भाशिवाय किंवा चुकीच्या अर्थाने शब्द वापरल्यास समाजात व नात्यात गैरसमज निर्माण होतात.\n३. योग्य शब्दयोजना विचार स्पष्ट करते व सुसंवाद घडवते.`,
        expl: `उताऱ्यातील विचाराचा विस्तार करून स्वतंत्र वैचारिक मांडणी करणे.`,
        scheme: [
          `[${marks * 0.5} गुण] उताऱ्यातील संदर्भाशी सुसंगत विचार मांडणी.`,
          `[${marks * 0.5} गुण] भाषेची शुद्धता व समर्पक उदाहरणे.`,
        ],
      },
    ];

    const pick = marathiPassageQuestions[questionIndexInSection % marathiPassageQuestions.length];
    return {
      id: `q-mar-passage-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: pick.options ? 'mcq' : type,
      questionText: pick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      options: pick.options,
      correctAnswer: pick.correctAnswer || pick.correct || '',
      detailedExplanation: pick.expl,
      markingScheme: pick.scheme,
    };
  }

  // Section B: Poetry & Rasa Grahan (पद्य विभाग)
  const isPoetrySection = secLower.includes('b') || secLower.includes('पद्य') || secLower.includes('काव्य');
  if (isPoetrySection) {
    const poetryBank = [
      {
        text: `'${cleanTopic}' या कवितेतील कवीने मांडलेली मध्यवर्ती कल्पना तुमच्या शब्दांत स्पष्ट करा.`,
        correctAnswer: `कवितेतून व्यक्त होणारा मानवी जीवनसंघर्ष, आशावाद आणि समाजातील कष्टकऱ्यांप्रती असणारी कृतज्ञता ही या कवितेची मध्यवर्ती कल्पना आहे.`,
        expl: `कवितेच्या आशयाचे आणि कवीच्या भूमिकेचे परीक्षण.`,
        scheme: [`[${Math.round(marks / 2)} गुण] मध्यवर्ती कल्पनेचा अचूक उल्लेख.`, `[${Math.round(marks / 2)} गुण] सुसंगत भाषिक मांडणी.`],
      },
      {
        text: `काव्यसौंदर्य स्पष्ट करा: '${cleanTopic}' या रचनेतील भावनिक सौंदर्य आणि रूपकांचा प्रभाव स्पष्ट करा.`,
        correctAnswer: `कवीने साध्या, सोप्या शब्दांतून जीवनाचे गहन सत्य उलगडले आहे. रूपके आणि प्रतिमा यांच्या संयोजनाने काव्य अधिक परिणामकारक झाले आहे.`,
        expl: `काव्यातील भावसौंदर्य आणि विचारसौंदर्याचे विश्लेषण.`,
        scheme: [`[${marks} गुण] काव्यपंक्तींचा संदर्भ व भावसौंदर्याची समर्पक मांडणी.`],
      },
      {
        text: `रसग्रहण: '${cleanTopic}' या कवितेतील आशावाद आणि जीवन जगण्याची जिद्द या घटकांचे रसग्रहण करा.`,
        correctAnswer: `कवितेतील दुःख विसरून उद्याच्या उज्वल भविष्याकडे पाहण्याची उमेद कवीने व्यक्त केली आहे. करुण रसातून शांत व वीर रसाकडे जाणारा प्रवास प्रत्ययास येतो.`,
        expl: `रसग्रहण नियमांनुसार आशयसौंदर्य, भाषिक वैशिष्ट्ये व विचारसौंदर्य मांडणे.`,
        scheme: [`[${marks * 0.5} गुण] आशयसौंदर्य व भावार्थ.`, `[${marks * 0.5} गुण] भाषेचे सौंदर्य व रसग्रहण.`],
      },
      {
        text: `कवितेच्या आधारे स्पष्ट करा: कवीने मानवाला कोणता प्रेरक संदेश दिला आहे?`,
        correctAnswer: `कठीण प्रसंगातही खचून न जाता धैर्याने संकटांना सामोरे जावे आणि माणुसकीची मूल्ये जपावीत हा प्रेरक संदेश दिला आहे.`,
        expl: `कवितेतील मूल्याधिष्ठित शिकवण स्पष्ट करणे.`,
        scheme: [`[${marks} गुण] संदेश व त्याचे जीवनातील महत्त्व स्पष्ट करणे.`],
      },
    ];
    const pPick = poetryBank[questionIndexInSection % poetryBank.length];
    return {
      id: `q-mar-poetry-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type,
      questionText: pPick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      correctAnswer: pPick.correctAnswer,
      detailedExplanation: pPick.expl,
      markingScheme: pPick.scheme,
    };
  }

  // Section C: Grammar & Language Study (भाषाभ्यास व व्याकरण)
  const isGrammarSection = secLower.includes('c') || secLower.includes('व्याकरण') || secLower.includes('भाषाभ्यास');
  if (isGrammarSection) {
    const grammarBank = [
      {
        text: `वाक्यप्रकार ओळखा:\n(अ) नियमित व्यायाम केल्याने आरोग्य उत्तम राहते.\n(ब) अरेरे! किती भयंकर पूर आला हा!`,
        correctAnswer: `(अ) विधानार्थी वाक्य\n(ब) उद्गारार्थी वाक्य`,
        expl: `विधानाची मांडणी व उद्गारवाचक भाव यांवरून वाक्यप्रकार ओळखणे.`,
        scheme: [`[१ गुण] विधानार्थी वाक्य अचूक ओळखणे.`, `[१ गुण] उद्गारार्थी वाक्य अचूक ओळखणे.`],
      },
      {
        text: `वाक्यरूपांतर करा:\n(अ) 'रोज सकाळी योगासने करावीत.' (अर्थ न बदलता नकारार्थी करा)\n(ब) 'आजची सकाळ फार सुंदर आहे.' (उद्गारार्थी करा)`,
        correctAnswer: `(अ) रोज सकाळी योगासने करण्यास टाळाटाळ करू नये.\n(ब) किती सुंदर आहे आजची सकाळ!`,
        expl: `अर्थ कायम ठेवून व्याकरणशुद्ध वाक्यरूपांतर करणे.`,
        scheme: [`[१ गुण] अचूक नकारार्थी रूपांतर.`, `[१ गुण] अचूक उद्गारार्थी रूपांतर.`],
      },
      {
        text: `समास ओळखून विग्रह करा:\n(अ) नवरात्र = ____________ (समासाचे नाव: ____________)\n(ब) पापपुण्य = ____________ (समासाचे नाव: ____________)`,
        correctAnswer: `(अ) नवरात्र = नऊ रात्रींचा समूह (द्विगु समास)\n(ब) पापपुण्य = पाप किंवा पुण्य (वैकल्पिक द्वंद्व समास)`,
        expl: `सामासिक शब्दांचे विग्रह व समासाचे भेद ओळखणे.`,
        scheme: [`[१ गुण] द्विगु समासाचा अचूक विग्रह व नाव.`, `[१ गुण] द्वंद्व समासाचा अचूक विग्रह व नाव.`],
      },
      {
        text: `वाक्प्रचारांचा अर्थ सांगून वाक्यात उपयोग करा:\n(अ) डोळे पाणावणे\n(ब) कणव असणे`,
        correctAnswer: `(अ) डोळे पाणावणे = गहिवरणे / डोळ्यांत अश्रू येणे. (वाक्य: शहीद जवानाच्या मातेचा सन्मान होताना सर्वांचे डोळे पाणावले.)\n(ब) कणव असणे = दया असणे. (वाक्य: संतांच्या मनात दीनांप्रती अतीव कणव असते.)`,
        expl: `वाक्प्रचारांचा अर्थ व अचूक वाक्यरचना.`,
        scheme: [`[१ गुण] दोन्ही वाक्प्रचारांचा योग्य अर्थ.`, `[१ गुण] समर्पक वाक्यात उपयोग.`],
      },
      {
        text: `शब्दसंपत्ती कृती:\n(१) 'अमृत' या शब्दाला दोन समानार्थी शब्द लिहा.\n(२) 'आदर' या शब्दाचा विरुद्धार्थी शब्द लिहा.\n(३) 'ज्याला मरण नाही असा' - शब्दसमूहाबद्दल एक शब्द लिहा.`,
        correctAnswer: `(१) सुधा, पियूष\n(२) अनादर\n(३) अमर`,
        expl: `मराठी शब्दभांडाराचे मूल्यमापन.`,
        scheme: [`[१ गुण] समानार्थी व विरुद्धार्थी शब्द.`, `[१ गुण] शब्दसमूहाबद्दल अचूक शब्द.`],
      },
      {
        text: `लेखननियम व विरामचिन्हे:\n(अ) शुद्ध शब्द ओळखा: (१) दृष्टिकोन  (२) दृष्टीकोन\n(ब) योग्य विरामचिन्हे घाला: ती म्हणाली मी उद्या नक्की शाळेत येईन`,
        correctAnswer: `(अ) दृष्टिकोन (अचूक)\n(ब) ती म्हणाली, "मी उद्या नक्की शाळेत येईन."`,
        expl: `मराठी शुद्धलेखन व विरामचिन्हांचे नियम.`,
        scheme: [`[१ गुण] शुद्ध शब्द निवड.`, `[१ गुण] स्वल्पविराम, अवतरण व पूर्णविराम योग्य देणे.`],
      },
    ];
    const gPick = grammarBank[questionIndexInSection % grammarBank.length];
    return {
      id: `q-mar-grammar-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type,
      questionText: gPick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      correctAnswer: gPick.correctAnswer,
      detailedExplanation: gPick.expl,
      markingScheme: gPick.scheme,
    };
  }

  // Section D: Applied Writing & Composition (उपयोजित लेखन)
  const isWritingSection = secLower.includes('d') || secLower.includes('उपयोजित') || secLower.includes('लेखन');
  if (isWritingSection) {
    const writingBank = [
      {
        text: `औपचारिक पत्रलेखन (कोणतेही एक):\nतुमच्या शाळेतील ग्रंथालयासाठी 'मराठी कथासंग्रह व संदर्भ ग्रंथ' मागवण्यासाठी 'ज्ञानदीप ग्रंथ भांडार, शनिवार पेठ, पुणे' यांच्या व्यवस्थापकांना मागणीपत्र लिहा.\n[किंवा]\nतुमच्या परिसरातील रस्त्यांवरील खड्ड्यांची दुरुस्ती करण्याबाबत महानगरपालिकेच्या आरोग्य/बांधकाम अधिकाऱ्यांना तक्रारपत्र लिहा.`,
        correctAnswer: `औपचारिक पत्र प्रारूप: १. दिनांक व पत्ता, २. प्रति व हुद्दा, ३. विषय व संदर्भ, ४. मुख्य आशय (पुस्तकांची यादी / खड्ड्यांचे वर्णन), ५. नम्र समारोप.`,
        expl: `पत्रलेखनाचा आराखडा, नम्र भाषाशैली आणि मुद्द्यांचे सुसंगत प्रकटीकरण.`,
        scheme: [
          `[१ गुण] दिनांक, मायना व प्रति/पत्ता.`,
          `[१ गुण] विषय व संदर्भ स्पष्टता.`,
          `[२ गुण] मुख्य विषयाचा तपशीलवार मजकूर.`,
          `[१ गुण] योग्य भाषाशैली व समारोप.`,
        ],
        choiceText: `किंवा\nतुमच्या परिसरात उघड्या कचऱ्यामुळे पसरलेल्या अस्वच्छतेबाबत महानगरपालिका आयुक्तांना तक्रारपत्र लिहा.`,
      },
      {
        text: `निबंध लेखन (प्रसंगलेखन किंवा आत्मकथन - १०० ते १२० शब्द):\n'मी झाड बोलतोय...' (आत्मकथन)\nमुद्दे: निसर्गाचे वरदान - मानवाला सावली, फळे व प्राणवायू देणे - मानवाचा स्वार्थ व वृक्षतोड - पर्यावरणाचा समतोल - मानवाला कळकळीचे आवाहन.`,
        correctAnswer: `आत्मकथन प्रारूप: प्रथमपुरुषी एकवचनी भाषा ("मी झाड बोलतोय"), बालपणापासूनची वाढ, मानवाला दिलेले निःस्वार्थ सहकार्य, कुऱ्हाडीच्या जखमा आणि शेवटी वृक्षसंवर्धनाचे आवाहन.`,
        expl: `कल्पकता, संवेदनशीलता आणि उत्कृष्ट भाषाशैलीचे प्रकटीकरण.`,
        scheme: [
          `[१ गुण] प्रभावी व भावस्पर्शी सुरुवात.`,
          `[२.५ गुण] दिलेल्या मुद्द्यांचा सुसंगत विस्तार व भावनात्मक खोली.`,
          `[१.५ गुण] भाषाशुद्धता, विरामचिन्हे व विचारप्रवर्तक शेवट.`,
        ],
        choiceText: `किंवा\nवैचारिक निबंध: 'पर्यावरण संवर्धन: काळाची गरज' या विषयावर १०० ते १२० शब्दांत विचार मांडणी करा.`,
      },
    ];
    const wPick = writingBank[questionIndexInSection % writingBank.length];
    return {
      id: `q-mar-writing-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'long_answer',
      questionText: wPick.text,
      marks,
      difficulty: 'hard',
      cognitiveLevel: 'creating',
      chapterOrTopic: cleanTopic,
      correctAnswer: wPick.correctAnswer,
      detailedExplanation: wPick.expl,
      markingScheme: wPick.scheme,
      choiceOptionText: wPick.choiceText,
    };
  }

  // Fallback for Marathi MCQ
  if (type === 'mcq') {
    const marathiMcq = [
      {
        text: `'${cleanTopic}' संदर्भात खालीलपैकी कोणता पर्याय अचूक आशय स्पष्ट करतो?`,
        options: [
          `मानवी मूल्यांची जोपासना व भाषिक सौंदर्य`,
          `केवळ काल्पनिक विचारांची मांडणी`,
          `निसर्गाकडे दुर्लक्ष करून भौतिक प्रगती`,
          `पारंपारिक रुढींचे आंधळे समर्थन`,
        ],
        correct: `मानवी मूल्यांची जोपासना व भाषिक सौंदर्य`,
        expl: `मराठी साहित्यात ${cleanTopic} द्वारे मानवी मूल्ये, संवेदनशीलता आणि भाषेचे सौंदर्य उलगडून दाखवले आहे.`,
      },
      {
        text: `खालीलपैकी 'द्विगु समास' याचे अचूक उदाहरण कोणते?`,
        options: [
          `पंचवटी (पाच वडांचा समूह)`,
          `नीलकंठ (निळा आहे कंठ ज्याचा तो)`,
          `राजवाडा (राजाचा वाडा)`,
          `अहोरात्र (दिवस आणि रात्र)`,
        ],
        correct: `पंचवटी (पाच वडांचा समूह)`,
        expl: `ज्या सामासिक शब्दातील पहिले पद संख्याविशेषण असते, त्याला द्विगु समास म्हणतात.`,
      },
      {
        text: `'कवितेतील दोन दिवस' या रचनेत कवी नारायण सुर्वे यांनी कोणाचे वास्तव चित्रण केले आहे?`,
        options: [
          `कष्टकरी कामगार वर्गाचे जीवनवास्तव`,
          `श्रीमंत सरंजामी वर्गाची जीवनशैली`,
          `केवळ निसर्गातील ऋतूचक्र`,
          `ऐतिहासिक युद्धांचे वर्णन`,
        ],
        correct: `कष्टकरी कामगार वर्गाचे जीवनवास्तव`,
        expl: `नारायण सुर्वे यांनी कामगार व सर्वसामान्य माणसांच्या संघर्षमय जगण्याचे वास्तव मांडले आहे.`,
      },
    ];

    const pick = marathiMcq[(qNum - 1) % marathiMcq.length];

    return {
      id: `q-mar-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'mcq',
      questionText: pick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      options: pick.options,
      correctAnswer: pick.correct,
      detailedExplanation: pick.expl,
      markingScheme: [`[${marks} गुण] योग्य पर्याय निवडल्यास पूर्ण गुण.`],
    };
  }

  // Fallback Marathi Short Answer
  return {
    id: `q-mar-${qNum}-${Date.now()}`,
    sectionId,
    questionNumber: qNum,
    type: 'short_answer',
    questionText: `'${cleanTopic}' या घटकाच्या आधारे खालील कृती सोडवा: पाठातील प्रमुख विचारांचे किंवा मूल्यांचे दोन गुणविशेष स्पष्ट करा.`,
    marks,
    difficulty,
    cognitiveLevel,
    chapterOrTopic: cleanTopic,
    correctAnswer: `१. संवेदनशीलता आणि इतरांप्रती असणारी कणव.\n२. कठीण प्रसंगातही टिकून राहणारा आशावाद आणि नम्रता.`,
    detailedExplanation: `विद्यार्थ्याने पाठाच्या संदर्भासह नेमके दोन गुणविशेष सोदाहरण मांडणे अपेक्षित आहे.`,
    markingScheme: [
      `[${Math.round(marks / 2)} गुण] पहिल्या गुणविशेषाचे स्पष्टीकरण.`,
      `[${Math.round(marks / 2)} गुण] दुसऱ्या गुणविशेषाचे स्पष्टीकरण व सुयोग्य भाषा.`,
    ],
  };
}

/**
 * Native Hindi question generator with authentic Devanagari terminology and CBSE formats
 */
export function buildHindiQuestion(args: {
  qNum: number;
  sectionId: string;
  type: Question['type'];
  marks: number;
  difficulty: Question['difficulty'];
  cognitiveLevel: Question['cognitiveLevel'];
  subject: string;
  topic: string;
  isSectionA?: boolean;
  readingPassage?: string;
  questionIndexInSection?: number;
}): Question {
  const {
    qNum,
    sectionId,
    type,
    marks,
    difficulty,
    cognitiveLevel,
    topic,
    isSectionA,
    readingPassage,
    questionIndexInSection = 0,
  } = args;

  const cleanTopic = formatChapterOrTopic(topic);
  const secLower = sectionId.toLowerCase();

  // Language Section A: Questions generated directly based on the Reading Passage
  if (isSectionA && readingPassage) {
    const hindiPassageQuestions = [
      {
        text: `गद्यांश के अनुसार सच्ची शिक्षा का वास्तविक स्वरूप क्या है और वह मनुष्य के जीवन को कैसे दिशा देती है?`,
        correctAnswer: `सच्ची शिक्षा केवल किताबी ज्ञान और परीक्षा उत्तीर्ण करने तक सीमित नहीं है, बल्कि वह मनुष्य के चरित्र निर्माण और सर्वांगीण विकास का सशक्त साधन है।`,
        expl: `गद्यांश की प्रारंभिक पंक्तियों पर आधारित सीधा तथ्यात्मक बोध प्रश्न.`,
        scheme: [`[${marks} अंक] गद्यांश के संदर्भ में चरित्र निर्माण व सर्वांगीण विकास का उल्लेख.`],
      },
      {
        text: `गद्यांश के आधार पर सर्वाधिक उपयुक्त विकल्प चुनकर लिखिए:\nबड़े भाई साहब के अनुसार जीवन की वास्तविक समझ किससे आती है?`,
        options: [
          `दुनिया को देखने, संघर्षों से जूझने और अनुभवों को आत्मसात करने से`,
          `केवल परीक्षा में अव्वल अंक प्राप्त करने से`,
          `किताबों को रटकर उत्तर लिखने से`,
          `कक्षा में लगातार प्रथम आने से`,
        ],
        correct: `दुनिया को देखने, संघर्षों से जूझने और अनुभवों को आत्मसात करने से`,
        expl: `गद्यांश में उल्लिखित बड़े भाई साहब के जीवन दर्शन और अनुभव की महत्ता पर आधारित.`,
        scheme: [`[${marks} अंक] सही विकल्प के चयन पर पूर्ण अंक.`],
      },
      {
        text: `रिक्त स्थान की पूर्ति गद्यांश के आधार पर कीजिए:\n(क) अनुभव की खुली पाठशाला मनुष्य को जीवन के _____________ मोड़ों पर मार्गदर्शन करती है।\n(ख) समाज में प्रतिष्ठा पाने के लिए बड़ों के त्याग और _____________ का सम्मान आवश्यक है।`,
        correctAnswer: `(क) कठिन\n(ख) परिश्रम`,
        expl: `गद्यांश के मूल शब्दों और संदर्भ पर आधारित तथ्यात्मक पूर्ति.`,
        scheme: [`[${Math.round(marks / 2)} अंक] पहले रिक्त स्थान की सही पूर्ति.`, `[${Math.round(marks / 2)} अंक] दूसरे रिक्त स्थान की सही पूर्ति.`],
      },
      {
        text: `गद्यांश पर आधारित भाषा-बोध एवं शब्द-संपदा:\n(क) 'प्रतिष्ठा' शब्द का उचित पर्यायवाची शब्द लिखिए.\n(ख) गद्यांश में से 'अनुभव' शब्द का विच्छेद कर उपसर्ग व मूल शब्द अलग कीजिए.`,
        correctAnswer: `(क) प्रतिष्ठा = सम्मान / आदर / मान\n(ख) अनुभव = 'अनु' (उपसर्ग) + 'भव' (मूल शब्द)`,
        expl: `गद्यांश में प्रयुक्त शब्दों के अर्थ एवं व्याकरणिक संरचना का परीक्षण.`,
        scheme: [
          `[${Math.round(marks / 2)} अंक] सही पर्यायवाची शब्द.`,
          `[${Math.round(marks / 2)} अंक] सही उपसर्ग व मूल शब्द विभाजन.`,
        ],
      },
      {
        text: `सत्य / असत्य कथन पहचानिए:\n(१) परीक्षा में अच्छे अंक पाना ही जीवन की एकमात्र वास्तविक समझ है।\n(२) अनुभव की खुली पाठशाला में सीखी गई बातें मनुष्य का मार्गदर्शन करती हैं।`,
        correctAnswer: `(१) असत्य\n(२) सत्य`,
        expl: `गद्यांश के वैचारिक संदेश की सटीक समझ.`,
        scheme: [`[${Math.round(marks / 2)} अंक] पहले कथन का सही निर्धारण.`, `[${Math.round(marks / 2)} अंक] दूसरे कथन का सही निर्धारण.`],
      },
      {
        text: `गद्यांश में से विलोम शब्द ढूँढकर लिखिए:\n(क) संकीर्ण विकास × _____________\n(ख) सरल मोड़ × _____________`,
        correctAnswer: `(क) सर्वांगीण विकास\n(ख) कठिन मोड़`,
        expl: `गद्यांश आधारित विलोम शब्द चयन.`,
        scheme: [`[${Math.round(marks / 2)} अंक] पहले विलोम शब्द का सही उत्तर.`, `[${Math.round(marks / 2)} अंक] दूसरे विलोम शब्द का सही उत्तर.`],
      },
      {
        text: `लघु उत्तरीय प्रश्न: गद्यांश के आधार पर बताइए कि केवल किताबी ज्ञान और जीवन के व्यावहारिक अनुभव में क्या अंतर है?`,
        correctAnswer: `किताबी ज्ञान सैद्धांतिक समझ और अंक दिलाता है, जबकि व्यावहारिक अनुभव वास्तविक चुनौतियों से लड़ना, सही निर्णय लेना और जीवन को सफल बनाना सिखाता है।`,
        expl: `गद्यांश के केंद्रीय विचार की तुलनात्मक समझ.`,
        scheme: [`[${marks} अंक] किताबी ज्ञान बनाम व्यावहारिक अनुभव का स्पष्ट अंतर.`],
      },
      {
        text: `रचनात्मक चिंतन (उच्च स्तरीय विचार):\n'अनुभव की खुली पाठशाला में सीखी गई बातें जीवन के कठिन मोड़ों पर मार्गदर्शन करती हैं।' गद्यांश के संदर्भ में अपने विचार ५०-६० शब्दों में लिखिए.`,
        correctAnswer: `१. सैद्धांतिक ज्ञान की तुलना में व्यावहारिक अनुभव जीवन की जटिलताओं को सुलझाने में अधिक सहायक होता है.\n२. संघर्ष और ठोकरें इंसान को विवेकशील और संवेदनशील बनाती हैं.\n३. बड़ों के त्याग और अनुभवों का सम्मान समाज में गरिमा दिलाता है.`,
        expl: `गद्यांश के केंद्रीय भाव को व्यावहारिक जीवन से जोड़कर विचार-प्रवाह का मूल्यांकन.`,
        scheme: [
          `[${marks * 0.5} अंक] गद्यांश के केंद्रीय विचार से संगति.`,
          `[${marks * 0.5} अंक] मौलिक चिंतन एवं सटीक भाषिक अभिव्यक्ति.`,
        ],
      },
    ];

    const pick = hindiPassageQuestions[questionIndexInSection % hindiPassageQuestions.length];
    return {
      id: `q-hin-passage-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: pick.options ? 'mcq' : type,
      questionText: pick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      options: pick.options,
      correctAnswer: pick.correctAnswer || pick.correct || '',
      detailedExplanation: pick.expl,
      markingScheme: pick.scheme,
    };
  }

  // Section B / C: Hindi Grammar (व्यावहारिक व्याकरण)
  const isGrammar = secLower.includes('ख') || secLower.includes('व्याकरण') || secLower.includes('grammar');
  if (isGrammar) {
    const hindiGrammar = [
      {
        text: `रचना के आधार पर वाक्य भेद पहचानिए और रूपांतरण कीजिए:\n(क) 'जब वर्षा हुई, तब मोर नाचने लगे।' (वाक्य भेद बताइए)\n(ख) 'परिश्रमी व्यक्ति सदैव सफल होता है।' (मिश्र वाक्य में बदलिए)`,
        correctAnswer: `(क) मिश्र वाक्य (जब-तब से जुड़ा उपवाक्य)\n(ख) जो व्यक्ति परिश्रमी होता है, वह सदैव सफल होता है।`,
        expl: `रचना के आधार पर सरल, संयुक्त और मिश्र वाक्य की पहचान व रूपांतरण.`,
        scheme: [`[१ अंक] सही वाक्य भेद पहचानना.`, `[१ अंक] सही मिश्र वाक्य रूपांतरण.`],
      },
      {
        text: `समास विग्रह करके भेद का नाम लिखिए:\n(क) गजानन = _____________ (समास भेद: _____________)\n(ख) यथाशक्ति = _____________ (समास भेद: _____________)`,
        correctAnswer: `(क) गज के समान आनन है जिसका - अर्थात् गणेश (बहुव्रीहि समास)\n(ख) शक्ति के अनुसार (अव्ययीभाव समास)`,
        expl: `समास विग्रह एवं भेद निर्धारण.`,
        scheme: [`[१ अंक] बहुव्रीहि समास का सही विग्रह व नाम.`, `[१ अंक] अव्ययीभाव समास का सही विग्रह व नाम.`],
      },
      {
        text: `पद परिचय दीजिए: 'रोहन प्रतिदिन विद्यालय जाता है।'\nरेखांकित पद 'प्रतिदिन' का व्याकरणिक परिचय लिखिए.`,
        correctAnswer: `'प्रतिदिन': कालवाचक क्रियाविशेषण, 'जाता है' क्रिया की विशेषता बता रहा है।`,
        expl: `पद परिचय के अंतर्गत भेद, उपभेद और संबंध की पहचान.`,
        scheme: [`[१ अंक] कालवाचक क्रियाविशेषण की पहचान.`, `[१ अंक] क्रिया से संबंध स्पष्ट करना.`],
      },
      {
        text: `मुहावरे का अर्थ लिखकर वाक्य में प्रयोग कीजिए:\n(क) आँखों में धूल झोंकना\n(ख) अँगूठा दिखाना`,
        correctAnswer: `(क) आँखों में धूल झोंकना = धोखा देना। (वाक्य: चोर पुलिस की आँखों में धूल झोंककर भाग गया।)\n(ख) अँगूठा दिखाना = समय पर मना कर देना। (वाक्य: मित्र ने परीक्षा के समय पुस्तक देने से अँगूठा दिखा दिया।)`,
        expl: `मुहावरे का सटीक अर्थ एवं अर्थपूर्ण वाक्य प्रयोग.`,
        scheme: [`[१ अंक] दोनों मुहावरों का सही अर्थ.`, `[१ अंक] सार्थक वाक्य प्रयोग.`],
      },
    ];
    const gPick = hindiGrammar[questionIndexInSection % hindiGrammar.length];
    return {
      id: `q-hin-grammar-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type,
      questionText: gPick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      correctAnswer: gPick.correctAnswer,
      detailedExplanation: gPick.expl,
      markingScheme: gPick.scheme,
    };
  }

  // Section D: Creative Writing (रचनात्मक लेखन)
  const isWriting = secLower.includes('घ') || secLower.includes('रचनात्मक') || secLower.includes('लेखन');
  if (isWriting) {
    const hindiWriting = [
      {
        text: `औपचारिक पत्र लेखन:\nअपने क्षेत्र में अनियमित जलापूर्ति की समस्या की ओर ध्यान आकर्षित करते हुए नगर निगम के जलकल अधिकारी को शिकायती पत्र लिखिए। (८०-१०० शब्द)`,
        correctAnswer: `पत्र प्रारूप: सेवा में / जलकल अधिकारी, विषय, महोदय, समस्या का विस्तृत वर्णन, समाधान की प्रार्थना, भवदीय व संपर्क जानकारी.`,
        expl: `औपचारिक पत्र का मानक प्रारूप, भाषा की शिष्टता और विषय की स्पष्टता.`,
        scheme: [
          `[१ अंक] प्रारूप (प्रारंभ व अंत).`,
          `[२.५ अंक] विषयवस्तु एवं समस्याओं का विवरण.`,
          `[१.५ अंक] भाषा की शुद्धता व विरामचिह्न.`,
        ],
        choiceText: `अथवा\nविद्यालय में खेल सुविधाओं के विस्तार हेतु प्रधानाचार्य जी को प्रार्थना पत्र लिखिए।`,
      },
      {
        text: `अनुच्छेद लेखन:\n'डिजिटल भारत: प्रगति और चुनौतियाँ' विषय पर दिए गए संकेत बिंदुओं के आधार पर १००-१२० शब्दों में सारगर्भित अनुच्छेद लिखिए:\nसंकेत बिंदु: भूमिका - दैनिक जीवन में डिजिटल तकनीक - लाभ एवं सुविधाएँ - साइबर सुरक्षा की चुनौतियाँ - निष्कर्ष.`,
        correctAnswer: `अनुच्छेद संरचना: प्रभावशाली भूमिका, संकेत बिंदुओं का क्रमबद्ध विस्तार, समसामयिक उदाहरण एवं सकारात्मक निष्कर्ष.`,
        expl: `दिए गए बिंदुओं पर तार्किक विचार-प्रवाह और प्रभावशाली भाषा.`,
        scheme: [
          `[१ अंक] विषय प्रवेश एवं भूमिका.`,
          `[२.५ अंक] संकेत बिंदुओं का सुसंगत विस्तार.`,
          `[१.५ अंक] भाषा-शैली एवं निष्कर्ष.`,
        ],
      },
    ];
    const wPick = hindiWriting[questionIndexInSection % hindiWriting.length];
    return {
      id: `q-hin-writing-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'long_answer',
      questionText: wPick.text,
      marks,
      difficulty: 'hard',
      cognitiveLevel: 'creating',
      chapterOrTopic: cleanTopic,
      correctAnswer: wPick.correctAnswer,
      detailedExplanation: wPick.expl,
      markingScheme: wPick.scheme,
      choiceOptionText: wPick.choiceText,
    };
  }

  // Fallback Hindi MCQ
  if (type === 'mcq') {
    const hindiMcq = [
      {
        text: `'${cleanTopic}' के आधार पर बताइए कि रचनाकार का मुख्य उद्देश्य क्या है?`,
        options: [
          `मानवीय संवेदनाओं और नैतिक मूल्यों को उजागर करना`,
          `केवल काल्पनिक कथा का विस्तार करना`,
          `पुरातन कुरीतियों का समर्थन करना`,
          `कठिन शब्दों का अनावश्यक प्रयोग करना`,
        ],
        correct: `मानवीय संवेदनाओं और नैतिक मूल्यों को उजागर करना`,
        expl: `पाठ में लेखक ने जीवन मूल्यों, त्याग और मानवीय संवेदनाओं को केंद्र में रखा है.`,
      },
      {
        text: `रचना के आधार पर 'जब वर्षा हुई, तब किसान प्रसन्न हो गए' किस प्रकार का वाक्य है?`,
        options: [
          `मिश्र वाक्य`,
          `सरल वाक्य`,
          `संयुक्त वाक्य`,
          `आज्ञावाचक वाक्य`,
        ],
        correct: `मिश्र वाक्य`,
        expl: `जिस वाक्य में एक मुख्य उपवाक्य और एक आश्रित उपवाक्य 'जब-तब' से जुड़े हों, वह मिश्र वाक्य होता है.`,
      },
      {
        text: `'कबीर की साखी' के अनुसार 'मीठी वाणी' बोलने से क्या प्रभाव पड़ता है?`,
        options: [
          `मन का आपा (अहंकार) खोता है और औरों को सुख प्राप्त होता है`,
          `केवल बोलने वाले की प्रशंसा होती है`,
          `श्रोता मौन हो जाता है`,
          `भौतिक लाभ प्राप्त होता है`,
        ],
        correct: `मन का आपा (अहंकार) खोता है और औरों को सुख प्राप्त होता है`,
        expl: `कबीरदास जी के अनुसार मीठी वाणी से स्वयं का तन शीतल होता है और दूसरों को भी सुख मिलता है.`,
      },
    ];

    const pick = hindiMcq[(qNum - 1) % hindiMcq.length];

    return {
      id: `q-hin-${qNum}-${Date.now()}`,
      sectionId,
      questionNumber: qNum,
      type: 'mcq',
      questionText: pick.text,
      marks,
      difficulty,
      cognitiveLevel,
      chapterOrTopic: cleanTopic,
      options: pick.options,
      correctAnswer: pick.correct,
      detailedExplanation: pick.expl,
      markingScheme: [`[${marks} अंक] सही विकल्प के चयन पर पूर्ण अंक.`],
    };
  }

  // Default Hindi Short Answer
  return {
    id: `q-hin-${qNum}-${Date.now()}`,
    sectionId,
    questionNumber: qNum,
    type: 'short_answer',
    questionText: `'${cleanTopic}' के संदर्भ में स्पष्ट कीजिए: पाठ के मुख्य पात्र की स्थिति और उसके मानवीय दृष्टिकोण का संक्षिप्त विश्लेषण कीजिए. (३०-४० शब्द)`,
    marks,
    difficulty,
    cognitiveLevel,
    chapterOrTopic: cleanTopic,
    correctAnswer: `१. कर्तव्यबोध और जिम्मेदारी का तीव्र अहसास.\n२. आंतरिक संघर्ष एवं आत्मसंयम का आदर्श प्रदर्शन.`,
    detailedExplanation: `विद्यार्थी से पात्र के अंतर्मन और व्यवहारिक दृष्टिकोण का संतुलित विश्लेषण अपेक्षित है.`,
    markingScheme: [
      `[${Math.round(marks / 2)} अंक] स्थिति व अंतर्द्वंद्व का सही उल्लेख.`,
      `[${Math.round(marks / 2)} अंक] संतुलित भाषिक अभिव्यक्ति एवं व्याकरण शुद्धता.`,
    ],
  };
}


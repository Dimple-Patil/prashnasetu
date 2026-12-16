import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Layers,
  Plus,
  Trash2,
  Clock,
  Award,
  AlertCircle,
  CheckCircle,
  GraduationCap,
  FileSpreadsheet,
  Settings,
  HelpCircle,
  UserCheck,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Lock,
  Landmark,
  Upload,
  Loader2,
  FileText,
} from 'lucide-react';
import {
  DifficultyRatio,
  ExamPaper,
  ExamType,
  PaperPattern,
  QuestionType,
  SectionBlueprint,
  TeacherProfile,
  COGNITIVE_LEVEL_METADATA,
  OverallDifficultyTier,
  ExtractedLesson,
  SubjectPaperPattern,
} from '../types/exam';
import { UserProfile } from '../types/auth';
import { PRESET_PATTERNS, CuratedSyllabus, CURATED_SYLLABI } from '../data/presets';
import { calculateTotalMarks, formatDuration, validatePaperPattern } from '../utils/examEngine';
import { findOfficialPatternInList, normalizeSubjectKey } from '../utils/schoolDatabase';
import { extractLessonsFromTextOrSubject } from '../utils/lessonExtractor';
import { SyllabusSelector } from './SyllabusSelector';
import { DifficultyController } from './DifficultyController';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';
import {
  SCHOOL_SUBJECTS,
  MARATHI_SYLLABUS,
  HINDI_SYLLABUS,
} from '../data/schoolCurriculumPresets';
import {
  SubjectIconBadge,
  getSubjectVisualConfig,
  SUBJECT_VISUALS,
  SubjectKey,
} from './SubjectIcon';
import { BloomTaxonomyHelpModal } from './BloomTaxonomyHelpModal';

interface BlueprintStudioProps {
  onGenerateExam: (params: {
    schoolName: string;
    title: string;
    subject: string;
    grade: string;
    pattern: PaperPattern;
    difficultyRatio: DifficultyRatio;
    difficultyTier?: OverallDifficultyTier;
    syllabusText: string;
    syllabusTopics: string[];
    lessons?: ExtractedLesson[];
    pdfBase64?: string;
    officialPattern?: SubjectPaperPattern | null;
  }) => Promise<void>;
  isGenerating: boolean;
  generationStep: string;
  currentTeacher?: TeacherProfile | null;
  currentUser?: UserProfile | null;
  subjectPatterns?: SubjectPaperPattern[];
  onNavigateToPatternManager?: () => void;
  onOpenAuthModal?: () => void;
  initialSubjectPreset?: string;
}

const QUESTION_TYPE_READONLY_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple Choice (MCQ)',
  short_answer: 'Short Answer',
  long_answer: 'Long Answer / Essay',
  numerical_problem: 'Numerical / Working',
  case_study: 'Case Study / Source-based',
  true_false: 'True / False',
  fill_blank: 'Fill in the Blanks',
};

export const BlueprintStudio: React.FC<BlueprintStudioProps> = ({
  onGenerateExam,
  isGenerating,
  generationStep,
  currentTeacher,
  currentUser,
  subjectPatterns = [],
  onNavigateToPatternManager,
  onOpenAuthModal,
  initialSubjectPreset,
}) => {
  // Exam basic info — prioritize preset, then assigned subject for Teacher/HOD
  const initialSub =
    initialSubjectPreset ||
    currentUser?.department ||
    currentTeacher?.subject ||
    'मराठी (Marathi Kumarbharati)';
  const initialOfficial = findOfficialPatternInList(initialSub, subjectPatterns);

  const [schoolName, setSchoolName] = useState(
    currentUser?.schoolName ||
      currentTeacher?.schoolName ||
      'आदर्श माध्यमिक विद्यालय (Adarsh High School)'
  );
  const [examTitle, setExamTitle] = useState(
    initialOfficial?.pattern.name || 'सत्र परीक्षा व कृतिपत्रिका (2026-27)'
  );
  const [subject, setSubject] = useState(initialSub);
  const [grade, setGrade] = useState(
    initialOfficial?.grade && initialOfficial.grade !== 'All Grades'
      ? initialOfficial.grade
      : 'इयत्ता १० वी (Grade 10)'
  );
  const [examType, setExamType] = useState<ExamType>(
    initialOfficial?.pattern.examType || 'midterm_exam'
  );

  // Paper Pattern state (automatically prefers Official Pattern set by Principal / VP)
  const [activePattern, setActivePattern] = useState<PaperPattern>(() => {
    if (initialOfficial) {
      return initialOfficial.pattern;
    }
    if (initialSub.toLowerCase().includes('marathi') || initialSub.includes('मराठी')) {
      return PRESET_PATTERNS[0];
    }
    return PRESET_PATTERNS[1] || PRESET_PATTERNS[0];
  });

  // Official subject pattern lookup & RBAC lock state
  const matchedOfficialPattern = findOfficialPatternInList(subject, subjectPatterns);
  const isTeacher = currentUser?.role === 'teacher';
  const canManagePatterns =
    currentUser?.role === 'principal' || currentUser?.role === 'vice_principal';
  const assignedSubjectKey = currentUser?.department
    ? normalizeSubjectKey(currentUser.department)
    : null;
  const isLockedOfficialFormat = Boolean(isTeacher && matchedOfficialPattern);

  // Direct paper pattern upload state (when editable)
  const patternFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingPattern, setIsUploadingPattern] = useState(false);
  const [uploadedPatternFileName, setUploadedPatternFileName] = useState<string | null>(null);
  const [patternUploadError, setPatternUploadError] = useState<string | null>(null);

  const handleUploadPatternFile = async (file: File) => {
    setPatternUploadError(null);
    setIsUploadingPattern(true);
    try {
      const lowerName = file.name.toLowerCase();
      const isTextLike =
        file.type.startsWith('text/') ||
        file.type === 'application/json' ||
        lowerName.endsWith('.txt') ||
        lowerName.endsWith('.md') ||
        lowerName.endsWith('.json');

      const payload: Record<string, any> = {
        subjectName: subject || 'Subject',
        fileName: file.name,
        mimeType: file.type || (isTextLike ? 'text/plain' : 'application/pdf'),
      };

      if (isTextLike) {
        payload.rawText = await file.text();
      } else {
        payload.fileBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const res = String(reader.result || '');
            const idx = res.indexOf(',');
            resolve(idx >= 0 ? res.slice(idx + 1) : res);
          };
          reader.onerror = () => reject(new Error('Could not read file.'));
          reader.readAsDataURL(file);
        });
      }

      const response = await fetch('/api/parse-paper-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.pattern) {
        throw new Error(data.error || 'Could not extract sections from the uploaded paper pattern.');
      }

      setActivePattern(data.pattern);
      setExamType(data.pattern.examType || 'midterm_exam');
      if (data.grade) setGrade(data.grade);
      setUploadedPatternFileName(file.name);
    } catch (err: any) {
      setPatternUploadError(err?.message || 'Failed to parse uploaded paper pattern.');
    } finally {
      setIsUploadingPattern(false);
      if (patternFileInputRef.current) {
        patternFileInputRef.current.value = '';
      }
    }
  };

  // Syllabus & Textbook State
  const [selectedCuratedId, setSelectedCuratedId] = useState<string>(() => {
    if (initialSub.toLowerCase().includes('marathi') || initialSub.includes('मराठी')) {
      return 'marathi-g10';
    }
    if (initialSub.toLowerCase().includes('hindi') || initialSub.includes('हिंदी')) {
      return 'hindi-g10';
    }
    return CURATED_SYLLABI[0].id;
  });

  const [selectedTopics, setSelectedTopics] = useState<string[]>(
    CURATED_SYLLABI[0].chapters.flatMap((c) => c.topics).slice(0, 8)
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [uploadedPdfBase64, setUploadedPdfBase64] = useState<string | undefined>(undefined);
  const [rawSyllabusText, setRawSyllabusText] = useState<string>(
    CURATED_SYLLABI[0].sampleTextbookExcerpt
  );

  // Extracted lessons from textbook/syllabus
  const [extractedLessons, setExtractedLessons] = useState<ExtractedLesson[]>(() => {
    return extractLessonsFromTextOrSubject({
      text: CURATED_SYLLABI[0].sampleTextbookExcerpt,
      subject: initialSubjectPreset || 'मराठी (Marathi Kumarbharati)',
      grade: 'इयत्ता १० वी (Grade 10)',
    });
  });

  // Difficulty & Cognitive Rigor State
  const [difficultyTier, setDifficultyTier] = useState<OverallDifficultyTier>('medium');
  const [difficultyRatio, setDifficultyRatio] = useState<DifficultyRatio>({
    easy: 35,
    medium: 45,
    hard: 20,
  });

  const [isBloomHelpOpen, setIsBloomHelpOpen] = useState(false);

  // Pattern Preset Switching
  const handleSelectPatternPreset = (preset: PaperPattern) => {
    setActivePattern({ ...preset });
    setExamType(preset.examType);
    if (preset.examType === 'unit_test') {
      setExamTitle('Unit Test 2 (School Assessment)');
    } else if (preset.examType === 'semester_exam') {
      setExamTitle('Semester Final Examination (2026-27)');
    } else if (preset.examType === 'practice_quiz') {
      setExamTitle('Diagnostic Practice Quiz');
    } else {
      setExamTitle('Mid-Term Assessment / सत्र परीक्षा (2026-27)');
    }
  };

  const handleApplyBloomGuideRatio = (ratio: DifficultyRatio, newExamType?: ExamType) => {
    setDifficultyRatio(ratio);
    if (newExamType) {
      const match = PRESET_PATTERNS.find((p) => p.examType === newExamType);
      if (match) {
        handleSelectPatternPreset(match);
      }
    }
  };

  // Curated Syllabus Switching
  const handleSelectCuratedSyllabus = (curated: CuratedSyllabus) => {
    setSelectedCuratedId(curated.id);
    setSubject(curated.subject);
    setGrade(curated.grade);
    setSelectedTopics(curated.chapters.flatMap((c) => c.topics).slice(0, 8));
    setRawSyllabusText(curated.sampleTextbookExcerpt);
    setUploadedFileName(null);
    setUploadedPdfBase64(undefined);
    setExtractedLessons(
      extractLessonsFromTextOrSubject({
        text: curated.sampleTextbookExcerpt,
        subject: curated.subject,
        grade: curated.grade,
      })
    );

    // Prefer official Principal/VP paper pattern if defined for this subject
    const officialForCurated = findOfficialPatternInList(curated.subject, subjectPatterns);
    if (officialForCurated) {
      setActivePattern(officialForCurated.pattern);
      setExamType(officialForCurated.pattern.examType);
      if (officialForCurated.grade && officialForCurated.grade !== 'All Grades') {
        setGrade(officialForCurated.grade);
      }
      return;
    }

    // Auto-align paper pattern to subject archetype
    if (curated.id === 'marathi-g10' || curated.subject.includes('मराठी') || curated.subject.toLowerCase().includes('marathi')) {
      setActivePattern(PRESET_PATTERNS[0]);
    } else {
      const subKey = curated.subject.toLowerCase().includes('hindi') || curated.subject.includes('हिंदी')
        ? 'hindi'
        : curated.subject.toLowerCase().includes('math')
        ? 'mathematics'
        : curated.subject.toLowerCase().includes('sci')
        ? 'science'
        : 'general';
      const visual = SUBJECT_VISUALS[subKey as SubjectKey];
      if (visual && visual.archetypeSections) {
        const newSections: SectionBlueprint[] = visual.archetypeSections.map((s, idx) => ({
          id: `sec-${subKey}-${idx + 1}-${Date.now()}`,
          title: s.title,
          instruction: s.instruction,
          questionType: (s.questionType === 'multiple_choice' ? 'mcq' : s.questionType === 'fill_in_blank' ? 'fill_blank' : s.questionType) as QuestionType,
          marksPerQuestion: s.marksPerQuestion,
          numberOfQuestions: s.numberOfQuestions,
          totalSectionMarks: s.totalSectionMarks,
        }));
        const total = calculateTotalMarks(newSections);
        setActivePattern({
          id: `pattern-${subKey}-40`,
          name: `${visual.shortLabel} Pattern (${total} Marks)`,
          examType: 'midterm_exam',
          totalMarks: total,
          durationMinutes: 90,
          generalInstructions: [
            `All questions are compulsory.`,
            `Follow official subject board conventions and neat presentation.`,
          ],
          sections: newSections,
        });
      }
    }
  };

  // Sync when teacher/user or assigned subject changes
  useEffect(() => {
    if (currentUser) {
      if (currentUser.schoolName) {
        setSchoolName(currentUser.schoolName);
      }
      if (!initialSubjectPreset && currentUser.role === 'teacher' && currentUser.department) {
        setSubject(currentUser.department);
      }
    } else if (currentTeacher) {
      setSchoolName(currentTeacher.schoolName);
      if (!initialSubjectPreset && currentTeacher.subject) {
        setSubject(currentTeacher.subject);
      }
    }
  }, [currentUser, currentTeacher, initialSubjectPreset]);

  // Automatically sync activePattern whenever Principal/VP official pattern exists for the selected subject
  useEffect(() => {
    if (matchedOfficialPattern) {
      setActivePattern(matchedOfficialPattern.pattern);
      setExamType(matchedOfficialPattern.pattern.examType);
      if (
        matchedOfficialPattern.grade &&
        matchedOfficialPattern.grade !== 'All Grades'
      ) {
        setGrade(matchedOfficialPattern.grade);
      }
    }
  }, [
    matchedOfficialPattern?.id,
    matchedOfficialPattern?.updatedAt,
    subject,
  ]);

  useEffect(() => {
    if (initialSubjectPreset) {
      setSubject(initialSubjectPreset);
      if (initialSubjectPreset.includes('मराठी') || initialSubjectPreset.toLowerCase().includes('marathi')) {
        handleSelectCuratedSyllabus(MARATHI_SYLLABUS);
        setExamTitle('मराठी कुमारभारती - प्रथम घटक चाचणी व कृतिपत्रिका');
        setGrade('इयत्ता १० वी (SSC Board)');
      } else if (initialSubjectPreset.includes('हिंदी') || initialSubjectPreset.toLowerCase().includes('hindi')) {
        handleSelectCuratedSyllabus(HINDI_SYLLABUS);
        setExamTitle('हिंदी लोकभारती / स्पर्श - आवधिक परीक्षा');
        setGrade('कक्षा १० (CBSE / State Board)');
      }
    }
  }, [initialSubjectPreset]);

  // Quick Subject Switcher helper
  const handleQuickSubjectSelect = (subName: string) => {
    setSubject(subName);
    if (subName.includes('मराठी') || subName.toLowerCase().includes('marathi')) {
      handleSelectCuratedSyllabus(MARATHI_SYLLABUS);
      setExamTitle('मराठी कुमारभारती - कृतिपत्रिका व सत्र परीक्षा');
      setGrade('इयत्ता १० वी (SSC Board)');
    } else if (subName.includes('हिंदी') || subName.toLowerCase().includes('hindi')) {
      handleSelectCuratedSyllabus(HINDI_SYLLABUS);
      setExamTitle('हिंदी स्पर्श व संचयन - सत्र परीक्षा');
      setGrade('कक्षा १० (CBSE)');
    } else {
      const match = CURATED_SYLLABI.find((s) => s.subject.toLowerCase().includes(subName.toLowerCase()));
      if (match) {
        handleSelectCuratedSyllabus(match);
      }
    }
  };

  const activeSubjectVisual = getSubjectVisualConfig(subject);

  // Apply Subject-Specific Blueprint Archetype (Math, Science, Hindi, Marathi, etc.)
  const handleApplySubjectArchetype = (subKey: SubjectKey) => {
    const visual = SUBJECT_VISUALS[subKey];
    if (!visual) return;
    const matchedSchoolSubject = SCHOOL_SUBJECTS.find((s) => s.id === subKey);
    if (matchedSchoolSubject) {
      handleQuickSubjectSelect(matchedSchoolSubject.name);
    }
    const newSections: SectionBlueprint[] = visual.archetypeSections.map((s, idx) => ({
      id: `sec-${subKey}-${idx + 1}-${Date.now()}`,
      title: s.title,
      instruction: s.instruction,
      questionType: (s.questionType === 'multiple_choice' ? 'mcq' : s.questionType === 'fill_in_blank' ? 'fill_blank' : s.questionType) as QuestionType,
      marksPerQuestion: s.marksPerQuestion,
      numberOfQuestions: s.numberOfQuestions,
      totalSectionMarks: s.totalSectionMarks,
    }));
    const total = calculateTotalMarks(newSections);
    setActivePattern({
      ...activePattern,
      name: `${visual.shortLabel} Pattern (${total} Marks)`,
      sections: newSections,
      totalMarks: total,
    });
  };


  const handleFileUpload = (file: File, base64: string, text?: string) => {
    setUploadedFileName(file.name);
    setUploadedFileSize(`${(file.size / 1024).toFixed(1)} KB`);
    if (base64) {
      setUploadedPdfBase64(base64);
    }
    if (text) {
      setRawSyllabusText(text);
    }
  };

  const handleRemoveUploadedFile = () => {
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setUploadedPdfBase64(undefined);
  };

  const handleToggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter((t) => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleAddCustomTopic = (topic: string) => {
    if (!selectedTopics.includes(topic)) {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  // Section Blueprint Editing
  const handleAddSection = () => {
    const newSecNum = activePattern.sections.length + 1;
    const newSection: SectionBlueprint = {
      id: `sec-${Date.now()}`,
      title: `Section ${String.fromCharCode(64 + newSecNum)}: Analytical Problems`,
      instruction: 'Answer all questions with working steps.',
      questionType: 'short_answer',
      marksPerQuestion: 2,
      numberOfQuestions: 5,
      totalSectionMarks: 10,
    };
    const updatedSections = [...activePattern.sections, newSection];
    const newTotal = calculateTotalMarks(updatedSections);
    setActivePattern({
      ...activePattern,
      sections: updatedSections,
      totalMarks: newTotal,
    });
  };

  const handleUpdateSection = (
    index: number,
    updates: Partial<SectionBlueprint>
  ) => {
    const updated = activePattern.sections.map((sec, i) => {
      if (i !== index) return sec;
      const merged = { ...sec, ...updates };
      // recalculate total section marks
      const evalCount =
        merged.optionalChoiceCount && merged.optionalChoiceCount > 0
          ? merged.optionalChoiceCount
          : merged.numberOfQuestions;
      merged.totalSectionMarks = evalCount * merged.marksPerQuestion;
      return merged;
    });

    const newTotal = calculateTotalMarks(updated);
    setActivePattern({
      ...activePattern,
      sections: updated,
      totalMarks: newTotal,
    });
  };

  const handleDeleteSection = (index: number) => {
    if (activePattern.sections.length <= 1) return;
    const updated = activePattern.sections.filter((_, i) => i !== index);
    const newTotal = calculateTotalMarks(updated);
    setActivePattern({
      ...activePattern,
      sections: updated,
      totalMarks: newTotal,
    });
  };

  // Effective pattern used for generation (mandated official pattern for teachers when configured)
  const effectivePattern =
    isLockedOfficialFormat && matchedOfficialPattern
      ? matchedOfficialPattern.pattern
      : activePattern;

  // Validation
  const patternValidation = validatePaperPattern(effectivePattern);

  const handleQuickGenerateWithLessons = () => {
    if (!patternValidation.isValid) return;
    const activeLessons = extractedLessons.filter((l) => l.selected !== false);
    onGenerateExam({
      schoolName,
      title: examTitle,
      subject,
      grade,
      pattern: effectivePattern,
      difficultyRatio,
      difficultyTier,
      syllabusText: rawSyllabusText,
      syllabusTopics: selectedTopics,
      lessons: activeLessons,
      pdfBase64: uploadedPdfBase64,
      officialPattern: matchedOfficialPattern || null,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patternValidation.isValid) return;

    const activeLessons = extractedLessons.filter((l) => l.selected !== false);
    onGenerateExam({
      schoolName,
      title: examTitle,
      subject,
      grade,
      pattern: effectivePattern,
      difficultyRatio,
      difficultyTier,
      syllabusText: rawSyllabusText,
      syllabusTopics: selectedTopics,
      lessons: activeLessons,
      pdfBase64: uploadedPdfBase64,
      officialPattern: matchedOfficialPattern || null,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner / Header */}
      <div className="bg-gradient-to-br from-[#06282E] via-[#0B3B42] to-[#041D22] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden border border-amber-600/30 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <span className="font-bold text-amber-400">PrashnaSetu</span>
              <span>•</span>
              <span>Academic Blueprint &amp; Exam Paper Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white flex items-center gap-3">
              <span>PrashnaSetu</span>
              <span className="text-amber-400 text-xs font-sans font-bold px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30">
                Question Bridge Engine
              </span>
            </h1>
            <p className="text-sm text-teal-100/90 leading-relaxed font-sans">
              Designed specifically for teachers to build syllabus-aligned examination papers. Specify section patterns, upload textbooks or syllabus PDF, and instantly generate full semester exams, unit tests, practice quizzes, and complete marking rubrics with granular difficulty control.
            </p>
          </div>

          <div className="hidden md:flex flex-col items-center justify-center p-5 rounded-2xl bg-black/20 border border-amber-500/20 text-center shrink-0">
            <PrashnaSetuLogo size="lg" />
            <span className="text-xs font-serif font-bold text-amber-300 mt-2">PrashnaSetu</span>
            <span className="text-[10px] text-teal-200/60">Marathi P • Question Bridge</span>
          </div>
        </div>
      </div>

      {/* Teacher Authentication / Faculty Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {currentTeacher ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white font-bold flex items-center justify-center shadow-sm">
              {currentTeacher.avatarInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">
                  {currentTeacher.name} {currentTeacher.marathiName ? `(${currentTeacher.marathiName})` : ''}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                  {currentTeacher.board}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                {currentTeacher.designation} • {currentTeacher.schoolName}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">
                School Faculty Authentication
              </h4>
              <p className="text-[11px] text-stone-500">
                Sign in to customize school institution headers, board specifications, and teacher credentials.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {onOpenAuthModal && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-50 hover:bg-amber-100 text-amber-900 transition flex items-center gap-1.5 shadow-xs"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-700" />
              <span>{currentTeacher ? 'Switch Faculty' : 'Faculty Login'}</span>
            </button>
          )}
        </div>
      </div>

      {/* School Subject Selector Quick Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>Select School Subject (Math, Science, Hindi, Marathi, etc.):</span>
          </label>
          <span className="text-[11px] text-amber-800 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-300">
            8 Supported Disciplines
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {SCHOOL_SUBJECTS.map((sub) => {
            const isSelected =
              normalizeSubjectKey(subject) === normalizeSubjectKey(sub.name) ||
              subject.toLowerCase().includes(sub.id) ||
              subject.includes(sub.nativeName.split(' ')[0]);
            const hasOfficial = Boolean(
              findOfficialPatternInList(sub.name, subjectPatterns)
            );
            const isAssignedToTeacher = Boolean(
              isTeacher &&
                assignedSubjectKey &&
                assignedSubjectKey === normalizeSubjectKey(sub.name)
            );
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleQuickSubjectSelect(sub.name)}
                className={`p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between gap-2 group ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-amber-500/50'
                    : isAssignedToTeacher
                    ? 'bg-amber-50/60 hover:bg-amber-50 border-amber-400 text-slate-900'
                    : 'bg-white hover:bg-stone-50 border-stone-200 text-slate-800 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <SubjectIconBadge
                    subject={sub.id}
                    size="sm"
                    variant={isSelected ? 'filled' : 'light'}
                  />
                  <div className="flex items-center gap-1">
                    {hasOfficial && (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          isSelected
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                        title="Official paper pattern configured by Principal / Vice Principal"
                      >
                        Official
                      </span>
                    )}
                    {isSelected && !hasOfficial && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    )}
                  </div>
                </div>
                <div>
                  <div className="font-bold text-xs leading-tight line-clamp-1">
                    {sub.name.split(' ')[0]}
                  </div>
                  <div
                    className={`text-[10px] truncate mt-0.5 ${
                      isSelected ? 'text-amber-300' : 'text-stone-400'
                    }`}
                  >
                    {isAssignedToTeacher ? 'Your Assigned Subject' : sub.nativeName.split('/')[0]}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Subject Context Bar */}
        <div
          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${activeSubjectVisual.bgLight}`}
        >
          <div className="flex items-center gap-3">
            <SubjectIconBadge subject={subject} size="md" variant="filled" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm text-slate-950">
                  Active Subject: {activeSubjectVisual.displayName}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 border border-current shadow-2xs">
                  {activeSubjectVisual.nativeName}
                </span>
                {isTeacher &&
                  assignedSubjectKey &&
                  assignedSubjectKey === normalizeSubjectKey(subject) && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      Assigned Subject
                    </span>
                  )}
              </div>
              <p className="text-xs text-stone-700 mt-0.5 font-medium">
                {matchedOfficialPattern
                  ? `Official Format: ${matchedOfficialPattern.pattern.name} (${matchedOfficialPattern.pattern.totalMarks} Marks • ${matchedOfficialPattern.pattern.sections.length} Sections)`
                  : activeSubjectVisual.recommendedPatternTitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {matchedOfficialPattern ? (
              <span className="text-[11px] font-bold px-3 py-1 rounded-lg bg-emerald-600 text-white shadow-2xs flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" />
                <span>Official School Format Active</span>
              </span>
            ) : (
              <span className="text-[11px] font-bold px-3 py-1 rounded-lg bg-white border border-stone-200 text-stone-800 shadow-2xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Pattern &amp; Syllabus Synced
              </span>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Exam Header & Identity */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">

                Exam Institution &amp; Subject Details
              </h3>
              <p className="text-xs text-slate-500">
                These appear on the official top examination header
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                School / College Name
              </label>
              <input
                type="text"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g. St. Xavier High School"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Examination Title
              </label>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="e.g. Semester 1 Final Exam"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Subject *
                </label>
                <span className="text-[10px] font-bold text-amber-700 uppercase flex items-center gap-1">
                  <SubjectIconBadge subject={subject} size="xs" variant="icon-only" />
                  <span>{activeSubjectVisual.shortLabel}</span>
                </span>
              </div>
              <div className="relative flex items-center">
                <div className="absolute left-2.5 pointer-events-none">
                  <SubjectIconBadge subject={subject} size="xs" variant="filled" />
                </div>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Mathematics, Science, Marathi, Hindi"
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-white"
                />
              </div>
              {/* Quick Subject Icon Switcher Chips */}
              <div className="flex items-center gap-1.5 pt-1.5 overflow-x-auto pb-0.5">
                <span className="text-[10px] text-stone-400 font-medium shrink-0">Quick:</span>
                {SCHOOL_SUBJECTS.map((s) => {
                  const isAct = subject.toLowerCase().includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleQuickSubjectSelect(s.name)}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium border transition shrink-0 ${
                        isAct
                          ? 'bg-amber-100 border-amber-300 text-amber-900 font-bold'
                          : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600'
                      }`}
                      title={s.name}
                    >
                      <SubjectIconBadge subject={s.id} size="xs" variant="icon-only" />
                      <span>{s.id === 'computer_science' ? 'ICT' : s.id === 'social_science' ? 'Social' : s.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Grade / Class
              </label>
              <input
                type="text"
                required
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="e.g. Grade 10, Class XII"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Paper Pattern & Section Blueprint */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-semibold">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">
                  Paper Pattern &amp; Section Blueprint
                </h3>
                <p className="text-xs text-slate-500">
                  {isLockedOfficialFormat
                    ? 'Official school paper format mandated by Principal / Vice Principal for this subject'
                    : 'Select a standardized pattern, apply subject archetypes, or customize section-by-section mark allocations'}
                </p>
              </div>
            </div>

            {/* Total Marks & Time badges */}
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>{formatDuration(effectivePattern.durationMinutes)}</span>
              </span>

              <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Award className="w-3.5 h-3.5 text-emerald-600" />
                <span>{effectivePattern.totalMarks} Maximum Marks</span>
              </span>

              {canManagePatterns && onNavigateToPatternManager && (
                <button
                  type="button"
                  onClick={onNavigateToPatternManager}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition"
                >
                  <Landmark className="w-3.5 h-3.5 text-amber-700" />
                  <span>Manage Official Patterns</span>
                </button>
              )}
            </div>
          </div>

          {/* Official School Paper Pattern Banner (when configured by Principal / Vice Principal) */}
          {matchedOfficialPattern && (
            <div className="rounded-2xl border border-emerald-300 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
                        Official School Paper Format Applied
                      </span>
                      {isLockedOfficialFormat && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-amber-300">
                          <Lock className="w-3 h-3" />
                          <span>Mandated Format</span>
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">
                      {matchedOfficialPattern.pattern.name}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Set by{' '}
                      <span className="font-semibold text-slate-900">
                        {matchedOfficialPattern.createdByName}
                      </span>{' '}
                      (
                      {matchedOfficialPattern.createdByRole === 'principal'
                        ? 'School Principal'
                        : 'Vice Principal'}
                      )
                      {matchedOfficialPattern.grade
                        ? ` • Applicable: ${matchedOfficialPattern.grade}`
                        : ''}
                    </p>
                    {matchedOfficialPattern.sourceFileName && (
                      <div className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-semibold text-emerald-800 bg-white border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                        <FileText className="w-3 h-3 text-emerald-700" />
                        <span>Uploaded Pattern: {matchedOfficialPattern.sourceFileName}</span>
                      </div>
                    )}
                  </div>
                </div>

                {canManagePatterns && onNavigateToPatternManager && (
                  <button
                    type="button"
                    onClick={onNavigateToPatternManager}
                    className="self-start text-xs font-bold px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 transition shadow-2xs"
                  >
                    Edit Official Pattern
                  </button>
                )}
              </div>

              {matchedOfficialPattern.notes && (
                <div className="p-3 rounded-xl bg-white/90 border border-emerald-200 text-xs text-slate-700">
                  <span className="font-bold text-emerald-800">
                    Circular Note for Subject Teachers:{' '}
                  </span>
                  <span>{matchedOfficialPattern.notes}</span>
                </div>
              )}

              {/* Structured Read-Only Section Breakdown */}
              <div className="overflow-x-auto rounded-xl border border-emerald-200 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-emerald-50/80 border-b border-emerald-200 text-[11px] font-bold text-emerald-950 uppercase tracking-wider">
                      <th className="py-2.5 px-3">Section</th>
                      <th className="py-2.5 px-3">Question Format</th>
                      <th className="py-2.5 px-3 text-center">Questions</th>
                      <th className="py-2.5 px-3 text-center">Marks / Q</th>
                      <th className="py-2.5 px-3 text-center">Attempt</th>
                      <th className="py-2.5 px-3 text-right">Section Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {matchedOfficialPattern.pattern.sections.map((sec) => (
                      <tr key={sec.id} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-slate-900">{sec.title}</div>
                          {sec.instruction && (
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {sec.instruction}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-700">
                          {QUESTION_TYPE_READONLY_LABELS[sec.questionType] || sec.questionType}
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold text-slate-800">
                          {sec.numberOfQuestions}
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold text-slate-800">
                          {sec.marksPerQuestion}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">
                          {sec.optionalChoiceCount &&
                          sec.optionalChoiceCount > 0 &&
                          sec.optionalChoiceCount < sec.numberOfQuestions
                            ? `Any ${sec.optionalChoiceCount}`
                            : 'All'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-emerald-800">
                          {sec.totalSectionMarks} M
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 border-t border-emerald-200 font-bold text-slate-900">
                      <td colSpan={5} className="py-2.5 px-3 text-right text-xs uppercase tracking-wider">
                        Total Question Paper Marks ({formatDuration(matchedOfficialPattern.pattern.durationMinutes)})
                      </td>
                      <td className="py-2.5 px-3 text-right text-sm font-black text-emerald-700">
                        {matchedOfficialPattern.pattern.totalMarks} M
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {matchedOfficialPattern.pattern.generalInstructions.length > 0 && (
                <div className="text-xs text-slate-600 space-y-1">
                  <span className="font-bold text-slate-800">Official General Instructions:</span>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {matchedOfficialPattern.pattern.generalInstructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Notice for teachers if Principal/VP hasn't configured an official pattern yet */}
          {isTeacher && !matchedOfficialPattern && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">No official school paper pattern set yet for {activeSubjectVisual.displayName}.</span>{' '}
                <span>
                  Once the Principal or Vice Principal configures a paper format for this subject, it will automatically appear and apply here. Meanwhile, you may use the presets or customize sections below.
                </span>
              </div>
            </div>
          )}

          {/* Editable Pattern Controls (Hidden when teacher is bound to Official Principal/VP Format) */}
          {!isLockedOfficialFormat && (
            <>
              {/* Direct Upload Paper Pattern Option */}
              <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    {isUploadingPattern ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      {uploadedPatternFileName
                        ? `Uploaded Pattern Loaded: ${uploadedPatternFileName}`
                        : 'Upload Your Own Paper Pattern (PDF, Image, TXT, JSON)'}
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Upload a school paper pattern file to automatically extract sections, marks, and duration instead of filling them manually.
                    </p>
                    {patternUploadError && (
                      <p className="text-[11px] font-semibold text-rose-700 mt-1">
                        {patternUploadError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  <input
                    ref={patternFileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.json,application/pdf,image/*,text/plain,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadPatternFile(f);
                    }}
                  />
                  <button
                    type="button"
                    disabled={isUploadingPattern}
                    onClick={() => patternFileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {isUploadingPattern
                        ? 'Extracting...'
                        : uploadedPatternFileName
                        ? 'Upload Different Pattern'
                        : 'Upload Paper Pattern'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Subject Pattern Archetypes (Math, Science, Hindi, Marathi, etc.) */}
              <div className="space-y-2.5 bg-stone-50/80 p-4 rounded-xl border border-stone-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Subject Pattern Archetypes (Auto-aligns sections with curriculum &amp; subject formats):</span>
                  </label>
                  <span className="text-[11px] text-stone-500 font-medium">
                    Click to load subject-calibrated sections
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {(
                    [
                      'mathematics',
                      'science',
                      'marathi',
                      'hindi',
                      'english',
                      'social_science',
                      'sanskrit',
                      'computer_science',
                    ] as SubjectKey[]
                  ).map((key) => {
                    const cfg = SUBJECT_VISUALS[key];
                    const isCurrent = activeSubjectVisual.key === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleApplySubjectArchetype(key)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 group ${
                          isCurrent
                            ? `${cfg.borderActive} ${cfg.bgLight} ring-2 ${cfg.ringActive} shadow-xs font-bold`
                            : 'border-stone-200 bg-white hover:border-amber-400 text-slate-700 hover:shadow-2xs'
                        }`}
                        title={`Apply ${cfg.displayName} Pattern Template`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <SubjectIconBadge
                            subject={key}
                            size="xs"
                            variant={isCurrent ? 'filled' : 'light'}
                          />
                          {isCurrent ? (
                            <span className="text-[9px] font-black uppercase text-amber-600">
                              Active
                            </span>
                          ) : (
                            <span className="text-[9px] font-medium text-stone-400 group-hover:text-amber-600">
                              Load
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold leading-tight">{cfg.shortLabel}</div>
                          <div className="text-[10px] text-stone-500 truncate mt-0.5">
                            {cfg.archetypeSections.length} Sections
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Standard Preset Buttons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">
                    Standard Pattern Presets:
                  </label>
                  <span className="text-[11px] text-stone-500 flex items-center gap-1">
                    <span>Active Subject:</span>
                    <span className="font-bold text-amber-800">{activeSubjectVisual.displayName}</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {PRESET_PATTERNS.map((p) => {
                    const isSelected = activePattern.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPatternPreset(p)}
                        className={`p-3 rounded-xl border text-left transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-500/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-xs text-slate-900">
                            {p.name}
                          </div>
                          <SubjectIconBadge
                            subject={subject}
                            size="xs"
                            variant={isSelected ? 'filled' : 'light'}
                          />
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                          <span>{p.sections.length} Sections</span>
                          <span className="font-semibold text-indigo-600">
                            {p.totalMarks} Marks · {p.durationMinutes}m
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pattern Sections Table / Editor */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Section Specifications ({activePattern.sections.length} Sections)
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Section</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {activePattern.sections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex-1 flex items-center gap-2">
                          <SubjectIconBadge subject={subject} size="xs" variant="filled" />
                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) =>
                              handleUpdateSection(idx, { title: e.target.value })
                            }
                            placeholder="Section Title"
                            className="w-full text-xs font-bold text-slate-800 bg-transparent border-b border-dashed border-slate-300 pb-0.5 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                            Total: {sec.totalSectionMarks} Marks
                          </span>
                          {activePattern.sections.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSection(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                              title="Delete section"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Question Format
                          </label>
                          <select
                            value={sec.questionType}
                            onChange={(e) =>
                              handleUpdateSection(idx, {
                                questionType: e.target.value as QuestionType,
                              })
                            }
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-500"
                          >
                            <option value="mcq">Multiple Choice (MCQ)</option>
                            <option value="short_answer">Short Answer (2-3M)</option>
                            <option value="long_answer">Long Answer (5M)</option>
                            <option value="numerical_problem">Numerical / Working</option>
                            <option value="case_study">Case Study / Source-based</option>
                            <option value="true_false">True / False</option>
                            <option value="fill_blank">Fill in the Blanks</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Marks per Question
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={sec.marksPerQuestion}
                            onChange={(e) =>
                              handleUpdateSection(idx, {
                                marksPerQuestion: Math.max(1, Number(e.target.value)),
                              })
                            }
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Number of Questions
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={sec.numberOfQuestions}
                            onChange={(e) =>
                              handleUpdateSection(idx, {
                                numberOfQuestions: Math.max(1, Number(e.target.value)),
                              })
                            }
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Required Choices (Optional)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={sec.numberOfQuestions}
                            value={sec.optionalChoiceCount || ''}
                            placeholder={`All (${sec.numberOfQuestions})`}
                            onChange={(e) => {
                              const val = e.target.value ? Number(e.target.value) : undefined;
                              handleUpdateSection(idx, { optionalChoiceCount: val });
                            }}
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <input
                          type="text"
                          value={sec.instruction}
                          onChange={(e) =>
                            handleUpdateSection(idx, { instruction: e.target.value })
                          }
                          placeholder="Section instructions (e.g. 'All questions are compulsory')"
                          className="w-full text-xs text-slate-600 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Pattern Validation Warning if mismatch */}
          {!patternValidation.isValid && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">Blueprint adjustments needed:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {patternValidation.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Syllabus & Textbook Content */}
        <SyllabusSelector
          selectedSyllabusId={selectedCuratedId}
          onSelectCuratedSyllabus={handleSelectCuratedSyllabus}
          selectedTopics={selectedTopics}
          onToggleTopic={handleToggleTopic}
          onAddCustomTopic={handleAddCustomTopic}
          uploadedFileName={uploadedFileName}
          uploadedFileSize={uploadedFileSize}
          onFileUpload={handleFileUpload}
          onRemoveUploadedFile={handleRemoveUploadedFile}
          rawSyllabusText={rawSyllabusText}
          onRawTextChange={setRawSyllabusText}
          onResetTopics={setSelectedTopics}
          subject={subject}
          grade={grade}
          extractedLessons={extractedLessons}
          onLessonsChange={setExtractedLessons}
          onQuickGenerateWithLessons={handleQuickGenerateWithLessons}
          isGenerating={isGenerating}
        />

        {/* Step 4: Difficulty & Cognitive Adjustments */}
        <DifficultyController
          difficultyRatio={difficultyRatio}
          onChange={setDifficultyRatio}
          examType={examType}
          onOpenBloomHelp={() => setIsBloomHelpOpen(true)}
          difficultyTier={difficultyTier}
          onTierChange={setDifficultyTier}
        />

        {/* Step 5: Cognitive Level Sequence Guarantee */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span>Cognitive Level Sequencing (Bloom's Taxonomy)</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    Active • Enabled
                  </span>
                </h4>
                <p className="text-xs text-stone-500">
                  All questions will be strictly structured from L1 (Recall) through L6 (Creative Synthesis).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                type="button"
                onClick={() => setIsBloomHelpOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 transition-colors cursor-pointer shadow-2xs"
                title="View detailed L1-L6 Bloom's Taxonomy breakdown and difficulty presets"
              >
                <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span>Bloom's L1-L6 Guide &amp; Presets</span>
              </button>
              <span className="hidden lg:inline-block text-[11px] font-semibold text-stone-500">
                NEP 2020 Compliant
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1 text-center">
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs">
              <span className="font-bold block">L1 • Recall</span>
              <span className="text-[10px] text-blue-700">Remembering</span>
            </div>
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
              <span className="font-bold block">L2 • Comprehend</span>
              <span className="text-[10px] text-emerald-700">Understanding</span>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <span className="font-bold block">L3 • Apply</span>
              <span className="text-[10px] text-amber-700">Application</span>
            </div>
            <div className="p-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs">
              <span className="font-bold block">L4 • Analyze</span>
              <span className="text-[10px] text-purple-700">Analysis</span>
            </div>
            <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
              <span className="font-bold block">L5 • Evaluate</span>
              <span className="text-[10px] text-rose-700">Assessment</span>
            </div>
            <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs">
              <span className="font-bold block">L6 • Create</span>
              <span className="text-[10px] text-indigo-700">Synthesis</span>
            </div>
          </div>
        </div>

        {/* Generate Primary Action Card */}
        <div className="bg-gradient-to-r from-[#06282E] to-[#0A3940] rounded-3xl p-6 text-white border border-amber-500/30 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SubjectIconBadge subject={subject} size="lg" variant="filled" />
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-1">
                <span>
                  {activeSubjectVisual.displayName} •{' '}
                  {matchedOfficialPattern
                    ? 'Official School Paper Format'
                    : "Bloom's L1-L6 Pattern"}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Ready to generate {effectivePattern.totalMarks} Marks Examination Paper?
              </h3>
              <p className="text-xs text-teal-200/80 mt-1">
                Creates Student Question Paper, Teacher Answer Key, step-by-step marking rubrics, and interactive quiz mode in strict L1 to L6 sequence.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating || !patternValidation.isValid}
            className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm transition-all shadow-lg ${
              isGenerating || !patternValidation.isValid
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:brightness-110 text-slate-950 shadow-orange-500/20 active:scale-95'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                <span>{generationStep || 'Generating Paper...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-slate-950" />
                <span>Generate Level-Sequenced Exam (L1 to L6)</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Bloom's Taxonomy Pedagogical Guide Modal */}
      <BloomTaxonomyHelpModal
        isOpen={isBloomHelpOpen}
        onClose={() => setIsBloomHelpOpen(false)}
        onApplyRatio={handleApplyBloomGuideRatio}
      />
    </div>
  );
};

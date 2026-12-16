import React, { useRef, useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Edit3,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  X,
  ShieldCheck,
  Landmark,
  BookOpen,
  FileSpreadsheet,
  Save,
  Upload,
  FileText,
  Loader2,
  ClipboardPaste,
} from 'lucide-react';
import {
  ExamType,
  PaperPattern,
  QuestionType,
  SectionBlueprint,
  SubjectPaperPattern,
} from '../types/exam';
import { UserProfile } from '../types/auth';
import { SCHOOL_SUBJECTS } from '../data/schoolCurriculumPresets';
import {
  calculateTotalMarks,
  formatDuration,
  validatePaperPattern,
} from '../utils/examEngine';
import {
  saveSubjectPattern,
  deleteSubjectPattern,
  normalizeSubjectKey,
  findOfficialPatternInList,
} from '../utils/schoolDatabase';
import { SubjectIconBadge } from './SubjectIcon';

interface SubjectPatternManagerProps {
  currentUser: UserProfile;
  subjectPatterns: SubjectPaperPattern[];
  onPatternsUpdated: () => void;
  onShowToast: (msg: string) => void;
}

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple Choice (MCQ)',
  short_answer: 'Short Answer',
  long_answer: 'Long Answer / Essay',
  numerical_problem: 'Numerical / Working',
  case_study: 'Case Study / Source-based',
  true_false: 'True / False',
  fill_blank: 'Fill in the Blanks',
};

const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  unit_test: 'Unit Test',
  midterm_exam: 'Mid-Term Examination',
  semester_exam: 'Semester / Board Final',
  practice_quiz: 'Practice Quiz',
};

export const SubjectPatternManager: React.FC<SubjectPatternManagerProps> = ({
  currentUser,
  subjectPatterns,
  onPatternsUpdated,
  onShowToast,
}) => {
  const canEdit =
    currentUser.role === 'principal' || currentUser.role === 'vice_principal';

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCustomSubject, setIsCustomSubject] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);

  // Upload & parsing state
  const [isParsingUpload, setIsParsingUpload] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState<string | null>(null);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedPatternText, setPastedPatternText] = useState('');

  // Editor form state (starts blank on new subject — no auto-filling!)
  const [subjectName, setSubjectName] = useState('');
  const [grade, setGrade] = useState('');
  const [patternName, setPatternName] = useState('');
  const [examType, setExamType] = useState<ExamType>('midterm_exam');
  const [durationMinutes, setDurationMinutes] = useState<number>(120);
  const [notes, setNotes] = useState('');
  const [generalInstructionsText, setGeneralInstructionsText] = useState('');
  const [sections, setSections] = useState<SectionBlueprint[]>([]);

  const configuredCoreCount = SCHOOL_SUBJECTS.filter((sub) =>
    Boolean(findOfficialPatternInList(sub.name, subjectPatterns))
  ).length;

  const customSubjectPatterns = subjectPatterns.filter(
    (p) => !SCHOOL_SUBJECTS.some((sub) => normalizeSubjectKey(sub.name) === p.subjectKey)
  );

  const openEditorForSubject = (
    targetSubjectName: string,
    existing?: SubjectPaperPattern | null,
    customMode: boolean = false
  ) => {
    setEditorError(null);
    setUploadSuccessMessage(null);
    setIsParsingUpload(false);
    setShowPasteBox(false);
    setPastedPatternText('');
    setIsCustomSubject(customMode);
    setSubjectName(targetSubjectName);

    if (existing) {
      setGrade(existing.grade || '');
      setPatternName(existing.pattern.name);
      setExamType(existing.pattern.examType);
      setDurationMinutes(existing.pattern.durationMinutes);
      setNotes(existing.notes || '');
      setGeneralInstructionsText(
        (existing.pattern.generalInstructions || []).join('\n')
      );
      setSections(existing.pattern.sections.map((s) => ({ ...s })));
      setUploadedFileName(existing.sourceFileName || null);
      setUploadedFileType(existing.sourceFileType || null);
      setUploadedFileSize(null);
    } else {
      // Do NOT auto-fill sections — start clean so Principal/VP uploads their own paper pattern
      setGrade('');
      setPatternName('');
      setExamType('midterm_exam');
      setDurationMinutes(120);
      setNotes('');
      setGeneralInstructionsText('');
      setSections([]);
      setUploadedFileName(null);
      setUploadedFileSize(null);
      setUploadedFileType(null);
    }

    setIsEditorOpen(true);
  };

  const applyParsedPatternResponse = (
    data: any,
    sourceLabel: string,
    fileMime?: string | null,
    fileSizeStr?: string | null
  ) => {
    const parsedPattern: PaperPattern | undefined = data?.pattern;
    if (!parsedPattern || !Array.isArray(parsedPattern.sections) || parsedPattern.sections.length === 0) {
      setEditorError('No valid sections were found in the uploaded paper pattern.');
      return;
    }

    setPatternName(parsedPattern.name || '');
    setExamType(parsedPattern.examType || 'midterm_exam');
    setDurationMinutes(parsedPattern.durationMinutes || 120);
    setGeneralInstructionsText((parsedPattern.generalInstructions || []).join('\n'));
    setSections(parsedPattern.sections.map((s) => ({ ...s })));
    if (data.grade) setGrade(data.grade);
    if (data.notes) setNotes(data.notes);

    setUploadedFileName(sourceLabel);
    setUploadedFileType(fileMime || null);
    setUploadedFileSize(fileSizeStr || null);
    setUploadSuccessMessage(
      `Extracted ${parsedPattern.sections.length} section${parsedPattern.sections.length > 1 ? 's' : ''} (${parsedPattern.totalMarks} Marks • ${formatDuration(parsedPattern.durationMinutes)}) from ${sourceLabel}. Review below and save.`
    );
  };

  const handlePatternFileSelected = async (file: File) => {
    setEditorError(null);
    setUploadSuccessMessage(null);

    const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.txt', '.md', '.json'];
    const lowerName = file.name.toLowerCase();
    const isAllowedExt = allowedExtensions.some((ext) => lowerName.endsWith(ext));
    const isAllowedMime =
      file.type === 'application/pdf' ||
      file.type.startsWith('image/') ||
      file.type.startsWith('text/') ||
      file.type === 'application/json';

    if (!isAllowedExt && !isAllowedMime) {
      setEditorError(
        'Unsupported file format. Please upload a PDF, Image (PNG/JPG/WEBP), TXT, MD, or JSON paper pattern.'
      );
      return;
    }

    const sizeStr =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    setIsParsingUpload(true);

    try {
      const isTextLike =
        file.type.startsWith('text/') ||
        file.type === 'application/json' ||
        lowerName.endsWith('.txt') ||
        lowerName.endsWith('.md') ||
        lowerName.endsWith('.json');

      let payload: Record<string, any> = {
        subjectName: subjectName.trim() || 'Subject',
        fileName: file.name,
        mimeType: file.type || (isTextLike ? 'text/plain' : 'application/pdf'),
      };

      if (isTextLike) {
        const textContent = await file.text();
        payload.rawText = textContent;
      } else {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = String(reader.result || '');
            const idx = result.indexOf(',');
            resolve(idx >= 0 ? result.slice(idx + 1) : result);
          };
          reader.onerror = () => reject(new Error('Failed to read the uploaded file.'));
          reader.readAsDataURL(file);
        });
        payload.fileBase64 = base64;
      }

      const response = await fetch('/api/parse-paper-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Could not extract paper pattern from the uploaded file.');
      }

      applyParsedPatternResponse(data, file.name, payload.mimeType, sizeStr);
      setShowPasteBox(false);
    } catch (err: any) {
      setEditorError(err?.message || 'Failed to read the uploaded paper pattern file.');
    } finally {
      setIsParsingUpload(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExtractFromPastedText = async () => {
    if (!pastedPatternText.trim()) {
      setEditorError('Please paste the paper pattern outline text first.');
      return;
    }

    setEditorError(null);
    setUploadSuccessMessage(null);
    setIsParsingUpload(true);

    try {
      const response = await fetch('/api/parse-paper-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subjectName.trim() || 'Subject',
          fileName: 'Pasted Paper Pattern',
          mimeType: 'text/plain',
          rawText: pastedPatternText,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Could not parse sections from the pasted paper pattern.');
      }

      applyParsedPatternResponse(data, 'Pasted Paper Pattern', 'text/plain', null);
      setShowPasteBox(false);
    } catch (err: any) {
      setEditorError(err?.message || 'Could not extract sections from pasted text.');
    } finally {
      setIsParsingUpload(false);
    }
  };

  const handleClearUploadedPattern = () => {
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setUploadedFileType(null);
    setUploadSuccessMessage(null);
    setSections([]);
    setPatternName('');
    setGeneralInstructionsText('');
    setNotes('');
    setEditorError(null);
  };

  const handleAddSection = () => {
    const letter = String.fromCharCode(65 + sections.length);
    const newSec: SectionBlueprint = {
      id: `sec-custom-${Date.now()}-${sections.length}`,
      title: `Section ${letter}`,
      instruction: '',
      questionType: 'short_answer',
      marksPerQuestion: 2,
      numberOfQuestions: 4,
      totalSectionMarks: 8,
    };
    setSections((prev) => [...prev, newSec]);
  };

  const handleUpdateSection = (
    idx: number,
    updates: Partial<SectionBlueprint>
  ) => {
    setSections((prev) =>
      prev.map((sec, i) => {
        if (i !== idx) return sec;
        const merged = { ...sec, ...updates };
        const effectiveCount =
          merged.optionalChoiceCount && merged.optionalChoiceCount > 0
            ? Math.min(merged.optionalChoiceCount, merged.numberOfQuestions)
            : merged.numberOfQuestions;
        merged.totalSectionMarks = effectiveCount * merged.marksPerQuestion;
        return merged;
      })
    );
  };

  const handleDeleteSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const computedTotalMarks = calculateTotalMarks(sections);
  const draftPattern: PaperPattern = {
    id: `pat-${normalizeSubjectKey(subjectName || 'custom')}-${Date.now()}`,
    name:
      patternName.trim() ||
      (subjectName.trim()
        ? `${subjectName.trim()} Official Pattern (${computedTotalMarks} Marks)`
        : `Official Paper Pattern (${computedTotalMarks} Marks)`),
    examType,
    totalMarks: computedTotalMarks,
    durationMinutes: Math.max(15, Number(durationMinutes) || 60),
    generalInstructions: generalInstructionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    sections,
  };

  const validation = validatePaperPattern(draftPattern);

  const handleSavePattern = (e: React.FormEvent) => {
    e.preventDefault();
    setEditorError(null);

    if (!subjectName.trim()) {
      setEditorError('Please enter a subject name.');
      return;
    }
    if (sections.length === 0) {
      setEditorError('Please upload a paper pattern file (or add at least one section) before saving.');
      return;
    }
    if (!validation.isValid) {
      setEditorError(validation.errors[0] || 'Please fix section mark calculations.');
      return;
    }

    try {
      const saved = saveSubjectPattern({
        subjectName: subjectName.trim(),
        grade: grade.trim() || 'All Grades',
        pattern: draftPattern,
        notes: notes.trim() || undefined,
        sourceFileName: uploadedFileName || undefined,
        sourceFileType: uploadedFileType || undefined,
        actor: {
          role: currentUser.role,
          name: currentUser.name,
        },
      });
      onPatternsUpdated();
      setIsEditorOpen(false);
      onShowToast(
        `Official paper pattern saved for ${saved.subjectName} (${saved.pattern.totalMarks} Marks). Subject teachers will now generate papers in this exact format.`
      );
    } catch (err: any) {
      setEditorError(err?.message || 'Failed to save official pattern.');
    }
  };

  const handleDeletePattern = (patternId: string, subName: string) => {
    try {
      deleteSubjectPattern(patternId, {
        role: currentUser.role,
        name: currentUser.name,
      });
      setConfirmDeleteId(null);
      onPatternsUpdated();
      onShowToast(`Removed official paper pattern for ${subName}.`);
    } catch (err: any) {
      onShowToast(err?.message || 'Could not remove pattern.');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-800 border border-amber-400/30 flex items-center justify-center">
                <Layers className="w-5 h-5 text-amber-700" />
              </div>
              <h1 className="font-serif font-black text-xl sm:text-2xl text-slate-900">
                Official Subject Paper Patterns
              </h1>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  currentUser.role === 'principal'
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-sky-100 text-sky-900 border-sky-300'
                }`}
              >
                {currentUser.role === 'principal' ? (
                  <Landmark className="w-3 h-3" />
                ) : (
                  <ShieldCheck className="w-3 h-3" />
                )}
                <span>
                  {currentUser.role === 'principal'
                    ? 'Principal Authority'
                    : 'Vice Principal Authority'}
                </span>
              </span>
            </div>
            <p className="text-xs text-stone-600 max-w-2xl leading-relaxed">
              Upload the official examination paper pattern document (PDF, image, or text) for every school subject. Assigned subject teachers will automatically see their subject&apos;s uploaded format in Blueprint Studio and generate question papers strictly on that basis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs">
              <span className="text-stone-500 font-medium">Subjects Configured: </span>
              <span className="font-black text-slate-900">
                {configuredCoreCount} / {SCHOOL_SUBJECTS.length}
              </span>
              {customSubjectPatterns.length > 0 && (
                <span className="text-emerald-700 font-bold ml-1">
                  (+{customSubjectPatterns.length} custom)
                </span>
              )}
            </div>

            {canEdit && (
              <button
                type="button"
                onClick={() => openEditorForSubject('', null, true)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-sm flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Custom Subject Pattern</span>
              </button>
            )}
          </div>
        </div>

        {/* Core School Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SCHOOL_SUBJECTS.map((sub) => {
            const existing = findOfficialPatternInList(sub.name, subjectPatterns);
            const isConfirmingDelete = existing && confirmDeleteId === existing.id;

            return (
              <div
                key={sub.id}
                className={`rounded-2xl p-5 border transition-all flex flex-col justify-between gap-4 ${
                  existing
                    ? 'bg-emerald-50/35 border-emerald-200 shadow-xs'
                    : 'bg-stone-50/50 border-stone-200/90 hover:border-amber-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <SubjectIconBadge
                        subject={sub.id}
                        size="md"
                        variant={existing ? 'filled' : 'light'}
                      />
                      <div>
                        <h3 className="font-serif font-bold text-base text-slate-900 leading-tight">
                          {sub.name}
                        </h3>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {sub.nativeName} • {sub.board}
                        </p>
                      </div>
                    </div>

                    {existing ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                        <span>Official Format Set</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-stone-200/70 text-stone-600 border border-stone-300/60 shrink-0">
                        Not Uploaded Yet
                      </span>
                    )}
                  </div>

                  {existing ? (
                    <div className="bg-white rounded-xl p-3.5 border border-emerald-200/80 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold text-xs text-slate-900">
                          {existing.pattern.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold">
                            {existing.pattern.totalMarks} Marks
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                            {formatDuration(existing.pattern.durationMinutes)}
                          </span>
                        </div>
                      </div>

                      {existing.sourceFileName && (
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <FileText className="w-3 h-3 text-emerald-700" />
                          <span className="truncate max-w-[260px]">
                            Uploaded: {existing.sourceFileName}
                          </span>
                        </div>
                      )}

                      {/* Compact section list */}
                      <div className="space-y-1">
                        {existing.pattern.sections.map((sec, idx) => (
                          <div
                            key={sec.id || idx}
                            className="flex items-center justify-between text-[11px] text-stone-700 bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-100"
                          >
                            <span className="truncate font-medium pr-2">
                              {sec.title}
                            </span>
                            <span className="font-mono text-[10px] text-stone-600 shrink-0">
                              {sec.numberOfQuestions}Q × {sec.marksPerQuestion}M ={' '}
                              <strong className="text-slate-900">
                                {sec.totalSectionMarks}M
                              </strong>
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1 border-t border-stone-100">
                        <span>
                          Set by{' '}
                          <strong className="text-slate-700">
                            {existing.createdByName}
                          </strong>{' '}
                          (
                          {existing.createdByRole === 'principal'
                            ? 'Principal'
                            : 'Vice Principal'}
                          )
                        </span>
                        <span>{existing.grade || 'All Grades'}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-500 leading-relaxed">
                      No school-wide paper pattern uploaded yet for{' '}
                      <strong className="text-slate-700">
                        {sub.name.split(' ')[0]}
                      </strong>
                      . Upload your official PDF, image, or text paper pattern so assigned teachers generate papers strictly in your format.
                    </p>
                  )}
                </div>

                {canEdit && (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70">
                    {existing ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditorForSubject(sub.name, existing, false)}
                          className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition flex items-center justify-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                          <span>Update / Re-upload Format</span>
                        </button>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleDeletePattern(existing.id, sub.name)
                              }
                              className="px-2.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(existing.id)}
                            className="p-2 rounded-xl text-stone-500 hover:text-rose-600 hover:bg-rose-50 border border-stone-200 transition"
                            title="Remove official pattern"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEditorForSubject(sub.name, null, false)}
                        className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 transition flex items-center justify-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-700" />
                        <span>Upload Official Paper Pattern</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Custom Subjects Section (if any added) */}
        {customSubjectPatterns.length > 0 && (
          <div className="pt-4 border-t border-stone-200 space-y-3">
            <h2 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-700" />
              <span>Additional Custom Subjects ({customSubjectPatterns.length})</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customSubjectPatterns.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl p-5 border border-emerald-200 bg-emerald-50/30 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif font-bold text-base text-slate-900">
                          {entry.subjectName}
                        </h3>
                        <p className="text-[11px] text-stone-500">
                          {entry.pattern.name} • {entry.grade || 'All Grades'}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {entry.pattern.totalMarks} Marks
                      </span>
                    </div>

                    {entry.sourceFileName && (
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-800 bg-white border border-emerald-200 px-2 py-0.5 rounded-md">
                        <FileText className="w-3 h-3 text-emerald-700" />
                        <span>Uploaded: {entry.sourceFileName}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      {entry.pattern.sections.map((sec, idx) => (
                        <div
                          key={sec.id || idx}
                          className="flex items-center justify-between text-[11px] text-stone-700 bg-white px-2.5 py-1 rounded-lg border border-stone-200/70"
                        >
                          <span className="truncate pr-2">{sec.title}</span>
                          <span className="font-mono text-[10px] shrink-0">
                            {sec.numberOfQuestions}Q × {sec.marksPerQuestion}M ={' '}
                            <strong>{sec.totalSectionMarks}M</strong>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {canEdit && (
                    <div className="flex items-center gap-2 pt-2 border-t border-stone-200/70">
                      <button
                        type="button"
                        onClick={() =>
                          openEditorForSubject(entry.subjectName, entry, true)
                        }
                        className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition flex items-center justify-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Update Pattern</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeletePattern(entry.id, entry.subjectName)
                        }
                        className="p-2 rounded-xl text-stone-500 hover:text-rose-600 hover:bg-rose-50 border border-stone-200 transition"
                        title="Remove custom pattern"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Official Pattern Upload & Configuration Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col my-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-stone-900 via-slate-900 to-amber-950 px-6 py-4 text-white flex items-center justify-between border-b border-amber-500/20 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base sm:text-lg text-amber-200">
                    {isCustomSubject
                      ? 'Upload Custom Subject Paper Pattern'
                      : `Upload Paper Pattern: ${subjectName}`}
                  </h2>
                  <p className="text-[11px] text-stone-300">
                    Upload your official school paper pattern file. Subject teachers will see and follow this exact format.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-300 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form
              onSubmit={handleSavePattern}
              className="flex-1 overflow-y-auto p-6 space-y-6 text-xs"
            >
              {editorError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{editorError}</span>
                </div>
              )}

              {/* Primary Upload Paper Pattern Dropzone */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Upload className="w-4 h-4 text-amber-600" />
                    <span>Upload Paper Pattern File (PDF, Image, TXT, or JSON)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPasteBox((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg transition"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>{showPasteBox ? 'Hide Text Paste Box' : 'Or Paste Pattern Text'}</span>
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.json,application/pdf,image/*,text/plain,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) {
                      handlePatternFileSelected(selected);
                    }
                  }}
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) {
                      handlePatternFileSelected(dropped);
                    }
                  }}
                  onClick={() => !isParsingUpload && fileInputRef.current?.click()}
                  className={`rounded-2xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
                    isDraggingFile
                      ? 'border-amber-500 bg-amber-50/70'
                      : uploadedFileName
                      ? 'border-emerald-300 bg-emerald-50/40 hover:border-emerald-400'
                      : 'border-stone-300 bg-stone-50/70 hover:border-amber-400 hover:bg-amber-50/30'
                  }`}
                >
                  {isParsingUpload ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-2">
                      <Loader2 className="w-7 h-7 text-amber-600 animate-spin" />
                      <div className="font-bold text-slate-900 text-sm">
                        Reading uploaded paper pattern...
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Extracting sections, question types, marks per question, time duration, and instructions
                      </p>
                    </div>
                  ) : uploadedFileName ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-xs sm:text-sm">
                            {uploadedFileName}
                          </div>
                          <div className="text-[11px] text-emerald-800 font-medium">
                            {uploadedFileSize ? `${uploadedFileSize} • ` : ''}
                            {sections.length} section{sections.length === 1 ? '' : 's'} • {computedTotalMarks} Marks
                          </div>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-stone-100 text-slate-800 border border-stone-300 transition"
                        >
                          Replace File
                        </button>
                        <button
                          type="button"
                          onClick={handleClearUploadedPattern}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 py-2">
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div className="font-bold text-slate-900 text-sm">
                        Click to upload paper pattern or drag &amp; drop here
                      </div>
                      <p className="text-[11px] text-stone-500 max-w-md">
                        Supports board circulars, scanned blueprint images, or question paper formats in{' '}
                        <strong className="text-slate-700">PDF, PNG, JPG, TXT, MD, or JSON</strong>. Sections and marks will be extracted directly from your file.
                      </p>
                    </div>
                  )}
                </div>

                {uploadSuccessMessage && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{uploadSuccessMessage}</span>
                  </div>
                )}

                {/* Optional Paste Pattern Text Panel */}
                {showPasteBox && (
                  <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-2.5">
                    <label className="block font-bold text-slate-800">
                      Paste Official Paper Pattern Outline
                    </label>
                    <textarea
                      rows={5}
                      value={pastedPatternText}
                      onChange={(e) => setPastedPatternText(e.target.value)}
                      placeholder={`Example:\nMid-Term Mathematics Paper Pattern (40 Marks)\nTime: 2 Hours\nSection A: Objective MCQs - 10 x 1 = 10 Marks\nSection B: Short Answer (Attempt any 5 out of 6) - 2 marks each\nSection C: Numerical Problems - 4 x 3 = 12 Marks\nSection D: Long Answer - 2 x 4 = 8 Marks`}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500 font-mono text-[11px]"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={isParsingUpload || !pastedPatternText.trim()}
                        onClick={handleExtractFromPastedText}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {isParsingUpload ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        )}
                        <span>Extract Paper Pattern</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Subject & Pattern Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 border-t border-stone-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Subject Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    readOnly={!isCustomSubject}
                    placeholder="e.g. Biology, Economics, Marathi"
                    className={`w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-500 ${
                      !isCustomSubject ? 'bg-stone-100 text-slate-700 font-semibold' : 'bg-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pattern Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={patternName}
                    onChange={(e) => setPatternName(e.target.value)}
                    placeholder="Filled from upload or enter title"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Applicable Grade / Class
                  </label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="e.g. Grade 10 / All Grades"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Examination Type
                  </label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as ExamType)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  >
                    {Object.entries(EXAM_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Duration & Live Total Marks */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-stone-50 border border-stone-200">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-stone-500" />
                    <label className="font-bold text-slate-700">
                      Duration (min):
                    </label>
                    <input
                      type="number"
                      min={15}
                      max={360}
                      value={durationMinutes}
                      onChange={(e) =>
                        setDurationMinutes(Math.max(15, Number(e.target.value) || 60))
                      }
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-stone-500">
                      ({formatDuration(durationMinutes)})
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold">
                    <Award className="w-4 h-4 text-emerald-700" />
                    <span>Total Paper Marks: {computedTotalMarks}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddSection}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 self-start sm:self-auto transition"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Add Section Manually</span>
                </button>
              </div>

              {/* Extracted / Configured Sections */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-600" />
                    <span>
                      Extracted Paper Pattern Sections ({sections.length})
                    </span>
                  </h3>
                  {sections.length > 0 && (
                    <span className="text-[11px] text-stone-500">
                      Review or fine-tune any section before saving
                    </span>
                  )}
                </div>

                {sections.length === 0 ? (
                  <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-6 text-center space-y-2">
                    <p className="font-bold text-slate-700 text-xs">
                      No sections loaded yet
                    </p>
                    <p className="text-[11px] text-stone-500 max-w-md mx-auto">
                      Upload a paper pattern file above (PDF, image, or text) to extract sections automatically from your document, or click &ldquo;Add Section Manually&rdquo; to enter sections yourself.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sections.map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            required
                            value={sec.title}
                            onChange={(e) =>
                              handleUpdateSection(idx, { title: e.target.value })
                            }
                            placeholder="Section Title (e.g. Section A: Reading Comprehension / MCQs)"
                            className="flex-1 font-bold text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-stone-200 focus:outline-none focus:border-amber-500"
                          />

                          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 font-bold border border-amber-300 shrink-0">
                            {sec.totalSectionMarks} Marks
                          </span>

                          <button
                            type="button"
                            onClick={() => handleDeleteSection(idx)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                            title="Delete Section"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                              Question Type
                            </label>
                            <select
                              value={sec.questionType}
                              onChange={(e) =>
                                handleUpdateSection(idx, {
                                  questionType: e.target.value as QuestionType,
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            >
                              {Object.entries(QUESTION_TYPE_LABELS).map(([k, label]) => (
                                <option key={k} value={k}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                              Marks / Question
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={sec.marksPerQuestion}
                              onChange={(e) =>
                                handleUpdateSection(idx, {
                                  marksPerQuestion: Math.max(1, Number(e.target.value) || 1),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                              No. of Questions
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={50}
                              value={sec.numberOfQuestions}
                              onChange={(e) =>
                                handleUpdateSection(idx, {
                                  numberOfQuestions: Math.max(1, Number(e.target.value) || 1),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                              Attempt Any (Optional)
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
                              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          value={sec.instruction}
                          onChange={(e) =>
                            handleUpdateSection(idx, { instruction: e.target.value })
                          }
                          placeholder="Section instructions (e.g. 'All questions are compulsory. Show complete steps.')"
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* General Instructions & Circular Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    General Paper Instructions (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={generalInstructionsText}
                    onChange={(e) => setGeneralInstructionsText(e.target.value)}
                    placeholder="Extracted from uploaded pattern or enter instructions (one per line)"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Official Note to Subject Teachers (Optional)
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Strictly follow Term 1 uploaded blueprint."
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2.5 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 font-semibold text-stone-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sections.length === 0 || !validation.isValid || isParsingUpload}
                  className="px-5 py-2.5 rounded-xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Official Pattern for Teachers</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

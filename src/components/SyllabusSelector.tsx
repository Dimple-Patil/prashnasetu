import React, { useRef, useState, useEffect } from 'react';
import {
  BookOpen,
  FileUp,
  Check,
  FileText,
  X,
  Plus,
  Sparkles,
  Layers,
  CheckCircle2,
  UploadCloud,
  FileCheck,
  AlertCircle,
  RefreshCw,
  CheckSquare,
  Square,
  ArrowRight,
  Loader2,
  GraduationCap,
  BookmarkCheck,
  ListFilter,
  CheckCheck,
} from 'lucide-react';
import { ExtractedLesson } from '../types/exam';
import { CuratedSyllabus } from '../data/presets';
import { extractLessonsFromTextOrSubject } from '../utils/lessonExtractor';

export interface SyllabusSelectorProps {
  selectedSyllabusId?: string;
  onSelectCuratedSyllabus?: (syllabus: CuratedSyllabus) => void;
  selectedTopics: string[];
  onToggleTopic: (topic: string) => void;
  onAddCustomTopic: (topic: string) => void;
  uploadedFileName: string | null;
  uploadedFileSize: string | null;
  onFileUpload: (file: File, base64: string, textContent?: string) => void;
  onRemoveUploadedFile: () => void;
  rawSyllabusText: string;
  onRawTextChange: (text: string) => void;
  onResetTopics?: (topics: string[]) => void;
  // Enhanced Lesson extraction and generation
  subject?: string;
  grade?: string;
  extractedLessons?: ExtractedLesson[];
  onLessonsChange?: (lessons: ExtractedLesson[]) => void;
  onQuickGenerateWithLessons?: () => void;
  isGenerating?: boolean;
}

// Quick syllabus & chapter outline templates for 1-click loading & testing
const TEXTBOOK_TEMPLATES = [
  {
    label: 'Science (Class 10 NCERT)',
    subject: 'Science',
    fileLabel: 'Class_10_Science_Syllabus.pdf',
    text: `Unit 1: Chemical Reactions and Equations
- Types of chemical reactions: Combination, Decomposition, Displacement, Double Displacement, Oxidation and Reduction
- Balancing chemical equations and law of conservation of mass
- Effects of oxidation in everyday life: Corrosion and Rancidity

Unit 2: Acids, Bases and Salts
- Chemical properties of acids and bases: Reaction with metals, metal carbonates, and hydrogen carbonates
- Neutralization reaction and pH scale significance in soil, digestion & tooth decay
- Preparation and uses of Bleaching Powder, Baking Soda, Washing Soda, and Plaster of Paris

Unit 3: Metals and Non-Metals
- Physical and chemical properties of metals and non-metals
- Reactivity series and extraction of metals from ores (Roasting, Calcination, Refining)
- Formation and properties of ionic compounds; Prevention of corrosion and alloys

Unit 4: Life Processes
- Autotrophic and heterotrophic nutrition; human digestive system and enzymes
- Cellular respiration: Aerobic vs anaerobic pathways, ATP production, respiratory organs
- Double circulation in humans, structure of heart, and lymphatic system
- Human excretory system and nephron filtration mechanism

Unit 5: Control and Coordination
- Neuron structure, nerve impulse transmission, synapse, and reflex arc
- Human brain: Cerebrum, cerebellum, medulla oblongata
- Plant hormones (Auxins, Gibberellins, Cytokinins, Abscisic acid) and tropic movements
- Endocrine glands: Pituitary, Thyroid, Pancreas, Adrenal glands

Unit 6: Light - Reflection and Refraction
- Reflection by spherical mirrors: Concave and convex mirrors, ray diagrams, mirror formula
- Refraction through glass slab, Snell's law, refractive index
- Convex and concave lenses, lens formula, magnification, and power of a lens

Unit 7: Electricity & Magnetic Effects
- Ohm's law, factors affecting resistance, series and parallel resistor combinations
- Electric power, heating effect of electric current (Joule's law)
- Magnetic field lines due to current carrying conductor, solenoid, and Fleming's left hand rule`,
  },
  {
    label: 'मराठी कुमारभारती (इयत्ता १० वी)',
    subject: 'मराठी (Marathi Kumarbharati)',
    fileLabel: 'मराठी_कुमारभारती_इयत्ता_१०_अभ्यासक्रम.pdf',
    text: `विभाग १: गद्य व पद्य विभाग
धडा १: जय जय हे भारत देशा (मंगेश पाडगावकर - देशभक्तीपर गीत)
- मातृभूमीचे गौरवगीत आणि राष्ट्रीय एकात्मतेची भावना
- काव्याचा भावार्थ, रसग्रहण आणि देशप्रेमाची मूल्ये

धडा २: बोलतो मराठी (डॉ. नीलिमा गुंडी)
- मराठी भाषेचे समृद्ध वैभव आणि भाषिक बारकावे
- वाक्प्रचारांचे अचूक उपयोजन, म्हणी आणि शुद्धलेखन नियम

धडा ३: आजी : कुटुंबाचं आगळ (महेंद्र कदम)
- ग्रामीण समाजजीवन आणि एकत्र कुटुंब पद्धतीचे चित्रण
- कुटुंबाचा भक्कम आधार असणाऱ्या आजीचे व्यक्तिमत्त्व व संस्कार

विभाग २: प्राचीन काव्य व पद्य
धडा ४: उत्तम लक्षण (संत रामदास)
- आदर्श मानवाची लक्षणे, समाजप्रबोधन आणि नीतिनियम
- दासबोधातील श्लोकांचा अन्वय व मानवी मूल्ये

धडा ५: वसंतहृदय चैत्र (दुर्गा भागवत)
- निसर्गाचे बदलते रूप, चैत्रातील वृक्षलतांचे बहरणे व लालित्यपूर्ण ललित गद्य

विभाग ३: स्थूलवाचन व भाषाभ्यास
धडा ६: बालसाहित्यिका गिरिजा कीर (स्थूलवाचन - डॉ. विजय वाड)
- गिरिजा कीर यांच्या विपुल बालसाहित्याची वैशिष्ट्ये व संस्कारकथा

विभाग ४: व्याकरण व उपयोजित लेखन
धडा ७: व्याकरण (समास, अलंकार, वाक्प्रचार, शब्दसंपत्ती)
- कर्मधारय, द्विगु, द्वंद्व समास; रूपक व व्यतिरेक अलंकार; शुद्धलेखन
धडा ८: उपयोजित लेखन (पत्रलेखन, सारांश, जाहिरत व निबंध)
- औपचारिक व अनौपचारिक पत्र; परिच्छेदाचे सारांशलेखन; बातमी व प्रसंगलेखन`,
  },
  {
    label: 'हिंदी लोकभारती / स्पर्श (कक्षा १०)',
    subject: 'हिंदी (Hindi Sparsh / Lokbharati)',
    fileLabel: 'हिंदी_स्पर्श_कक्षा_१०_पाठ्यक्रम.pdf',
    text: `इकाई १: पद्य खंड
पाठ १: साखी (कबीरदास)
- नीतिपरक दोहे, अहंकार का त्याग, गुरु महिमा और ईश्वर की सर्वव्यापकता
- कबीर की सधुक्कड़ी भाषा और काव्य सौंदर्य

पाठ २: पद (मीराबाई)
- भगवान श्रीकृष्ण के प्रति अनन्य प्रेम, समर्पण और विरह वेदना

इकाई २: गद्य खंड
पाठ ३: बड़े भाई साहब (प्रेमचंद)
- बाल मनोविज्ञान, शिक्षा प्रणाली पर व्यंग्य और बड़े भाई का स्नेहपूर्ण अनुशासन
- अनुभव बनाम किताबी ज्ञान की प्रासंगिकता

पाठ ४: डायरी का एक पन्ना (सीताराम सेकसरिया)
- २६ जनवरी १९३१ के कोलकाता में स्वाधीनता दिवस का ऐतिहासिक आँखों देखा विवरण

पाठ ५: तताँरा-वामीरो कथा (लीलाधर मंडलोई)
- अंडमान निकोबार द्वीप समूह की रूढ़िवादिता को चुनौती देने वाले अमर प्रेम की लोककथा

इकाई ३: व्यावहारिक व्याकरण व रचनात्मक लेखन
पाठ ६: व्याकरण (पदबंध, वाक्य रूपांतरण, समास, मुहावरे)
- पदबंध के पाँच भेद; सरल, संयुक्त व मिश्र वाक्य; तत्पुरुष व कर्मधारय समास
पाठ ७: रचनात्मक लेखन (अनुच्छेद, औपचारिक पत्र, विज्ञापन, ई-मेल)
- समसामयिक विषयों पर निबंध व पत्र प्रारूप`,
  },
  {
    label: 'Mathematics (Class 10)',
    subject: 'Mathematics',
    fileLabel: 'Class_10_Mathematics_Syllabus.pdf',
    text: `Unit 1: Number Systems & Algebra
Lesson 1: Real Numbers and Polynomials
- Fundamental Theorem of Arithmetic (HCF & LCM)
- Proof of irrationality of √2, √3, √5
- Zeroes of a polynomial and relationship with coefficients of quadratic polynomials

Lesson 2: Pair of Linear Equations in Two Variables
- Graphical method and consistency criteria
- Algebraic methods: Substitution and Elimination methods
- Applications to upstream/downstream and work-time word problems

Lesson 3: Quadratic Equations and Arithmetic Progressions
- Standard form and solving quadratic equations by factorisation & quadratic formula
- Nature of roots using discriminant b² - 4ac
- nth term of an AP and sum of first n terms (Sn)

Unit 2: Geometry & Trigonometry
Lesson 4: Triangles and Coordinate Geometry
- Basic Proportionality Theorem (Thales theorem) and criteria for similarity (AAA, SSS, SAS)
- Distance formula and Section formula in Cartesian plane

Lesson 5: Introduction to Trigonometry
- Trigonometric ratios of acute angles, standard angles (0°, 30°, 45°, 60°, 90°)
- Fundamental identities: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ
- Heights and distances: Angles of elevation and depression

Lesson 6: Statistics and Probability
- Mean of grouped data (Direct and Assumed Mean methods)
- Mode and Median of grouped frequency distributions
- Classical probability of single and combined events`,
  },
];

export const SyllabusSelector: React.FC<SyllabusSelectorProps> = ({
  selectedTopics,
  onToggleTopic,
  onAddCustomTopic,
  uploadedFileName,
  uploadedFileSize,
  onFileUpload,
  onRemoveUploadedFile,
  rawSyllabusText,
  onRawTextChange,
  onResetTopics,
  subject = 'General Science',
  grade = 'Grade 10',
  extractedLessons: externalLessons,
  onLessonsChange,
  onQuickGenerateWithLessons,
  isGenerating = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newTopicInput, setNewTopicInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionStep, setExtractionStep] = useState<string>('');

  // Internal lessons state if not externally managed
  const [internalLessons, setInternalLessons] = useState<ExtractedLesson[]>(() => {
    return extractLessonsFromTextOrSubject({
      text: rawSyllabusText,
      fileName: uploadedFileName || '',
      subject,
      grade,
    });
  });

  const lessons = externalLessons && externalLessons.length > 0 ? externalLessons : internalLessons;

  const setLessons = (newLessons: ExtractedLesson[]) => {
    setInternalLessons(newLessons);
    if (onLessonsChange) {
      onLessonsChange(newLessons);
    }
  };

  // Trigger lesson extraction from server (with deterministic fallback)
  const fetchLessonsFromSource = async (
    textToUse?: string,
    base64ToUse?: string,
    fileNameToUse?: string
  ) => {
    setIsExtracting(true);
    setExtractionStep('Analyzing textbook chapters & curriculum structure...');

    try {
      const stepTimer1 = setTimeout(() => {
        setExtractionStep('Extracting lesson titles, subtopics & learning outcomes...');
      }, 700);

      const stepTimer2 = setTimeout(() => {
        setExtractionStep('Formulating unit-wise lesson blueprint...');
      }, 1500);

      const response = await fetch('/api/extract-lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToUse !== undefined ? textToUse : rawSyllabusText,
          fileName: fileNameToUse || uploadedFileName || '',
          subject,
          grade,
          pdfBase64: base64ToUse,
        }),
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      const data = await response.json();

      if (data.success && Array.isArray(data.lessons) && data.lessons.length > 0) {
        setLessons(data.lessons);

        // Sync topics checklist
        const topicsFromLessons = data.lessons
          .filter((l: ExtractedLesson) => l.selected !== false)
          .flatMap((l: ExtractedLesson) => [
            `Lesson ${l.lessonNumber}: ${l.title}`,
            ...l.topics.slice(0, 2),
          ]);
        if (onResetTopics) {
          onResetTopics(topicsFromLessons.slice(0, 15));
        }
      } else {
        throw new Error('Fallback needed');
      }
    } catch (err) {
      // Deterministic fallback
      const fallback = extractLessonsFromTextOrSubject({
        text: textToUse !== undefined ? textToUse : rawSyllabusText,
        fileName: fileNameToUse || uploadedFileName || '',
        subject,
        grade,
      });
      setLessons(fallback);
      const topicsFromLessons = fallback.flatMap((l) => [
        `Lesson ${l.lessonNumber}: ${l.title}`,
        ...l.topics.slice(0, 2),
      ]);
      if (onResetTopics) {
        onResetTopics(topicsFromLessons.slice(0, 15));
      }
    } finally {
      setIsExtracting(false);
      setExtractionStep('');
    }
  };

  const handleFileProcess = (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
    const isText =
      file.type === 'text/plain' ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.csv');

    const reader = new FileReader();

    if (isPdf) {
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1] || result;
        const placeholderText = `[Uploaded Official Syllabus / Outline: ${file.name}]\nStrict curriculum grounding active for ${subject}.`;
        onFileUpload(file, base64Data, placeholderText);

        // Automatically fetch lessons from uploaded document
        fetchLessonsFromSource(placeholderText, base64Data, file.name);
      };
      reader.readAsDataURL(file);
    } else if (isText) {
      reader.onload = () => {
        const text = reader.result as string;
        onFileUpload(file, '', text);
        onRawTextChange(text);

        // Automatically fetch lessons from uploaded text
        fetchLessonsFromSource(text, undefined, file.name);
      };
      reader.readAsText(file);
    } else {
      // Other document types
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1] || result;
        const textPlaceholder = `[Uploaded Syllabus / Chapter Outline: ${file.name}]`;
        onFileUpload(file, base64Data, textPlaceholder);
        fetchLessonsFromSource(textPlaceholder, base64Data, file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleToggleLesson = (lessonId: string) => {
    const updated = lessons.map((l) =>
      l.id === lessonId ? { ...l, selected: !l.selected } : l
    );
    setLessons(updated);

    // Sync selected topics
    const activeTopics = updated
      .filter((l) => l.selected)
      .flatMap((l) => [`Lesson ${l.lessonNumber}: ${l.title}`, ...l.topics.slice(0, 2)]);
    if (onResetTopics) {
      onResetTopics(activeTopics.slice(0, 16));
    }
  };

  const handleSelectAllLessons = (selectState: boolean) => {
    const updated = lessons.map((l) => ({ ...l, selected: selectState }));
    setLessons(updated);
    if (onResetTopics) {
      const activeTopics = selectState
        ? updated.flatMap((l) => [`Lesson ${l.lessonNumber}: ${l.title}`, ...l.topics.slice(0, 2)])
        : [];
      onResetTopics(activeTopics.slice(0, 16));
    }
  };

  const handleLoadTextbookTemplate = (tmpl: (typeof TEXTBOOK_TEMPLATES)[0]) => {
    onRawTextChange(tmpl.text);
    fetchLessonsFromSource(tmpl.text, undefined, tmpl.fileLabel);
    setActiveTab('upload');
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTopicInput.trim()) {
      onAddCustomTopic(newTopicInput.trim());
      setNewTopicInput('');
    }
  };

  const selectedLessonsCount = lessons.filter((l) => l.selected !== false).length;
  const totalEstimatedMarks = lessons
    .filter((l) => l.selected !== false)
    .reduce((sum, l) => sum + (l.estimatedMarks || 8), 0);

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center font-bold border border-amber-500/20 shrink-0">
            <UploadCloud className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif font-bold text-slate-900 text-base sm:text-lg">
                Syllabus &amp; Chapter Outline Upload (Lesson Fetcher)
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                AI Lesson Extractor Active
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload your syllabus PDF or chapter outline. The system will automatically fetch all lessons, chapters, and topics, and generate questions grounded strictly in them.
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto border border-slate-200/80">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'upload'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileUp className="w-3.5 h-3.5 text-amber-600" />
            <span>Upload Syllabus</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'paste'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-sky-600" />
            <span>Paste Outline / Chapters</span>
          </button>
        </div>
      </div>

      {/* Quick 1-Click Syllabus Previews for Easy Testing */}
      <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/70 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-amber-950">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Quick 1-Click Curriculum Samples (Test Instant Lesson Extraction):</span>
          </span>
          <span className="text-[11px] font-medium text-amber-800">
            Click any syllabus outline to load &amp; fetch lessons immediately
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {TEXTBOOK_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.label}
              type="button"
              onClick={() => handleLoadTextbookTemplate(tmpl)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-amber-100/60 text-slate-800 border border-amber-200 shadow-2xs hover:border-amber-400 transition active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>{tmpl.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Upload Textbook Document */}
      {activeTab === 'upload' && (
        <div className="space-y-3">
          {uploadedFileName ? (
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <FileCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900">
                      {uploadedFileName}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Lessons Extracted
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {uploadedFileSize || 'Curriculum Document'} • {lessons.length} lessons extracted from this file.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => fetchLessonsFromSource()}
                  disabled={isExtracting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
                  title="Re-run AI lesson extraction"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isExtracting ? 'animate-spin text-amber-600' : ''}`} />
                  <span>Re-fetch Lessons</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
                >
                  Replace File
                </button>
                <button
                  type="button"
                  onClick={onRemoveUploadedFile}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Remove uploaded syllabus"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition ${
                isDragging
                  ? 'border-amber-500 bg-amber-50/60'
                  : 'border-slate-300 hover:border-amber-400 bg-slate-50/70 hover:bg-slate-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.docx,.doc,.md,.png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileProcess(e.target.files[0]);
                  }
                }}
              />
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mb-3 shadow-xs">
                <FileUp className="w-7 h-7 text-amber-700" />
              </div>
              <p className="text-sm font-bold text-slate-900">
                Click to upload syllabus or drag &amp; drop file here
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Supports syllabus documents (.pdf), chapter outlines, word docs (.docx), or curriculum notes. As soon as you upload, lessons are extracted automatically!
              </p>
              <div className="flex items-center gap-2 mt-3 text-[11px] text-slate-500">
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono">PDF Document</span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono">Word DOCX</span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono">Plain Text</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Paste Syllabus Text Directly */}
      {activeTab === 'paste' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-800">
              Paste Chapter Outline or Syllabus Topics:
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchLessonsFromSource(rawSyllabusText)}
                disabled={isExtracting}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition flex items-center gap-1.5 shadow-xs"
              >
                {isExtracting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Fetch Lessons from Text</span>
              </button>
            </div>
          </div>
          <textarea
            rows={7}
            value={rawSyllabusText}
            onChange={(e) => onRawTextChange(e.target.value)}
            placeholder="Paste syllabus table of contents, curriculum units, or chapters:
e.g.
Unit 1: Chemical Reactions and Equations (Balancing, Redox, Corrosion)
Unit 2: Acids, Bases and Salts (pH scale, Salt preparation)
Unit 3: Metals and Non-Metals (Reactivity series, Metallurgy)"
            className="w-full text-xs font-mono p-3.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 leading-relaxed text-slate-800"
          />
        </div>
      )}

      {/* Extraction In-Progress Indicator */}
      {isExtracting && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 animate-pulse">
          <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-950">
              {extractionStep || 'Fetching lessons from uploaded textbook/syllabus...'}
            </div>
            <div className="text-[11px] text-amber-800 mt-0.5">
              Extracting chapters, key topics, subtopics, and mark weightages with Gemini AI.
            </div>
          </div>
        </div>
      )}

      {/* FEATURE: Fetched Lessons & Chapters Interactive Grid */}
      <div className="space-y-4 pt-2 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-600" />
              <h4 className="font-serif font-bold text-slate-900 text-sm sm:text-base">
                Fetched Lessons &amp; Chapters ({selectedLessonsCount} of {lessons.length} Selected)
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {totalEstimatedMarks} Marks Combined
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Select which fetched lessons you want to include in this exam. Questions and answer keys will be generated exclusively from selected lessons.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto text-xs">
            <button
              type="button"
              onClick={() => handleSelectAllLessons(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-700 hover:bg-slate-100 font-semibold border border-slate-200 transition"
            >
              <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>Select All</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectAllLessons(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-700 hover:bg-slate-100 font-semibold border border-slate-200 transition"
            >
              <Square className="w-3.5 h-3.5 text-slate-400" />
              <span>Deselect All</span>
            </button>
          </div>
        </div>

        {/* Lessons Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {lessons.map((lesson) => {
            const isSelected = lesson.selected !== false;
            return (
              <div
                key={lesson.id}
                onClick={() => handleToggleLesson(lesson.id)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 group ${
                  isSelected
                    ? 'border-amber-400 bg-amber-50/30 ring-1 ring-amber-300 shadow-xs'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white text-slate-600 opacity-70 hover:opacity-100'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-200 text-slate-600'
                      }`}>
                        Lesson {lesson.lessonNumber}
                      </span>
                      {lesson.unitName && (
                        <span className="text-[10px] font-medium text-slate-500 truncate max-w-[180px]">
                          {lesson.unitName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                        ~{lesson.estimatedMarks || 8}M
                      </span>
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center transition ${
                        isSelected
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'border border-slate-300 bg-white text-transparent'
                      }`}>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </div>
                  </div>

                  <h5 className="font-bold text-sm text-slate-900 leading-snug">
                    {lesson.title}
                  </h5>

                  {lesson.summary && (
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {lesson.summary}
                    </p>
                  )}
                </div>

                {/* Topics & Key Concepts Chips */}
                {lesson.topics && lesson.topics.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-100">
                    {lesson.topics.slice(0, 4).map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium px-2 py-0.5 rounded bg-white border border-slate-200/90 text-slate-700 truncate max-w-[200px]"
                      >
                        {t}
                      </span>
                    ))}
                    {lesson.topics.length > 4 && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 text-slate-500">
                        +{lesson.topics.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 1-Click Direct "Generate Questions for Selected Lessons" CTA Button */}
        {onQuickGenerateWithLessons && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onQuickGenerateWithLessons}
              disabled={selectedLessonsCount === 0 || isGenerating}
              className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 hover:from-amber-500 hover:to-amber-700 transition shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-200" />
                  <span>Generating Questions &amp; Attached Answer Key...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    Generate Question Paper &amp; Answer Key from {selectedLessonsCount} Selected Lessons
                  </span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Active Topics Breakdown */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-600" />
            <span>Curriculum Topic Tags Included ({selectedTopics.length}):</span>
          </label>
          <div className="flex items-center gap-2 text-[11px]">
            {selectedTopics.length > 0 && onResetTopics && (
              <button
                type="button"
                onClick={() => onResetTopics([])}
                className="text-slate-500 hover:text-rose-600 font-medium"
              >
                Clear All Topics
              </button>
            )}
            <span className="text-slate-400">Click chip to remove</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 min-h-[38px] p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          {selectedTopics.map((topic) => (
            <span
              key={topic}
              onClick={() => onToggleTopic(topic)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-white text-slate-800 border border-slate-200 shadow-xs cursor-pointer hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition group select-none"
              title="Click to remove from this exam"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              <span className="truncate max-w-[280px]">{topic}</span>
              <X className="w-3 h-3 text-slate-400 group-hover:text-rose-600 shrink-0" />
            </span>
          ))}

          {selectedTopics.length === 0 && (
            <div className="text-xs text-amber-800 flex items-center gap-1.5 py-0.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>No topics currently selected. Type a custom chapter below or select lessons above.</span>
            </div>
          )}
        </div>

        {/* Add custom topic input */}
        <form onSubmit={handleAddTopic} className="flex gap-2 pt-1">
          <input
            type="text"
            value={newTopicInput}
            onChange={(e) => setNewTopicInput(e.target.value)}
            placeholder="Type a custom topic or sub-concept (e.g. 'Ohm\'s Law & Resistor Combinations') and press Enter..."
            className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1 px-3.5 py-2 text-xs font-bold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Add Topic</span>
          </button>
        </form>
      </div>

      {/* Prominent Attached Answer Key Guarantee Notice */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 flex items-start gap-3 text-xs">
        <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-bold text-amber-950 flex items-center gap-2">
            <span>Official Answer Key &amp; Step-by-Step Marking Scheme Attached</span>
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-200/70 text-amber-900">
              Included
            </span>
          </div>
          <p className="text-amber-800/90 leading-relaxed text-[11px]">
            Every question generated from your fetched lessons includes model answers, step-by-step marking rubrics (formula, substitution, calculations, units), and Bloom's cognitive taxonomy level. Downloadable as an official combined PDF upon Principal authorization.
          </p>
        </div>
      </div>
    </div>
  );
};

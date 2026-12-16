import React, { useState } from 'react';
import {
  HelpCircle,
  X,
  Layers,
  Award,
  Sparkles,
  Check,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { DifficultyRatio, ExamType, COGNITIVE_LEVEL_METADATA } from '../types/exam';

interface BloomTaxonomyHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyRatio?: (ratio: DifficultyRatio, examType?: ExamType) => void;
}

interface DifficultyPresetGuide {
  title: string;
  examType: ExamType;
  recommendedRatio: DifficultyRatio;
  duration: string;
  marksRange: string;
  purpose: string;
  bloomFocus: string;
  recommendedSections: string;
}

export const DIFFICULTY_PRESET_GUIDES: DifficultyPresetGuide[] = [
  {
    title: 'Unit Test / Periodic Test',
    examType: 'unit_test',
    recommendedRatio: { easy: 50, medium: 40, hard: 10 },
    duration: '45 Minutes',
    marksRange: '20 – 25 Marks',
    purpose: 'Diagnostic check for 1-2 chapters. Builds student confidence and verifies immediate factual grasp.',
    bloomFocus: 'Dominant L1 Recall (40%) & L2 Comprehension (40%), with light L3 Application (20%).',
    recommendedSections: 'MCQs (5M), Short Conceptual Qs (10M), 1 Application Problem (5M).',
  },
  {
    title: 'Mid-Term Examination',
    examType: 'midterm_exam',
    recommendedRatio: { easy: 35, medium: 45, hard: 20 },
    duration: '90 Minutes (1.5 Hours)',
    marksRange: '40 – 50 Marks',
    purpose: 'Formative evaluation assessing broad term syllabus coverage with structured step-by-step rubrics.',
    bloomFocus: 'Balanced spread from L1 Recall (20%) up through L4 Analysis (25%) and L5 Evaluation (10%).',
    recommendedSections: 'Section A: MCQs (10M), Section B: Short Answers (10M), Section C: Working Steps (12M), Section D: HOTS (8M).',
  },
  {
    title: 'Semester Final Examination',
    examType: 'semester_exam',
    recommendedRatio: { easy: 30, medium: 45, hard: 25 },
    duration: '180 Minutes (3 Hours)',
    marksRange: '80 – 100 Marks',
    purpose: 'Comprehensive summative evaluation reflecting official board patterns (Maharashtra SSC, CBSE, ICSE).',
    bloomFocus: 'Full spectrum: L1 (15%), L2 (25%), L3 (25%), L4 (15%), L5 (10%), L6 Creative Synthesis (10%).',
    recommendedSections: '5 Sections with internal choice options in long answer and creative essay writing.',
  },
  {
    title: 'Speed Diagnostic Practice Quiz',
    examType: 'practice_quiz',
    recommendedRatio: { easy: 60, medium: 30, hard: 10 },
    duration: '20 Minutes',
    marksRange: '15 Marks',
    purpose: 'Rapid classroom warm-up, entrance preparation, or quick student self-assessment.',
    bloomFocus: 'Primarily L1 Recall (60%) and L2 Direct Understanding (30%) with instantaneous feedback.',
    recommendedSections: '15 Objective Multiple Choice Questions with 4 answer options each.',
  },
];

const BLOOM_LEVEL_DETAILS = [
  {
    level: 'L1',
    name: 'Remembering (Recall)',
    key: 'remembering',
    verbs: 'Define, State, List, Recall, Identify, Label, Name, Match',
    description: 'Retrieving relevant factual knowledge from long-term memory. Testing memorized definitions, formulas, dates, and nomenclature.',
    sampleQuestion: 'Define Ohm\'s Law. State the SI unit of electric potential difference.',
    idealPercentage: '15% – 20%',
    badgeColor: 'bg-sky-50 text-sky-800 border-sky-300',
    barColor: 'bg-sky-500',
  },
  {
    level: 'L2',
    name: 'Understanding (Comprehension)',
    key: 'understanding',
    verbs: 'Explain, Describe, Paraphrase, Summarize, Interpret, Illustrate',
    description: 'Constructing meaning from oral, written, and graphic messages. Testing ability to explain concepts in one\'s own words.',
    sampleQuestion: 'Explain why water droplets form on the outer surface of a glass containing ice-cold water.',
    idealPercentage: '20% – 25%',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    barColor: 'bg-emerald-500',
  },
  {
    level: 'L3',
    name: 'Applying (Application)',
    key: 'applying',
    verbs: 'Calculate, Solve, Execute, Demonstrate, Implement, Compute',
    description: 'Carrying out or using a procedure in a given situation. Solving numericals, applying grammatical rules, or using geometric theorems.',
    sampleQuestion: 'An electric bulb is rated 220V and 100W. Calculate the resistance and electric current when operated on 110V.',
    idealPercentage: '20% – 25%',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-300',
    barColor: 'bg-amber-500',
  },
  {
    level: 'L4',
    name: 'Analyzing (Analysis)',
    key: 'analyzing',
    verbs: 'Differentiate, Compare, Contrast, Categorize, Deconstruct, Examine',
    description: 'Breaking material into constituent parts and detecting relationships. Comparing two chemical reactions, biological organs, or historical periods.',
    sampleQuestion: 'Differentiate between Mitosis and Meiosis based on: (a) site of occurrence (b) number of daughter cells (c) chromosome count.',
    idealPercentage: '15% – 20%',
    badgeColor: 'bg-purple-50 text-purple-800 border-purple-300',
    barColor: 'bg-purple-500',
  },
  {
    level: 'L5',
    name: 'Evaluating (Assessment)',
    key: 'evaluating',
    verbs: 'Justify, Critique, Judge, Appraise, Assess, Defend, Recommend',
    description: 'Making judgements based on criteria and standards. Critiquing an author\'s perspective, evaluating environmental policies, or justifying solutions.',
    sampleQuestion: 'Justify with scientific reasoning why nuclear power plants are considered both an energy solution and an ecological hazard.',
    idealPercentage: '10% – 15%',
    badgeColor: 'bg-rose-50 text-rose-800 border-rose-300',
    barColor: 'bg-rose-500',
  },
  {
    level: 'L6',
    name: 'Creating (Creative Synthesis)',
    key: 'creating',
    verbs: 'Compose, Design, Construct, Formulate, Write, Synthesize, Plan',
    description: 'Putting elements together to form a novel, coherent whole or reorganize elements into a new pattern. Applied composition, formal letters, and design.',
    sampleQuestion: 'Compose a formal letter to the Municipal Commissioner regarding the urgent repair of roads and drainage before the monsoon season.',
    idealPercentage: '5% – 10%',
    badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-300',
    barColor: 'bg-indigo-500',
  },
];

export const BloomTaxonomyHelpModal: React.FC<BloomTaxonomyHelpModalProps> = ({
  isOpen,
  onClose,
  onApplyRatio,
}) => {
  const [activeTab, setActiveTab] = useState<'levels' | 'presets'>('levels');
  const [appliedPresetType, setAppliedPresetType] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApply = (guide: DifficultyPresetGuide) => {
    if (onApplyRatio) {
      onApplyRatio(guide.recommendedRatio, guide.examType);
      setAppliedPresetType(guide.examType);
      setTimeout(() => {
        setAppliedPresetType(null);
        onClose();
      }, 900);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-stone-900 via-slate-900 to-amber-950 px-6 py-5 text-white flex items-center justify-between border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-amber-200">
                  Bloom's Taxonomy L1–L6 Pedagogical Guide
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  NEP 2020 Aligned
                </span>
              </div>
              <p className="text-xs text-stone-300">
                Cognitive level progression and recommended difficulty distribution for school examinations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="border-b border-stone-200 px-6 pt-3 bg-stone-50 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('levels')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'levels'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>The 6 Bloom Levels (L1 to L6)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'presets'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Exam Type Difficulty Presets</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Tab 1: The 6 Bloom Levels */}
          {activeTab === 'levels' && (
            <div className="space-y-4">
              <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  PrashnaSetu enforces <strong>strict ascending order</strong> in every generated paper: questions start with pure recall (L1) and systematically advance to creative synthesis (L6) so students experience confidence before encountering Higher-Order Thinking Skills (HOTS).
                </p>
              </div>

              <div className="space-y-3">
                {BLOOM_LEVEL_DETAILS.map((item) => (
                  <div
                    key={item.level}
                    className="p-4 rounded-2xl border border-stone-200 bg-white hover:border-amber-300 transition shadow-2xs space-y-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-black px-2.5 py-0.5 rounded-lg border ${item.badgeColor}`}>
                          {item.level}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900">
                          {item.name}
                        </h4>
                      </div>
                      <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full self-start sm:self-auto">
                        Ideal Weight: {item.idealPercentage}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-stone-100 text-[11px]">
                      <div>
                        <span className="font-bold text-stone-700 block">Command Verbs:</span>
                        <span className="text-amber-800 font-medium">{item.verbs}</span>
                      </div>
                      <div>
                        <span className="font-bold text-stone-700 block">Exemplar Question:</span>
                        <span className="text-stone-500 italic">"{item.sampleQuestion}"</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Exam Type Difficulty Presets */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <p className="text-xs text-stone-600">
                Recommended difficulty calibrations aligned with school terms and board evaluation standards. Click <strong>"Apply to Blueprint"</strong> to immediately set the ratio:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {DIFFICULTY_PRESET_GUIDES.map((guide) => {
                  const isApplied = appliedPresetType === guide.examType;
                  return (
                    <div
                      key={guide.examType}
                      className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col justify-between hover:border-amber-400 transition space-y-3 shadow-2xs"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm text-slate-950">
                            {guide.title}
                          </h4>
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {guide.marksRange}
                          </span>
                        </div>

                        {/* Tri-color Difficulty Breakdown */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold">
                            <span className="text-emerald-700">Easy: {guide.recommendedRatio.easy}%</span>
                            <span className="text-amber-700">Med: {guide.recommendedRatio.medium}%</span>
                            <span className="text-rose-700">Hard: {guide.recommendedRatio.hard}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full overflow-hidden flex bg-stone-100">
                            <div style={{ width: `${guide.recommendedRatio.easy}%` }} className="bg-emerald-500" />
                            <div style={{ width: `${guide.recommendedRatio.medium}%` }} className="bg-amber-500" />
                            <div style={{ width: `${guide.recommendedRatio.hard}%` }} className="bg-rose-500" />
                          </div>
                        </div>

                        <p className="text-xs text-stone-600 leading-snug">
                          {guide.purpose}
                        </p>

                        <div className="text-[11px] text-stone-500 bg-stone-50 p-2.5 rounded-xl border border-stone-200/60 space-y-1">
                          <div>
                            <span className="font-bold text-stone-700">Bloom's Focus: </span>
                            <span>{guide.bloomFocus}</span>
                          </div>
                          <div>
                            <span className="font-bold text-stone-700">Structure: </span>
                            <span>{guide.recommendedSections}</span>
                          </div>
                        </div>
                      </div>

                      {onApplyRatio && (
                        <button
                          type="button"
                          onClick={() => handleApply(guide)}
                          className={`w-full py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                            isApplied
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-900 hover:bg-slate-800 text-white active:scale-95 shadow-xs'
                          }`}
                        >
                          {isApplied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Applied to Blueprint!</span>
                            </>
                          ) : (
                            <>
                              <span>Apply to Blueprint</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

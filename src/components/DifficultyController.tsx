import React from 'react';
import { Sliders, Award, Sparkles, Brain, CheckCircle2, HelpCircle, ShieldAlert, Zap } from 'lucide-react';
import { DifficultyRatio, OverallDifficultyTier } from '../types/exam';

interface DifficultyControllerProps {
  difficultyRatio: DifficultyRatio;
  onChange: (ratio: DifficultyRatio) => void;
  examType: string;
  onOpenBloomHelp?: () => void;
  difficultyTier?: OverallDifficultyTier;
  onTierChange?: (tier: OverallDifficultyTier) => void;
}

export const DifficultyController: React.FC<DifficultyControllerProps> = ({
  difficultyRatio,
  onChange,
  examType,
  onOpenBloomHelp,
  difficultyTier = 'medium',
  onTierChange,
}) => {
  const handleSelectTier = (tier: OverallDifficultyTier) => {
    if (onTierChange) {
      onTierChange(tier);
    }
    if (tier === 'easy') {
      onChange({ easy: 60, medium: 30, hard: 10 });
    } else if (tier === 'medium') {
      onChange({ easy: 35, medium: 45, hard: 20 });
    } else if (tier === 'hard') {
      onChange({ easy: 15, medium: 40, hard: 45 });
    }
  };

  const handleSliderChange = (
    type: 'easy' | 'medium' | 'hard',
    value: number
  ) => {
    if (onTierChange && difficultyTier !== 'custom') {
      onTierChange('custom');
    }

    // Rebalance other two sliders so total equals 100%
    const current = { ...difficultyRatio };
    current[type] = value;

    const others = (['easy', 'medium', 'hard'] as const).filter(
      (k) => k !== type
    );
    const remaining = 100 - value;

    const currentOtherSum = current[others[0]] + current[others[1]];
    if (currentOtherSum === 0) {
      current[others[0]] = Math.round(remaining / 2);
      current[others[1]] = remaining - current[others[0]];
    } else {
      const ratio0 = current[others[0]] / currentOtherSum;
      current[others[0]] = Math.round(remaining * ratio0);
      current[others[1]] = remaining - current[others[0]];
    }

    onChange(current);
  };

  const applyPreset = (preset: { easy: number; medium: number; hard: number }) => {
    if (onTierChange) {
      if (preset.easy >= 50) onTierChange('easy');
      else if (preset.hard >= 35) onTierChange('hard');
      else onTierChange('medium');
    }
    onChange(preset);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-semibold">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">
              Difficulty Level &amp; Cognitive Rigor
            </h3>
            <p className="text-xs text-slate-500">
              The AI engine will tailor question complexity, distractors, and expected answer rubrics to your choice
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onOpenBloomHelp && (
            <button
              type="button"
              onClick={onOpenBloomHelp}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition"
              title="Open Bloom's Taxonomy Guide & Difficulty Presets"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>Bloom's L1-L6 Guide</span>
            </button>
          )}

          {/* Total Check */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {difficultyRatio.easy + difficultyRatio.medium + difficultyRatio.hard}% Target Total
          </span>
        </div>
      </div>

      {/* Prominent 3-Tier AI Difficulty Adjustment Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-600" />
            <span>Select AI Question Generator Difficulty Level:</span>
          </span>
          <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">
            Active: {difficultyTier.toUpperCase()}
          </span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Easy Level */}
          <button
            type="button"
            onClick={() => handleSelectTier('easy')}
            className={`p-3.5 rounded-xl border text-left transition-all relative ${
              difficultyTier === 'easy'
                ? 'border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500/20 shadow-xs'
                : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-emerald-900 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Easy / Foundational</span>
              </span>
              {difficultyTier === 'easy' && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-200 text-emerald-900">
                  Selected
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-600 mt-1 leading-snug">
              Direct stems, fundamental definitions &amp; basic formula substitution. Ideal for unit tests, foundational practice, and remedial batches.
            </p>
            <div className="text-[10px] font-semibold text-emerald-700 mt-2">
              Ratio: 60% Easy • 30% Med • 10% Hard
            </div>
          </button>

          {/* Medium Level */}
          <button
            type="button"
            onClick={() => handleSelectTier('medium')}
            className={`p-3.5 rounded-xl border text-left transition-all relative ${
              difficultyTier === 'medium'
                ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/20 shadow-xs'
                : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-amber-950 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Medium / Standard Board</span>
              </span>
              {difficultyTier === 'medium' && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-200 text-amber-900">
                  Selected
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-600 mt-1 leading-snug">
              Official SSC/CBSE/ICSE board standard. Balanced mix of conceptual comprehension, derivations, and standard problem-solving.
            </p>
            <div className="text-[10px] font-semibold text-amber-800 mt-2">
              Ratio: 35% Easy • 45% Med • 20% Hard
            </div>
          </button>

          {/* Hard Level */}
          <button
            type="button"
            onClick={() => handleSelectTier('hard')}
            className={`p-3.5 rounded-xl border text-left transition-all relative ${
              difficultyTier === 'hard'
                ? 'border-rose-500 bg-rose-50/80 ring-2 ring-rose-500/20 shadow-xs'
                : 'border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-rose-950 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Hard / HOTS &amp; Honors</span>
              </span>
              {difficultyTier === 'hard' && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-200 text-rose-900">
                  Selected
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-600 mt-1 leading-snug">
              High-order thinking (Bloom L4-L6), multi-step problems, nuanced distractors, and exacting step-wise marking rubrics.
            </p>
            <div className="text-[10px] font-semibold text-rose-700 mt-2">
              Ratio: 15% Easy • 40% Med • 45% Hard
            </div>
          </button>
        </div>
      </div>

      {/* Tri-Color Distribution Visualization */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between text-xs font-medium text-slate-600">
          <span className="text-emerald-700 font-semibold">Easy: {difficultyRatio.easy}%</span>
          <span className="text-amber-700 font-semibold">Medium: {difficultyRatio.medium}%</span>
          <span className="text-rose-700 font-semibold">Hard (HOTS): {difficultyRatio.hard}%</span>
        </div>
        <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100 p-0.5 border border-slate-200">
          <div
            style={{ width: `${difficultyRatio.easy}%` }}
            className="bg-emerald-500 rounded-l-full transition-all duration-300"
            title={`Easy: ${difficultyRatio.easy}%`}
          />
          <div
            style={{ width: `${difficultyRatio.medium}%` }}
            className="bg-amber-500 transition-all duration-300"
            title={`Medium: ${difficultyRatio.medium}%`}
          />
          <div
            style={{ width: `${difficultyRatio.hard}%` }}
            className="bg-rose-500 rounded-r-full transition-all duration-300"
            title={`Hard: ${difficultyRatio.hard}%`}
          />
        </div>
      </div>

      {/* Preset Profiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => applyPreset({ easy: 50, medium: 40, hard: 10 })}
          className={`px-3 py-2 text-xs rounded-xl border text-left font-medium transition ${
            difficultyRatio.easy === 50 && difficultyRatio.medium === 40 && difficultyRatio.hard === 10
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-semibold shadow-xs'
              : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
          }`}
        >
          <div className="font-semibold text-slate-900">Foundational</div>
          <div className="text-[11px] text-slate-500">50% · 40% · 10%</div>
        </button>

        <button
          type="button"
          onClick={() => applyPreset({ easy: 40, medium: 40, hard: 20 })}
          className={`px-3 py-2 text-xs rounded-xl border text-left font-medium transition ${
            difficultyRatio.easy === 40 && difficultyRatio.medium === 40 && difficultyRatio.hard === 20
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-semibold shadow-xs'
              : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
          }`}
        >
          <div className="font-semibold text-slate-900">Standard Board</div>
          <div className="text-[11px] text-slate-500">40% · 40% · 20%</div>
        </button>

        <button
          type="button"
          onClick={() => applyPreset({ easy: 25, medium: 50, hard: 25 })}
          className={`px-3 py-2 text-xs rounded-xl border text-left font-medium transition ${
            difficultyRatio.easy === 25 && difficultyRatio.medium === 50 && difficultyRatio.hard === 25
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-semibold shadow-xs'
              : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
          }`}
        >
          <div className="font-semibold text-slate-900">Semester Rigor</div>
          <div className="text-[11px] text-slate-500">25% · 50% · 25%</div>
        </button>

        <button
          type="button"
          onClick={() => applyPreset({ easy: 15, medium: 45, hard: 40 })}
          className={`px-3 py-2 text-xs rounded-xl border text-left font-medium transition ${
            difficultyRatio.easy === 15 && difficultyRatio.medium === 45 && difficultyRatio.hard === 40
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-semibold shadow-xs'
              : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
          }`}
        >
          <div className="font-semibold text-slate-900">Honors / HOTS</div>
          <div className="text-[11px] text-slate-500">15% · 45% · 40%</div>
        </button>
      </div>

      {/* Individual Adjusters */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Easy (Knowledge Recall &amp; Direct Terms)
            </span>
            <span className="font-semibold text-emerald-600">{difficultyRatio.easy}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={80}
            value={difficultyRatio.easy}
            onChange={(e) => handleSliderChange('easy', Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Medium (Application, Derivation &amp; Solving)
            </span>
            <span className="font-semibold text-amber-600">{difficultyRatio.medium}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={80}
            value={difficultyRatio.medium}
            onChange={(e) => handleSliderChange('medium', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Hard (Critical Thinking, Case Synthesis &amp; HOTS)
            </span>
            <span className="font-semibold text-rose-600">{difficultyRatio.hard}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={70}
            value={difficultyRatio.hard}
            onChange={(e) => handleSliderChange('hard', Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

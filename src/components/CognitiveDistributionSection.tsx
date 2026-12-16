import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import {
  BarChart3,
  PieChart as PieIcon,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Info,
  Filter,
  TrendingUp,
  Brain,
  Award,
  BookOpen,
  Target,
  Compass,
} from 'lucide-react';
import { ExamPaper } from '../types/exam';
import {
  aggregateCognitiveDistribution,
  CognitiveLevelStat,
} from '../utils/cognitiveAnalytics';
import { SubjectIconBadge } from './SubjectIcon';

interface CognitiveDistributionSectionProps {
  exams: ExamPaper[];
  onNavigateToBlueprint?: (subjectPreset?: string) => void;
}

export const CognitiveDistributionSection: React.FC<CognitiveDistributionSectionProps> = ({
  exams,
  onNavigateToBlueprint,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [activeChartTab, setActiveChartTab] = useState<'bar' | 'marks' | 'donut' | 'radar'>('bar');

  // Compute aggregated distribution using memoization
  const analytics = useMemo(() => {
    return aggregateCognitiveDistribution(exams, selectedSubject);
  }, [exams, selectedSubject]);

  if (exams.length === 0) {
    return (
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 mx-auto flex items-center justify-center">
          <BarChart3 className="w-6 h-6" />
        </div>
        <h3 className="font-serif font-black text-lg text-slate-900">
          Cognitive Level Analytics (No Question Papers Yet)
        </h3>
        <p className="text-xs text-stone-500 max-w-md mx-auto">
          Bloom&apos;s L1–L6 distribution charts and pedagogical balance metrics will populate automatically once question papers are generated.
        </p>
        {onNavigateToBlueprint && (
          <button
            type="button"
            onClick={() => onNavigateToBlueprint()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Generate First Question Paper</span>
          </button>
        )}
      </section>
    );
  }

  // Bar chart data preparation
  const barChartData = analytics.levelStats.map((item) => ({
    name: `${item.code} ${item.name}`,
    code: item.code,
    fullLabel: `${item.code}: ${item.name}`,
    questions: item.questionCount,
    marks: item.totalMarks,
    percentage: item.percentage,
    color: item.color,
    description: item.description,
  }));

  // Donut chart data preparation
  const donutChartData = analytics.tierStats.map((tier) => ({
    name: tier.name,
    value: tier.questionCount,
    marks: tier.totalMarks,
    percentage: tier.percentage,
    target: tier.targetRange,
    levels: tier.levels,
    color: tier.color,
  }));

  // Radar chart data preparation
  const radarChartData = analytics.pedagogicalRadar.map((p) => ({
    subject: p.dimension,
    shortCode: p.shortCode,
    actual: p.actualPercentage,
    benchmark: p.benchmarkPercentage,
    questions: p.actualQuestions,
    marks: p.actualMarks,
    fullMark: 40,
  }));

  // Custom Tooltip for Bar Chart
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl border border-amber-500/30 text-xs space-y-1.5 max-w-xs">
          <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
            <span className="font-bold text-amber-300">{data.fullLabel}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 font-mono">
              {data.percentage}% of exam
            </span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Questions Count:</span>
            <span className="font-bold text-white">{data.questions}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Total Marks:</span>
            <span className="font-bold text-emerald-400">{data.marks} Marks</span>
          </div>
          <p className="text-[11px] text-slate-400 pt-1 italic">
            {data.description}
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Donut Chart
  const CustomDonutTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl border border-amber-500/30 text-xs space-y-1.5">
          <div className="flex items-center gap-2 border-b border-slate-700 pb-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: data.color }}
            />
            <span className="font-bold text-amber-300">{data.name}</span>
          </div>
          <div className="text-[11px] text-slate-400">{data.levels}</div>
          <div className="flex justify-between gap-4 text-slate-300">
            <span>Questions:</span>
            <span className="font-bold text-white">{data.value} ({data.percentage}%)</span>
          </div>
          <div className="flex justify-between gap-4 text-slate-300">
            <span>Target Band:</span>
            <span className="font-mono text-amber-200">{data.target}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Radar Chart
  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl border border-amber-500/30 text-xs space-y-1.5">
          <div className="font-bold text-amber-300 border-b border-slate-700 pb-1">
            {data.subject}
          </div>
          <div className="flex justify-between gap-4 text-slate-300">
            <span>Your Actual Weight:</span>
            <span className="font-bold text-amber-400">{data.actual}% ({data.questions} Qs, {data.marks}M)</span>
          </div>
          <div className="flex justify-between gap-4 text-slate-300">
            <span>NEP 2020 Benchmark:</span>
            <span className="font-bold text-emerald-400">{data.benchmark}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-800 border border-amber-400/30 flex items-center justify-center font-bold">
              <BarChart3 className="w-4 h-4 text-amber-700" />
            </div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-slate-900">
              Cognitive Rigor &amp; Curriculum Distribution (L1–L6)
            </h2>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
              Recharts Engine
            </span>
          </div>
          <p className="text-xs text-stone-500">
            Visualizes Bloom's Taxonomy question distribution across all {analytics.totalExams} examination papers ({analytics.totalQuestions} questions) to maintain balanced curriculum coverage.
          </p>
        </div>

        {/* Controls: Chart Type Switcher & Subject Filter */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Chart View Switcher */}
          <div className="flex items-center bg-stone-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveChartTab('bar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeChartTab === 'bar'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-600" />
              <span>Questions</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveChartTab('marks')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeChartTab === 'marks'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              <span>Marks</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveChartTab('donut')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeChartTab === 'donut'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <PieIcon className="w-3.5 h-3.5 text-indigo-600" />
              <span>Tiers</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveChartTab('radar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeChartTab === 'radar'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-rose-600" />
              <span>Pedagogical Radar</span>
            </button>
          </div>

          {/* Subject Filter Dropdown */}
          <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-xl text-xs">
            <Filter className="w-3.5 h-3.5 text-stone-400" />
            <label htmlFor="subject-filter" className="text-stone-500 font-medium">Subject:</label>
            <select
              id="subject-filter"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-transparent text-slate-900 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">All Subjects ({exams.length} papers)</option>
              {analytics.availableSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4 Quick Metric Cards: Foundational, Application, HOTS, & Total */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Questions Metric */}
        <div className="bg-stone-50/70 p-4 rounded-2xl border border-stone-200 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Exam Sample Base
            </span>
            <div className="text-2xl font-serif font-black text-slate-900 mt-1">
              {analytics.totalQuestions}{' '}
              <span className="text-sm font-sans font-medium text-stone-500">
                Questions
              </span>
            </div>
          </div>
          <div className="text-[11px] text-stone-500 mt-2 flex items-center justify-between border-t border-stone-200/60 pt-2">
            <span>{analytics.totalMarks} Total Marks</span>
            <span className="font-semibold text-amber-800">{analytics.totalExams} Papers</span>
          </div>
        </div>

        {/* Foundational Tier (L1 + L2) */}
        <div className="bg-sky-50/60 p-4 rounded-2xl border border-sky-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
                Foundational (L1 &amp; L2)
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 font-bold">
                Target: 35-45%
              </span>
            </div>
            <div className="text-2xl font-serif font-black text-sky-950 mt-1">
              {analytics.tierStats[0].percentage}%{' '}
              <span className="text-xs font-sans font-medium text-sky-700">
                ({analytics.tierStats[0].questionCount} Qs)
              </span>
            </div>
          </div>
          <div className="text-[11px] text-sky-800 mt-2 border-t border-sky-200/60 pt-2 flex items-center justify-between">
            <span>Recall &amp; Comprehension</span>
            <span className="font-bold">{analytics.tierStats[0].totalMarks}M</span>
          </div>
        </div>

        {/* Application Tier (L3 + L4) */}
        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Application (L3 &amp; L4)
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                Target: 35-45%
              </span>
            </div>
            <div className="text-2xl font-serif font-black text-amber-950 mt-1">
              {analytics.tierStats[1].percentage}%{' '}
              <span className="text-xs font-sans font-medium text-amber-700">
                ({analytics.tierStats[1].questionCount} Qs)
              </span>
            </div>
          </div>
          <div className="text-[11px] text-amber-800 mt-2 border-t border-amber-200/60 pt-2 flex items-center justify-between">
            <span>Problem Solving &amp; Analysis</span>
            <span className="font-bold">{analytics.tierStats[1].totalMarks}M</span>
          </div>
        </div>

        {/* HOTS Tier (L5 + L6) */}
        <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">
                HOTS Rigor (L5 &amp; L6)
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-900 font-bold">
                Target: 15-25%
              </span>
            </div>
            <div className="text-2xl font-serif font-black text-indigo-950 mt-1">
              {analytics.tierStats[2].percentage}%{' '}
              <span className="text-xs font-sans font-medium text-indigo-700">
                ({analytics.tierStats[2].questionCount} Qs)
              </span>
            </div>
          </div>
          <div className="text-[11px] text-indigo-800 mt-2 border-t border-indigo-200/60 pt-2 flex items-center justify-between">
            <span>Evaluation &amp; Synthesis</span>
            <span className="font-bold">{analytics.tierStats[2].totalMarks}M</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Recharts Visualization Card */}
      <div className="bg-stone-50/50 rounded-2xl p-4 sm:p-6 border border-stone-200">
        {activeChartTab === 'bar' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Question Count by Bloom's Taxonomy Level (L1 to L6)
                </h3>
                <p className="text-xs text-stone-500">
                  Shows frequency of questions across each cognitive tier.
                </p>
              </div>
              <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                Ascending Difficulty Ramp
              </span>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barChartData}
                  margin={{ top: 15, right: 20, left: -10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar
                    dataKey="questions"
                    name="Questions Count"
                    radius={[8, 8, 0, 0]}
                    animationDuration={600}
                  >
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeChartTab === 'marks' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Marks Allocation by Cognitive Level (L1 to L6)
                </h3>
                <p className="text-xs text-stone-500">
                  Shows actual scoring weightage assigned to each cognitive level.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                {analytics.totalMarks} Total Marks Analyzed
              </span>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barChartData}
                  margin={{ top: 15, right: 20, left: -10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar
                    dataKey="marks"
                    name="Total Marks"
                    radius={[8, 8, 0, 0]}
                    animationDuration={600}
                  >
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-marks-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeChartTab === 'donut' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomDonutTooltip />} />
                  <Pie
                    data={donutChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    animationDuration={600}
                  >
                    {donutChartData.map((entry, index) => (
                      <Cell key={`cell-donut-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Donut Legend & Tier Details */}
            <div className="space-y-3.5">
              <h4 className="font-bold text-sm text-slate-900">
                Cognitive Tier Composition (NEP 2020 Guidance)
              </h4>
              <div className="space-y-2.5">
                {analytics.tierStats.map((tier) => (
                  <div
                    key={tier.tierKey}
                    className="p-3 rounded-xl border border-stone-200 bg-white flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: tier.color }}
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{tier.name}</div>
                        <div className="text-[10px] text-stone-500">{tier.levels}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-xs text-slate-900">
                        {tier.percentage}% ({tier.questionCount} Qs)
                      </div>
                      <div className="text-[10px] text-stone-500">
                        Target: {tier.targetRange}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Radar Chart: Pedagogical Focus Mapping across 6 Bloom Levels */}
        {activeChartTab === 'radar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarChartData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 700 }}
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 45]} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip content={<CustomRadarTooltip />} />
                  <Radar
                    name="Your Exam Rigor"
                    dataKey="actual"
                    stroke="#d97706"
                    fill="#d97706"
                    fillOpacity={0.45}
                  />
                  <Radar
                    name="NEP 2020 Benchmark"
                    dataKey="benchmark"
                    stroke="#059669"
                    fill="#059669"
                    fillOpacity={0.2}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
                    iconType="circle"
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Pedagogical Focus Diagnosis Card */}
            <div className="lg:col-span-5 space-y-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                <Compass className="w-4 h-4 text-amber-600" />
                <span>Pedagogical Diagnosis</span>
              </div>

              <div>
                <h4 className="font-serif font-black text-lg text-slate-950">
                  {analytics.pedagogicalFocusSummary.primaryFocus}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed mt-1">
                  {analytics.pedagogicalFocusSummary.description}
                </p>
              </div>

              <div className="space-y-2 border-t border-stone-100 pt-3 text-xs">
                <div className="flex justify-between items-center text-stone-700">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                    LOTS (Lower-Order Recall L1-L2):
                  </span>
                  <span className="font-bold text-slate-900">{analytics.tierStats[0].percentage}%</span>
                </div>
                <div className="flex justify-between items-center text-stone-700">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Medium-Order (Application L3-L4):
                  </span>
                  <span className="font-bold text-slate-900">{analytics.tierStats[1].percentage}%</span>
                </div>
                <div className="flex justify-between items-center text-stone-700">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    HOTS (Higher-Order Inquiry L5-L6):
                  </span>
                  <span className="font-bold text-slate-900">{analytics.tierStats[2].percentage}%</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-950 space-y-1">
                <span className="font-bold block">💡 Teacher Recommendation:</span>
                <p className="leading-snug">
                  Keep application (L3) and analysis (L4) between 35-45% to encourage computational and critical problem-solving without cognitive overload.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* NEP 2020 Pedagogical Quality Assessment Card */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
          analytics.assessment.status === 'optimal'
            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
            : analytics.assessment.status === 'moderate'
            ? 'bg-amber-50/80 border-amber-200 text-amber-950'
            : 'bg-rose-50/80 border-rose-200 text-rose-950'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              analytics.assessment.status === 'optimal'
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-600 text-white'
            }`}
          >
            {analytics.assessment.status === 'optimal' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-xs sm:text-sm">
                Curriculum Rigor Health Check: {analytics.assessment.headline}
              </h4>
            </div>
            <p className="text-xs mt-0.5 opacity-90 leading-relaxed">
              {analytics.assessment.details}
            </p>
          </div>
        </div>

        {onNavigateToBlueprint && (
          <button
            type="button"
            onClick={() => onNavigateToBlueprint(selectedSubject !== 'all' ? selectedSubject : undefined)}
            className="text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition shadow-xs shrink-0 self-end sm:self-auto"
          >
            Generate Calibrated Exam ➔
          </button>
        )}
      </div>
    </section>
  );
};

import React from 'react';
import {
  Landmark,
  ShieldCheck,
  BookOpenCheck,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Database,
  BarChart3,
  FileText,
  Layers,
  CheckCircle2,
  Users,
  Award,
  BookOpen,
  Lock,
  Compass,
  Cpu,
  Globe,
  Feather,
  Atom,
  Calculator,
  Languages,
  BookMarked,
  UserPlus,
} from 'lucide-react';
import { UserProfile, ROLE_METADATA } from '../types/auth';
import { PrashnaSetuLogo } from './PrashnaSetuLogo';
import { SubjectIconBadge } from './SubjectIcon';
import { SCHOOL_SUBJECTS } from '../data/schoolCurriculumPresets';
import { getSchoolDatabase } from '../utils/schoolDatabase';

interface WebsiteOverviewProps {
  onOpenLogin: (preferredRole?: string) => void;
  onOpenSignUp: () => void;
  onExploreDemo: () => void;
  currentUser: UserProfile | null;
}

export const WebsiteOverview: React.FC<WebsiteOverviewProps> = ({
  onOpenLogin,
  onOpenSignUp,
  onExploreDemo,
  currentUser,
}) => {
  const db = getSchoolDatabase();
  const registeredPrincipal = db.users.find((u) => u.role === 'principal');
  const vpCount = db.users.filter((u) => u.role === 'vice_principal').length;
  const hodCount = db.users.filter((u) => u.role === 'hod').length;
  const teacherCount = db.users.filter((u) => u.role === 'teacher').length;

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-950 via-slate-900 to-amber-950 text-white shadow-2xl border border-amber-600/30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(245,158,11,0.15),transparent_65%)] pointer-events-none" />
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative px-6 py-12 sm:px-10 sm:py-16 max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>PrashnaSetu • प्रश्नसेतू Institutional Examination Platform</span>
              </div>

              <h1 className="font-serif font-black text-3xl sm:text-5xl text-white tracking-tight leading-tight">
                Standardized School Exam Blueprints &amp; Cognitive Rigor Engine
              </h1>

              <p className="text-sm sm:text-base text-stone-300 leading-relaxed font-normal">
                Designed for Indian school leaders and academic faculty. The <strong className="text-amber-300">School Principal</strong> establishes the institutional roster and onboards <strong className="text-amber-300">Vice Principals, HODs, and Teachers</strong>, who collaborate to generate examination papers in strict Bloom&apos;s Taxonomy sequence (L1 Recall to L6 Creative Synthesis) for Maharashtra State Board (SSC), CBSE, and ICSE.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={onOpenSignUp}
                      className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition-all shadow-lg shadow-amber-500/25 flex items-center gap-2 group active:scale-95"
                    >
                      <Landmark className="w-4 h-4 text-slate-950" />
                      <span>Sign Up as Principal (Register School)</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenLogin()}
                      className="px-5 py-3 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all backdrop-blur-md flex items-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-amber-400" />
                      <span>Faculty Log In</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onExploreDemo}
                    className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition-all shadow-lg flex items-center gap-2"
                  >
                    <span>Enter {currentUser.designation} Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Quick Pillars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-stone-300">4-Tier Governance</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-stone-300">L1-L6 Bloom&apos;s Strict</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-stone-300">Marathi, Hindi &amp; All Subjects</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-stone-300">Instant PDF &amp; Rubrics</span>
                </div>
              </div>
            </div>

            {/* Live Institution & Roster Status Card */}
            <div className="w-full lg:w-96 bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/15 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <PrashnaSetuLogo size="sm" />
                  <div>
                    <h4 className="font-serif font-bold text-sm text-amber-200">
                      School Institution Status
                    </h4>
                    <p className="text-[10px] text-stone-400">Database Roster Overview</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Clean Database
                </span>
              </div>

              {registeredPrincipal ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-amber-400">
                      Registered Institution:
                    </div>
                    <div className="font-bold text-sm text-white">
                      {registeredPrincipal.schoolName}
                    </div>
                    <div className="text-xs text-stone-300">
                      Principal: <strong className="text-amber-200">{registeredPrincipal.name}</strong>
                    </div>
                    <div className="text-[10px] text-stone-400">
                      Board: {registeredPrincipal.board} • Login ID: {registeredPrincipal.email}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded-xl bg-sky-950/60 border border-sky-500/30">
                      <span className="font-black text-sm text-sky-300 block">{vpCount}</span>
                      <span className="text-[10px] text-stone-400">Vice Principals</span>
                    </div>
                    <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30">
                      <span className="font-black text-sm text-purple-300 block">{hodCount}</span>
                      <span className="text-[10px] text-stone-400">HODs</span>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30">
                      <span className="font-black text-sm text-emerald-300 block">{teacherCount}</span>
                      <span className="text-[10px] text-stone-400">Teachers</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenLogin()}
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-950" />
                    <span>Log In to School Portal</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/30 space-y-2">
                    <div className="font-bold text-amber-300 flex items-center gap-1.5">
                      <Landmark className="w-4 h-4 text-amber-400" />
                      <span>Ready for School Onboarding</span>
                    </div>
                    <p className="text-[11px] text-stone-300 leading-relaxed">
                      All dummy seed logins have been removed. You can now register as the School Principal to create your school database and onboard your faculty members.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenSignUp}
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition shadow-md flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-slate-950" />
                    <span>Register as School Principal ➔</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* The 4 Roles Governance Architecture Section */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <Users className="w-3.5 h-3.5 text-amber-700" />
            <span>Four-Tier Institutional Governance Model</span>
          </div>
          <h2 className="font-serif font-black text-2xl sm:text-3xl text-slate-900">
            Role-Based School Examination Workflow
          </h2>
          <p className="text-xs sm:text-sm text-stone-600">
            Every stakeholder has defined responsibilities, from the Principal setting up the faculty directory down to the teacher producing level-sequenced examination papers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Principal Card */}
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <Landmark className="w-6 h-6 text-amber-800" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                    Level 1 • Administration
                  </span>
                  <span className="text-xs font-bold text-amber-700">Role #1</span>
                </div>
                <h3 className="font-serif font-bold text-lg text-slate-900 mt-2">
                  School Principal
                </h3>
                <p className="text-xs text-amber-900 font-semibold">मुख्याध्यापक / प्राचार्य</p>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Registers the school institution, adds and manages Vice Principals, HODs, and Teachers, assigns departments, and oversees school-wide cognitive balance and board compliance.
              </p>

              <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Adds VP, HODs &amp; Teachers</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Full Institutional Roster Control</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>School-wide Bloom Rigor Audit</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenLogin('principal')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition text-center"
            >
              Principal Access ➔
            </button>
          </div>

          {/* Vice Principal Card */}
          <div className="bg-white rounded-3xl p-6 border-2 border-sky-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6 text-sky-800" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200">
                    Level 2 • Academic Control
                  </span>
                  <span className="text-xs font-bold text-sky-700">Role #2</span>
                </div>
                <h3 className="font-serif font-bold text-lg text-slate-900 mt-2">
                  Vice Principal
                </h3>
                <p className="text-xs text-sky-900 font-semibold">उपमुख्याध्यापक (Academics)</p>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Coordinates the school examination cycle, moderates question papers across departments, verifies syllabus pacing, and ensures exams adhere to Board duration and mark limits.
              </p>

              <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Exam Cycle Supervision</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Cross-Department Moderation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Quality Assurance &amp; Timetables</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenLogin('vice_principal')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 transition text-center"
            >
              Vice Principal Access ➔
            </button>
          </div>

          {/* HOD Card */}
          <div className="bg-white rounded-3xl p-6 border-2 border-purple-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
                <BookOpenCheck className="w-6 h-6 text-purple-800" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200">
                    Level 3 • Department Head
                  </span>
                  <span className="text-xs font-bold text-purple-700">Role #3</span>
                </div>
                <h3 className="font-serif font-bold text-lg text-slate-900 mt-2">
                  Head of Department (HOD)
                </h3>
                <p className="text-xs text-purple-900 font-semibold">विभागप्रमुख (Subject Lead)</p>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Subject authority for Marathi, Hindi, Science, Mathematics, etc. Approves department section blueprints, audits question accuracy, and signs off on marking schemes before printing.
              </p>

              <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>Subject Blueprint Sign-Off</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>Textbook &amp; Syllabus Pacing</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>Answer Rubric Verification</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenLogin('hod')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-300 transition text-center"
            >
              HOD Access ➔
            </button>
          </div>

          {/* Teacher Card */}
          <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200/90 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <GraduationCap className="w-6 h-6 text-emerald-800" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Level 4 • Classroom Author
                  </span>
                  <span className="text-xs font-bold text-emerald-700">Role #4</span>
                </div>
                <h3 className="font-serif font-bold text-lg text-slate-900 mt-2">
                  Subject Teacher
                </h3>
                <p className="text-xs text-emerald-900 font-semibold">विषय शिक्षक (Paper Author)</p>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Designs examination papers in Blueprint Studio, selects section formats (MCQ, Short Answer, HOTS), generates AI or curriculum papers in L1 to L6 sequence, and exports PDFs.
              </p>

              <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Blueprint Studio Authoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Interactive Student Quiz</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Student &amp; Teacher PDF Export</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenLogin('teacher')}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 transition text-center"
            >
              Teacher Access ➔
            </button>
          </div>
        </div>
      </section>

      {/* Institutional Paper Security & 4-Tier Chain of Custody */}
      <section className="bg-stone-900 rounded-3xl p-6 sm:p-8 text-white border border-amber-500/30 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-xl text-white">
                  Institutional Paper Confidentiality &amp; Rigor
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Zero-Leak Preview Mode
                </span>
              </div>
              <p className="text-xs text-stone-400">
                School-wide authorization chain protecting examination integrity
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-stone-800/60 p-4 rounded-2xl border border-stone-700/70 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>1. Locked Watermarked Previews</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              When teachers author papers, they remain strictly locked in preview mode. PDF export is blocked until all senior approvals are secured.
            </p>
            <div className="text-[11px] text-stone-400 pt-1">
              • Protects unapproved drafts from accidental student circulation.
            </div>
          </div>

          <div className="bg-stone-800/60 p-4 rounded-2xl border border-stone-700/70 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>2. Multi-Level Academic Moderation</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              Every paper passes through the Head of Department for syllabus alignment and the Vice Principal for cognitive rigor before reaching the Principal.
            </p>
            <div className="text-[11px] text-stone-400 pt-1">
              • Full audit trail with timestamps and revision commentary.
            </div>
          </div>

          <div className="bg-stone-800/60 p-4 rounded-2xl border border-stone-700/70 space-y-2">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              <span>3. Principal Institutional Release</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              Only the authenticated School Principal holds the cryptographic authorization key to unlock official high-resolution PDF downloads and print release.
            </p>
            <div className="text-[11px] text-stone-400 pt-1">
              • Clean, official board-ready printable outputs.
            </div>
          </div>
        </div>
      </section>

      {/* 8 Disciplines & Curriculum Coverage */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-black text-xl text-slate-900">
                8 Curated School Subject Disciplines
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                SSC &amp; CBSE Formats
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Each discipline includes authentic board question archetypes, Devanagari typography, and marking schemes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {SCHOOL_SUBJECTS.map((sub) => (
            <div
              key={sub.id}
              className="p-3 rounded-2xl border border-stone-200 bg-stone-50/70 text-center flex flex-col items-center justify-between space-y-2 hover:border-amber-400 transition"
            >
              <SubjectIconBadge subject={sub.id} size="md" variant="filled" />
              <div>
                <div className="font-bold text-xs text-slate-900 leading-tight">
                  {sub.name.split(' ')[0]}
                </div>
                <div className="text-[10px] text-stone-500 truncate mt-0.5">
                  {sub.nativeName.split('/')[0]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

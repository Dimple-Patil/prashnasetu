# PrashnaSetu (प्रश्नसेतू) — School Exam & Blueprint Platform

**PrashnaSetu (प्रश्नसेतू)** is a full-stack school examination blueprint, question paper generation, and assessment management platform built with React, TypeScript, Express, and Gemini AI. It empowers school leadership (**Principals**, **Vice Principals**, **HODs**) and **Subject Teachers** to define official subject-wise paper patterns, extract lessons from uploaded textbooks or syllabi, and generate board-aligned question papers strictly sequenced across **Bloom's Taxonomy Cognitive Levels (L1–L6)** with complete **Answer Keys** and **Marking Rubrics**.

---

## Table of Contents

- [Key Features](#key-features)
- [User Roles & Governance Workflow](#user-roles--governance-workflow)
- [Supported Subjects & Languages](#supported-subjects--languages)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Installation & Running Locally](#installation--running-locally)
  - [Production Build](#production-build)
  - [Testing & Type Checking](#testing--type-checking)
- [Data Storage & Persistence](#data-storage--persistence)
- [License](#license)

---

## Key Features

### 1. Official Subject Paper Pattern Management (Upload & Manual Builder)
- **Role-Controlled Blueprints**: Principals and Vice Principals can define and publish official examination paper formats per subject (including total marks, duration, general instructions, and section-wise mark distributions).
- **Document Upload & AI Parsing**: Upload an existing paper pattern document (**PDF, Image, TXT, or JSON**) or paste pattern outlines directly—parsed into structured sections (`MCQ`, `True/False`, `Fill in the Blanks`, `Short Answer`, `Long Answer`, `Numerical Problem`, `Case Study`) with internal choice support (e.g., *"Attempt any 4 out of 5"*).
- **Automatic Teacher Sync**: Subject-assigned teachers automatically see and generate papers strictly adhering to the official format published for their subject.

### 2. Textbook & Syllabus Upload with Lesson Extraction
- **Multi-Format Upload**: Upload textbook PDFs, syllabus documents, or paste curriculum outlines directly in the Blueprint Studio.
- **Automated Lesson Extraction**: Extracts chapters/lessons sequentially with unit names, summaries, subtopics, key concepts/formulas, and recommended mark weightage (`POST /api/extract-lessons`).
- **Selective Chapter Targeting**: Teachers can toggle specific extracted lessons or topics on/off before generating the exam paper.
- **Clean Chapter Tagging**: References chapters/topics cleanly on each question without exposing textbook titles or uploaded file names.

### 3. Strict L1–L6 Cognitive Level Sequencing (Bloom's Taxonomy)
- Every generated exam paper sequences questions inside each section in ascending order of **Bloom's Taxonomy**:
  - **L1 — Remembering**: Recall, definitions, and standard formulas
  - **L2 — Understanding**: Comprehension, summaries, and conceptual meaning
  - **L3 — Applying**: Calculations, grammar rules, and problem-solving
  - **L4 — Analyzing**: Comparing, contrasting, and breaking down concepts
  - **L5 — Evaluating**: Critique, justification, and reasoning
  - **L6 — Creating**: Composition, synthesis, and original design
- Includes a **Cognitive Distribution Analytics** dashboard (`recharts`) to verify balance against **NEP 2020** competency benchmarks.

### 4. Language Comprehension Passages & Native Devanagari Support
- Full native **Devanagari script** support for **Marathi (मराठी)**, **Hindi (हिंदी)**, and **Sanskrit (संस्कृत)** alongside English, Mathematics, Science, and other school subjects.
- For language subjects, **Section A** automatically includes a formatted **Reading Comprehension Passage (`readingPassage`)** printed directly above its comprehension, vocabulary, and personal-response questions.

### 5. Complete Answer Keys, Marking Rubrics & Interactive Controls
- **Teacher Answer Key & Step-wise Marking Scheme**: Every generated question includes a detailed model answer, conceptual explanation, and mark-by-mark rubric breakdown.
- **Difficulty Ratio Controller**: Configure Easy / Medium / Hard presets or custom percentage sliders before generation.
- **Single-Question Regeneration**: Replace any individual question on the fly (`Easier`, `Harder`, or `Different`) via `POST /api/regenerate-question`.
- **Interactive Quiz Mode**: Run generated questions as an interactive practice quiz for students or classroom review.
- **PDF Export**: Export formatted Question Papers and Answer Keys using `jspdf`.
- **Academic Themes**: Switch between curated visual themes (`PrashnaSetu`, `Vedic`, `Classic`).

---

## User Roles & Governance Workflow

| Role | Title (English / Marathi) | Key Permissions |
| :--- | :--- | :--- |
| **Principal** | School Principal (मुख्याध्यापक / प्राचार्य) | Manage institution roster, add/manage Vice Principals, HODs & Teachers, create/upload official subject paper patterns, approve papers, audit cognitive distribution. |
| **Vice Principal** | Vice Principal (उपमुख्याध्यापक / उपप्राचार्य) | Define & upload official subject paper patterns, moderate departmental question papers, approve papers, create papers. |
| **HOD** | Head of Department (विभागप्रमुख) | Approve departmental exam blueprints and papers, monitor syllabus coverage, create papers. |
| **Teacher** | Subject Teacher (विषय शिक्षक) | View assigned subject's official paper pattern, upload textbooks/syllabi, extract lessons, generate L1–L6 sequenced papers, inspect answer keys, export PDFs, run interactive quizzes. |

---

## Supported Subjects & Languages

- **Indian Languages (Devanagari & English)**: Marathi (मराठी), Hindi (हिंदी), Sanskrit (संस्कृत), English
- **STEM & Core Subjects**: Mathematics, General Science, Physics, Chemistry, Biology, Social Studies / History & Civics, Geography, Computer Science, and custom school subjects across **Maharashtra State SSC**, **CBSE**, **ICSE**, and **State Board** curricula.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons (`lucide-react`), Motion (`motion`), Recharts (`recharts`)
- **PDF Generation**: `jspdf`
- **Backend**: Node.js, Express 4 (`server.ts`), `tsx`
- **AI Integration**: `@google/genai` (`gemini-4-hydrogen`) for multimodal PDF/image paper-pattern parsing, textbook lesson extraction, exam generation, and single-question regeneration—backed by deterministic curriculum & parsing engines (`examEngine.ts`, `lessonExtractor.ts`, `patternParser.ts`) as resilient fallbacks.
- **Build & Tooling**: Vite 8, TypeScript, Node built-in test runner (`node --test`)

---

## Project Structure

```text
.
├── index.html                  # HTML entry point with Noto Sans Devanagari & Cinzel fonts
├── metadata.json               # Application metadata & capabilities
├── package.json                # Scripts and dependencies
├── server.ts                   # Express server + Vite middleware + Gemini API routes
├── vite.config.ts              # Vite configuration
├── .env.example                # Environment variable template
└── src/
    ├── App.tsx                 # Main application shell, role routing, and state management
    ├── main.tsx                # React DOM mount
    ├── index.css               # Tailwind CSS global stylesheet
    ├── components/
    │   ├── AuthModal.tsx               # Multi-role login & institution/faculty signup
    │   ├── BlueprintStudio.tsx         # Core exam configuration & generation workspace
    │   ├── SubjectPatternManager.tsx   # Principal/VP pattern upload & section editor
    │   ├── PrincipalFacultyManager.tsx # Faculty roster management (Principal only)
    │   ├── SyllabusSelector.tsx        # Textbook/syllabus upload & lesson extraction UI
    │   ├── DifficultyController.tsx    # Easy/Medium/Hard tier & ratio controls
    │   ├── ExamPaperView.tsx           # Printable exam view, passages, rubrics & PDF export
    │   ├── CognitiveDistributionSection.tsx # Bloom's L1–L6 analytics charts
    │   ├── InteractiveQuiz.tsx         # Interactive quiz mode for students/teachers
    │   ├── SavedExamsLibrary.tsx       # Saved exam papers & approval queue views
    │   ├── SchoolDashboard.tsx         # Role-aware school dashboard
    │   ├── WebsiteOverview.tsx         # Landing & platform overview
    │   ├── Header.tsx                  # Navigation, theme switcher & role badge
    │   └── ...                         # Modals, icons, and workflow widgets
    ├── data/
    │   ├── presets.ts                  # Curated paper patterns & syllabi
    │   ├── schoolCurriculumPresets.ts  # Subject presets & curriculum templates
    │   └── teacherPresets.ts           # School & faculty presets
    ├── types/
    │   ├── auth.ts                     # User roles, RBAC metadata & institution schema
    │   ├── exam.ts                     # ExamPaper, PaperPattern, ExtractedLesson & Question types
    │   └── theme.ts                    # Academic theme types
    └── utils/
        ├── examEngine.ts               # Deterministic exam generator, L1–L6 sorting & passages
        ├── lessonExtractor.ts          # Textbook/syllabus chapter & topic extractor
        ├── patternParser.ts            # JSON/text blueprint normalizer & fallback parser
        ├── cognitiveAnalytics.ts       # Bloom's level distribution & NEP 2020 metrics
        ├── approvalWorkflow.ts         # Multi-stage paper review/approval helpers
        ├── pdfGenerator.ts             # PDF export utilities
        └── schoolDatabase.ts           # LocalStorage-backed school roster & subject patterns
```

---

## API Endpoints

All API routes are served by `server.ts` (with a 50 MB JSON body limit to support textbook PDF uploads):

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status, timestamp, and whether `GEMINI_API_KEY` is configured. |
| `POST` | `/api/parse-paper-pattern` | Parses uploaded paper pattern files (PDF, image, TXT, JSON) or pasted text into structured blueprint sections. |
| `POST` | `/api/extract-lessons` | Extracts sequential lessons, units, summaries, subtopics, and key concepts from uploaded textbooks/syllabi. |
| `POST` | `/api/generate-exam` | Generates a full blueprint-aligned, L1–L6 cognitively sequenced exam paper with answer keys, marking schemes, and language reading passages. |
| `POST` | `/api/regenerate-question` | Regenerates a single exam question (`easier`, `harder`, or `different`) while preserving section marks and format. |

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended)
- **npm** (or `bun`)
- A **Gemini API Key** (`GEMINI_API_KEY`) for AI-powered PDF/image parsing, lesson extraction, and live exam generation *(optional: deterministic fallback engines operate even without an API key)*.

### Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

### Installation & Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server** (Express + Vite middleware on port `3000`):
   ```bash
   npm run dev
   ```

3. Open your browser at `http://localhost:3000`.

### Production Build

```bash
npm run build
npm start
```

### Testing & Type Checking

- **Run TypeScript type check**:
  ```bash
  npm run lint
  ```
- **Run unit tests** (covers `examEngine`, `lessonExtractor`, `patternParser`, `cognitiveAnalytics`, `approvalWorkflow`, `pdfGenerator`, `schoolDatabase`, and `SubjectIcon`):
  ```bash
  npm test
  ```

---

## Data Storage & Persistence

- **Browser `localStorage`**: School roster profiles, authenticated session state, official subject paper patterns, selected academic theme, and saved question papers are persisted locally in the browser via `schoolDatabase.ts` and `App.tsx`.
- **Stateless AI Processing**: Uploaded textbook/pattern files are sent to the Express backend (`/api/*`) strictly for extraction and generation and are not permanently stored on disk.

---

## License

This project is licensed under the **Apache-2.0** License.

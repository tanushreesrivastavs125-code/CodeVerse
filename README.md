# 🚀 CodeVerse

> **"Learn coding by playing, building, solving, and gradually writing real code."**  
> An adaptive, gamified programming-learning platform designed to take young learners and beginners from foundational computational thinking to real-world code through interactive game mechanics.

---

[![Node.js Version](https://img.shields.io/badge/Node.js-%3E%3D20.19.0-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express Version](https://img.shields.io/badge/Express-v5.2.1-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![React Version](https://img.shields.io/badge/React-v19.2.8-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite Version](https://img.shields.io/badge/Vite-v6.2.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![MongoDB / Mongoose](https://img.shields.io/badge/MongoDB-Mongoose%20v9.9.1-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![JWT Authentication](https://img.shields.io/badge/Auth-JWT%20%2B%20bcryptjs-FF5722?logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Architecture](https://img.shields.io/badge/Architecture-Decoupled%20REST%20Client--Server-blueviolet)](#-system-architecture)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

---

## 📖 Table of Contents

- [🎮 What Is This?](#-what-is-this)
- [🎯 The Problem](#-the-problem)
- [💡 Vision \& Core Philosophy](#-vision--core-philosophy)
- [👨‍🎓 Target Users](#-target-users)
- [🗺️ Core Learning Journey](#-core-learning-journey)
- [🤖 AI-Powered Adaptive Learning](#-ai-powered-adaptive-learning)
- [📈 Gradual Difficulty Progression](#-gradual-difficulty-progression)
- [🎮 Gamification Engine](#-gamification-engine)
- [🧩 Block-Based Visual Coding](#-block-based-visual-coding)
- [✨ Implemented \& Planned Features](#-implemented--planned-features)
- [🏗️ System Architecture](#-system-architecture)
- [🔄 Data Flow](#-data-flow)
- [🤖 AI Application Architecture](#-ai-application-architecture)
- [🗄️ Database Design](#-database-design)
- [🔌 API Design \& Endpoints](#-api-design--endpoints)
- [📁 File \& Folder Architecture](#-file--folder-architecture)
- [🛠️ Tech Stack](#-tech-stack)
- [⚙️ Getting Started \& Setup](#-getting-started--setup)
- [🔐 Environment Variables](#-environment-variables)
- [🧪 Testing Strategy](#-testing-strategy)
- [⚠️ Error Handling](#️-error-handling)
- [🔒 Security Practices](#-security-practices)
- [📚 Engineering Concepts Demonstrated](#-engineering-concepts-demonstrated)
- [⚡ Deep JavaScript Concepts](#-deep-javascript-concepts)
- [🎨 Design System](#-design-system)
- [🧠 UX Principles](#-ux-principles)
- [🚶 Example User Journey](#-example-user-journey)
- [🎓 Project Viva Preparation](#-project-viva-preparation)
- [🗺️ Product Roadmap](#-product-roadmap)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [🌟 Final Vision](#-final-vision)

---

## 🎮 What Is This?

**CodeVerse** (also titled **CodeVerse**) is an adaptive, gamified programming education platform that transforms coding from an abstract, syntax-heavy academic subject into an adventure-driven video game.

Instead of staring at a blank terminal or memorizing cryptic syntax errors, learners embark on missions across progressive "Kingdoms" (such as the *Structure Realm* of HTML, the *Style Realm* of CSS, and the *Logic Realm* of JavaScript). Players complete micro-quests, solve logic puzzles, earn Experience Points (XP), conquer milestone "Boss Battles," and advance from visual block-based algorithmic manipulation to writing real-world code in multiple programming languages.

The application combines a high-performance **React 19 + Vite** single-page frontend styled with a dark futuristic cyber aesthetic, coupled with a modular **Node.js + Express 5** RESTful backend supported by **MongoDB / Mongoose** for persistent curriculum, question banks, user authentication, and quiz evaluation.

---

## 🎯 The Problem

### The Syntax Barrier in Early Programming Education

Traditional computer science instruction introduces young students and absolute beginners to syntax before they grasp underlying computational logic. When a 9- or 10-year-old (approximately 4th grade) is exposed to constructs like:

```python
for i in range(len(arr)):
    if arr[i] % 2 == 0:
        continue
```

they are forced to juggle:
1. **Punctuation rules:** Colons, brackets, parentheses, semicolons, and whitespace indentation.
2. **Abstract lexical tokens:** `for`, `in`, `range`, `len`, `continue`.
3. **Underlying concepts:** Sequencing, iteration, conditionals, index tracking, arrays, and remainder arithmetic.

Any misplaced character results in an intimidating, cryptic error message (`SyntaxError: unexpected EOF while parsing`). The learner spends 90% of their cognitive bandwidth debugging syntax instead of developing algorithmic thinking.

### The Educational Paradigm Shift

| Traditional Learning Loop | CodeVerse Gamified Learning Loop |
|:---|:---|
| 📖 **Read** textbook or watch lecture | 🎮 **Play** interactive level with tangible mission goals |
| 🧠 **Memorize** grammar and keywords | 🧪 **Experiment** with visual actions and spatial mechanics |
| ⌨️ **Write Code** in empty text editor | 🧩 **Build Blocks** to formulate sequencing and logic |
| ❌ **Debug** syntax errors and crashes | ⚡ **Run & See** immediate graphical results (e.g., character moves) |
| 😓 **Feel Frustrated** and disengage | 💡 **Understand** core principle, unlock next realm, level up |
| ⏳ **Delayed Mastery** | 🚀 **Write Real Code** after mental model is firmly established |

---

## 💡 Vision & Core Philosophy

The foundational philosophy of CodeVerse is:

$$\Large \mathbf{PLAY} \longrightarrow \mathbf{BUILD} \longrightarrow \mathbf{UNDERSTAND} \longrightarrow \mathbf{CODE} \longrightarrow \mathbf{MASTER}$$

Learners do not start by memorizing language syntax. Instead, they first master:
- **Sequencing:** Order of operations, step-by-step execution.
- **Pattern Recognition:** Identifying repeated structures.
- **Conditions:** Making decisions based on state (`if/else`).
- **Loops:** Repeating actions until an exit condition is met (`iteration`).
- **Variables & Values:** Storing, reading, and mutating data.
- **Functions:** Packaging instructions into reusable modules.
- **Problem Decomposition:** Breaking large challenges into conquerable sub-problems.
- **Computational Thinking:** Formulating algorithmic solutions independent of syntax.

Once the conceptual mental model is established, the platform systematically bridges visual block abstractions to syntax in production languages (**JavaScript**, **Python**, **Java**, and **C++**).

---

## 👨‍🎓 Target Users

### Primary Users
- **Elementary & Middle-School Learners (Ages 9–12 / ~4th Grade+):** Absolute beginners with no prior coding experience who need an approachable, visual, gamified mental model.
- **Novice Programmers:** Anyone who finds command-line interfaces or traditional textbooks intimidating.
- **Visual & Kinaesthetic Learners:** Students who learn best by dragging, snapping, testing, and observing instant feedback.

### Secondary Users
- **Transitioning Students:** Learners who have outgrown pure drag-and-drop tools (e.g., Scratch) and want to understand how blocks map to real JavaScript or Python code.
- **Foundation Seekers & College Freshmen:** Students beginning introductory computer science courses who need clarity on core algorithms, data structures, and mental execution flow.

> **Cognitive Accessibility:** The UI is intentionally engineered with high-contrast cyber visuals, clear typography, large interactive cards, minimal clutter, and zero punishment for failure to reduce cognitive overload and encourage fearless experimentation.

---

## 🗺️ Core Learning Journey

CodeVerse structures learner advancement across 7 progressive tiers:

```mermaid
flowchart TD
    L1["LEVEL 1: Computational Thinking\n(Instructions • Sequences • Patterns • Actions)"]
    L2["LEVEL 2: Visual Coding\n(Block Manipulation • Spatial Assembly • State Flow)"]
    L3["LEVEL 3: Control Flow & Logic\n(Branching • Conditions • Iterations • Event Loops)"]
    L4["LEVEL 4: Data & State\n(Variables • Types • Arrays • Key-Value Stores)"]
    L5["LEVEL 5: Problem Solving\n(Bug Hunts • Algorithmic Scaffolding • Multi-Step Puzzles)"]
    L6["LEVEL 6: Real Code Dual-View\n(Block-to-Text Mapping • Live Syntax Synchronization)"]
    L7["LEVEL 7: Multi-Language Mastery\n(JavaScript • Python • Java • C++)"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
```

- **LEVEL 1 — Computational Thinking:** Understand that computers execute exact sequential instructions. The learner commands a robot or avatar through discrete actions (`MoveForward()`, `TurnLeft()`).
- **LEVEL 2 — Visual Coding:** Build programs by snapping visual blocks together. Eliminates syntax errors entirely; invalid connections simply do not snap.
- **LEVEL 3 — Logic & Decisions:** Introduce decision points (`if obstacle Ahead then Jump else Walk`) and loops (`repeat 5 times`).
- **LEVEL 4 — Data & State:** Introduce containers for data (variables, inventory slots, score counters, arrays).
- **LEVEL 5 — Problem Solving:** Solve challenges with constraints: "Reach the goal using no more than 3 blocks," or "Find and fix the infinite loop in this pre-built sequence."
- **LEVEL 6 — Real Code:** A side-by-side view where dragging a visual block immediately generates and highlights the equivalent JavaScript or Python code snippet.
- **LEVEL 7 — Programming Languages (Planned Expansion):** Full text-based execution environments spanning Python, JavaScript, Java, and C++.

---

## 🤖 AI-Powered Adaptive Learning

One of the foundational architectural pillars of CodeVerse is its **Dynamic AI Question Generation Engine**. Rather than relying solely on static question banks, CodeVerse leverages an adaptive Large Language Model (LLM) pipeline that synthesizes custom, level-calibrated programming challenges based on individual learner history.

### The Question Generation Pipeline

```mermaid
flowchart TD
    Progress["1. Learner Profile & History\n(XP, Current Level, Mistake Log, Success Rate)"]
    Selector["2. Adaptive Difficulty Selector\n(Determines Bloom's Taxonomy Tier & Sub-Level)"]
    PromptBuilder["3. Prompt Engineering Engine\n(Injects Constraints, Domain Boundaries & JSON Schema)"]
    LLM["4. LLM Inference (e.g., Gemini / OpenAI)\n(Generates Raw Response with Temperature = 0.2)"]
    Validator["5. Schema & Safety Validator\n(Zod / Joi Validation, Checks Fallbacks)"]
    Client["6. React Frontend Client\n(Renders Interactive Challenge)"]
    Eval["7. Server-Side Answer Evaluation\n(Validates Correctness & Records Attempt)"]
    Update["8. Progress & Mastery Update\n(Recalculates ELO / Difficulty Matrix)"]

    Progress --> Selector
    Selector --> PromptBuilder
    PromptBuilder --> LLM
    LLM --> Validator
    Validator --> Client
    Client --> Eval
    Eval --> Update
    Update --> Progress
```

### Factors Considered by the Adaptive Engine
1. **Current Level & Sub-tier:** Ensures questions never exceed the learner's unlocked syllabus.
2. **Concept Mastery Matrix:** Tracks topic proficiency (e.g., `loops: 85%`, `conditionals: 40%`).
3. **Error History:** Inspects specific recurring pitfalls (e.g., off-by-one errors, infinite loops).
4. **Recent Attempt Velocity:** Measures response time and retry frequency.
5. **Age-Appropriate Lexicon:** Filters out academic jargon in favor of playful, intuitive vocabulary suitable for a 4th grader.

---

## 📈 Gradual Difficulty Progression

CodeVerse rejects naive binary difficulty scaling (where every correct answer immediately escalates difficulty). Instead, the system uses **in-domain scaffolding** and granular sub-levels.

```text
[BEGINNER] ──► Recognition ──► Simple Construction ──► Application ──► Debugging ──► Optimization [ADVANCED]
```

### Concrete Progression Example: Mastering Loops

| Sub-Level | Cognitive Task | Example Challenge |
|:---|:---|:---|
| **Level 2A (Recognition)** | Identify purpose of block | *"Look at this loop block. How many times will the star sparkle?"* |
| **Level 2B (Construction)** | Direct assembly | *"Snap a loop block to make the astronaut take exactly 5 steps forward."* |
| **Level 2C (Scaffolding)** | Constraint handling | *"Collect all 4 gems along the path using only ONE move block inside a loop."* |
| **Level 2D (Conditionals inside Loops)** | Compound logic | *"Repeat until you reach the spaceship: If path clear, move; if rock, jump."* |
| **Level 3 (Debugging)** | Spot the flaw | *"The robot ran past the battery and fell off the platform! Fix the count in this loop."* |
| **Level 4 (Code Equivalence)** | Visual to text | *"Which JavaScript `for` loop produces the exact same movement as your 5-step block?"* |

---

## 🎮 Gamification Engine

Gamification in CodeVerse is not a superficial layer of random rewards—it is an intrinsic motivational engine designed to reinforce learning milestones, celebrate persistence, and make abstract progress visually concrete.

```mermaid
flowchart LR
    Activity["Solve Quizzes &\nComplete Quests"]
    XP["Earn XP &\nLevel Up"]
    Realms["Unlock New\nKingdom Realms"]
    Boss["Defeat Milestone\nBoss Guardian"]

    Activity --> XP --> Realms --> Boss --> Activity
```

### Gamification Mechanics Breakdown

| Mechanic | Status | Implemented Details / Architectural Plan |
|:---|:---:|:---|
| **Kingdom Realm Map** | ✅ Implemented | Visual roadmap of progressive realms (`HTML Structure Realm`, `CSS Style Realm`, `JavaScript Logic Realm`) with active, locked, and boss states (`KingdomMap.jsx`). |
| **XP & Level HUD** | ✅ Implemented | Cyberpunk game header displaying Level (`LV 07`), live XP meter (`720 / 1000 XP`), and player avatar badge (`GameHeader.jsx`). |
| **Quiz Scoring & Attempts** | ✅ Implemented | Backend records total score, evaluated answers, and stores `QuizAttempt` documents linked to authenticated users (`QuizAttempt.js`). |
| **Milestone Boss Battles** | 🚧 Architecture Designed | End-of-realm assessments (e.g., "The Code Guardian") requiring 80%+ mastery to unlock subsequent realms. |
| **Daily & Milestone Quests** | 🚧 Architecture Designed | Time-bound and topic-bound missions granting bonus XP and unlockable badges. |
| **Streak Tracking** | 📋 Planned | Daily login and challenge-solving streak counters to incentivize consistent practice. |
| **Competitive Guilds & Leaderboards** | 📋 Planned | Relational schema planned in PostgreSQL for weekly cohort rankings and collaborative guild quests. |

---

## 🧩 Block-Based Visual Coding

To eliminate syntactic cognitive overhead, the platform is architected around an interactive visual block engine (inspired by **Blockly** and visual AST generators):

1. **Snap-Together Geometry:** Blocks only connect when logic types match (e.g., a boolean condition block cannot be slotted into an integer loop counter).
2. **Category Palettes:** Color-coded block categories (Movement, Loops, Logic, Variables, Functions, Display).
3. **Live AST (Abstract Syntax Tree) Generation:** The visual configuration parses directly into an in-memory syntax tree.
4. **Code Generation Pipeline:**
   $$\text{Visual Blocks} \xrightarrow{\text{AST}} \text{Target Code (JavaScript / Python)} \xrightarrow{\text{Sandbox}} \text{Safe Execution}$$
5. **Immediate Graphical Feedback:** Executing the blocks moves an on-screen avatar or updates an interactive canvas in real time.

---

## ✨ Implemented & Planned Features

### Current Feature Matrix & Implementation Status

| Feature / Subsystem | Status | Component / Location | Description |
|:---|:---:|:---|:---|
| **Project Workspace & Tooling** | ✅ Implemented | Root `package.json`, `.gitignore` | Monorepo npm workspaces managing `backend` and `frontend` |
| **Vite + React 19 Frontend Shell** | ✅ Implemented | `frontend/src/App.jsx`, `main.jsx` | Fast SPA shell with cyber telemetry HUD, health probing, and clean CSS tokens |
| **Express 5 API Gateway** | ✅ Implemented | `backend/src/server.js`, `app.js` | Express 5 application with CORS, JSON body parser, and graceful shutdown |
| **Infrastructure Health Probe** | ✅ Implemented | `GET /api/health` | Live endpoint returning uptime, liveliness, and DB connectivity status |
| **Centralized Error Handling** | ✅ Implemented | `backend/src/middleware/errorHandler.js` | `AppError` class and standard JSON error envelope formatting |
| **Database Abstraction Layer** | ✅ Implemented | `backend/src/config/database.js` | Resilient, non-blocking Mongoose abstraction permitting offline server boot |
| **Automated Smoke Test Suite** | ✅ Implemented | `backend/test/health.smoke.test.js` | Native Node.js test runner verifying startup, health probe, and 404 responses |
| **User Authentication (JWT + bcrypt)** | 📋 Planned (MVP) | `backend/src/routes/auth.routes.js` | Registration with salted bcrypt hashing, login issuing stateless 24h JWTs |
| **Curriculum Topics API** | 📋 Planned (MVP) | `backend/src/routes/topic.routes.js` | Topic hierarchy and realm concepts queried via `GET /api/topics` |
| **Question Bank & Quiz Grader** | 📋 Planned (MVP) | `backend/src/routes/quiz.routes.js` | Quiz delivery with `.select("-correctAnswer")`; server-side attempt evaluation |
| **Deterministic XP & Gamification** | 📋 Planned (MVP) | `backend/src/services/gamificationService.js` | Mathematical XP curve ($100 \times N^{1.5}$) and UTC streak counters |
| **Visual Block Workspace (Blockly)** | 📋 Planned (MVP) | `frontend/src/components/workspace/BlockWorkspace.jsx` | Magnetic block assembly canvas with type-socket validation & AST code generator |
| **Client-Side Code Sandbox (Web Worker)** | 📋 Planned (MVP) | `frontend/src/workers/codeRunner.worker.js` | Sandboxed browser Web Worker execution with 1,000ms watchdog timeout guard |
| **Adaptive Difficulty Engine** | 📋 Planned (Phase 2) | `backend/src/services/adaptiveEngine.js` | Bloom-style cognitive staircase calibrated on 3-attempt rolling accuracy |
| **Gemini AI Question Generation** | 📋 Planned (Phase 2) | `backend/src/services/aiQuestionService.js` | Server-side Google Gemini 1.5 Flash client with Zod JSON schema validation |
| **Pre-Seeded Question Fallback Bank** | 📋 Planned (Phase 2) | `backend/src/services/fallbackQuestionBank.js` | Static challenge repository failover if LLM inference times out or fails |
| **Production Hardening & CI/CD** | 📋 Planned (Phase 3) | `.github/workflows/`, rate limiting | Automated CI/CD, Express rate limiting, and structured logging |
| **PostgreSQL Relational Layer** | 📋 Planned (Phase 4) | `database/migrations/001_relational_schema.sql` | Relational schema for Guilds, social graphs, and SQL JOIN leaderboards |

---

## 🏗️ System Architecture

CodeVerse is structured as a decoupled, multi-tier client-server architecture:

```mermaid
flowchart TD
    subgraph ClientLayer ["Frontend Client Tier (React 19 + Vite 6 SPA)"]
        UI["Tactical HUD & Dashboard Shell
(App.jsx / MainLayout.jsx)"]
        Map["[Planned] Curriculum Roadmap
(RoadmapCanvas.jsx)"]
        BlocklyEngine["[Planned] Visual Block Workspace
(BlockWorkspace.jsx)"]
        Worker["[Planned] Browser Web Worker
(codeRunner.worker.js • 1,000ms Watchdog)"]
    end

    subgraph APILayer ["Backend Application Gateway (Node.js + Express 5)"]
        Health["[Active] Health Probe
(GET /api/health)"]
        Router["[Planned] Modular Routers
(/api/auth, /api/topics, /api/quizzes)"]
        AuthMid["[Planned] Auth Middleware
(JWT Verification)"]
        ValMid["[Planned] Validation Middleware
(Zod Payload Guards)"]
        Controllers["[Planned] Domain Controllers
(auth, topic, quiz, gamification)"]
    end

    subgraph DataLayer ["Data & External Service Layer"]
        subgraph PrimaryDB ["Primary Document Store (Phase 1 MVP)"]
            Mongo[("MongoDB 7 (Mongoose 9)
Users • Topics • Questions
QuizAttempts • AI Cache")]
        end
        subgraph FuturePersistence ["Planned Expansion Layers"]
            Postgres[("PostgreSQL 16 (Phase 4)
Guilds • GuildMembers • Social Graphs")]
            AI["Google Gemini 1.5 Flash (Phase 2)
Adaptive Question Generator"]
        end
    end

    UI --> Health
    UI --> Router
    Map --> Router
    BlocklyEngine -->|Generate JavaScript| Worker
    Worker -->|Execution Results| UI

    Router --> AuthMid --> ValMid --> Controllers
    Controllers --> Mongo
    Controllers -.-> Postgres
    Controllers -.-> AI
```

---

## 🔄 Data Flow

### 1. Planned MVP Quiz Lifecycle (Deterministic Server-Side Evaluation)

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Learner (Browser)
    participant Client as React Client
    participant API as Express API Server
    participant DB as MongoDB Database

    Learner->>Client: Clicks "Start Quiz" on Topic
    Client->>API: GET /api/quizzes/:topicId
    API->>DB: Question.find({ topic: topicId }).select("-correctAnswer")
    DB-->>API: Returns Question Array (without correct answers)
    API-->>Client: 200 OK (Clean Questions Payload)
    Client-->>Learner: Renders questions to user

    Learner->>Client: Selects answers & clicks "Submit"
    Client->>API: POST /api/quizzes/:topicId/submit (Bearer Token + Answers)
    Note over API: authMiddleware validates JWT<br/>validationMiddleware checks ObjectIds
    API->>DB: Question.find({ topic: topicId }) (with correct answers)
    API->>API: Evaluates selections in memory & computes score
    API->>DB: QuizAttempt.create({ user, topic, score, answers })
    DB-->>API: QuizAttempt Document Saved
    API-->>Client: 201 Created ({ score, totalQuestions, attemptId })
    Client-->>Learner: Displays score, grants XP & triggers level celebration
```

### 2. Planned AI-Generated Adaptive Question Flow

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Learner
    participant Client as React Client
    participant Backend as Express Backend
    participant LLM as External LLM API
    participant DB as MongoDB

    Learner->>Client: Requests Next Challenge
    Client->>Backend: GET /api/ai/next-question (JWT)
    Backend->>DB: Fetch Learner Profile (Current Level, XP, Mistake History)
    Backend->>Backend: Determine Bloom's Taxonomy Tier & Difficulty Constraints
    Backend->>LLM: POST prompt with strict JSON Schema
    LLM-->>Backend: Raw Structured JSON Response
    Backend->>Backend: Validate JSON Schema via Zod / Joi
    alt Schema Validation Fails
        Backend->>DB: Fetch Curated Fallback Question
    else Schema Valid
        Backend->>Backend: Cache Question in MongoDB
    end
    Backend-->>Client: 200 OK (Sanitized Question without Answer)
    Client-->>Learner: Renders Dynamic Mission
```

---

## 🤖 AI Application Architecture

### Planned Structured Output JSON Schema

When communicating with the LLM provider, CodeVerse enforces strict schema conformance using function calling / response schema modes:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AIAdaptiveQuestion",
  "type": "object",
  "properties": {
    "level": { "type": "integer", "minimum": 1, "maximum": 7 },
    "topic": { "type": "string", "enum": ["HTML", "CSS", "JavaScript", "React", "Arrays", "Loops"] },
    "difficulty": { "type": "string", "enum": ["Easy", "Medium", "Hard"] },
    "question": { "type": "string", "description": "Kid-friendly question text" },
    "options": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 4,
      "maxItems": 4
    },
    "correctAnswer": { "type": "string" },
    "hint": { "type": "string", "description": "Guiding clue without giving away the answer" },
    "explanation": { "type": "string", "description": "Educational breakdown of why the answer is correct" },
    "concept": { "type": "string" },
    "xp": { "type": "integer", "minimum": 10, "maximum": 100 }
  },
  "required": ["level", "topic", "difficulty", "question", "options", "correctAnswer", "hint", "explanation", "concept", "xp"],
  "additionalProperties": false
}
```

### Prompt Engineering & Safety Guardrails
The backend prompt construction incorporates:
- **System Role Framing:** Defines the model as a patient, encouraging coding tutor for a 9-year-old game player.
- **Strict Boundary Injection:** Whitelists allowed language constructs; prohibits introducing concepts above the learner's unlocked tier (e.g., no asynchronous promises in a Level 2 loop challenge).
- **Anti-Prompt Injection Defense:** Strips user input of markdown injection or meta-prompt overrides before formatting backend queries.
- **Deterministic Validation:** The backend verifies that `correctAnswer` strictly equals one of the elements in `options`. If validation fails, the system seamlessly serves a fallback seed question.

---

## 🗄️ Database Design

### Implemented MongoDB Models (Mongoose v9)

```mermaid
erDiagram
    User ||--o{ QuizAttempt : creates
    Topic ||--o{ Question : categorizes
    Topic ||--o{ QuizAttempt : evaluated_in
    Question ||--o{ QuizAttempt : answered_in

    User {
        ObjectId _id PK
        string username "Unique, Trimmed"
        string email "Unique, Lowercase"
        string password "Bcrypt Hashed"
        string role "'user' | 'admin'"
        Date createdAt
        Date updatedAt
    }

    Topic {
        ObjectId _id PK
        string title "Unique Title (e.g., HTML, Loops)"
        string description "Realm Summary"
        string category "'frontend' | 'dsa'"
        string difficulty "'beginner' | 'intermediate' | 'advanced'"
        number order "Sequence index for progression"
        Date createdAt
        Date updatedAt
    }

    Question {
        ObjectId _id PK
        string title "Question prompt"
        string description "Detailed problem description"
        string difficulty "'Easy' | 'Medium' | 'Hard'"
        ObjectId topic FK "Ref Topic"
        string_array options "Array of 2-4 possible choices"
        string correctAnswer "Exact match to one option"
        Date createdAt
        Date updatedAt
    }

    QuizAttempt {
        ObjectId _id PK
        ObjectId user FK "Ref User"
        ObjectId topic FK "Ref Topic"
        number score "Count of correct answers"
        number totalQuestions "Total questions in quiz"
        object_array answers "Array of { question, selectedAnswer, isCorrect }"
        Date completedAt
    }
```

### Planned Relational Model (PostgreSQL for Guilds & Social Graph)

To demonstrate relational integrity, foreign keys, and SQL JOINs, the platform architecture specifies PostgreSQL for multi-user social systems:

```mermaid
erDiagram
    USERS ||--o{ GUILD_MEMBERS : joins
    GUILDS ||--o{ GUILD_MEMBERS : contains
    GUILDS ||--o{ GUILD_QUESTS : undertakes

    USERS {
        uuid id PK
        string username
        int total_xp
        timestamp created_at
    }

    GUILDS {
        uuid id PK
        string name "Unique"
        uuid leader_id FK "References USERS(id)"
        int guild_xp
        timestamp created_at
    }

    GUILD_MEMBERS {
        uuid guild_id FK "References GUILDS(id)"
        uuid user_id FK "References USERS(id)"
        string role "'leader' | 'officer' | 'member'"
        timestamp joined_at
    }

    GUILD_QUESTS {
        uuid id PK
        uuid guild_id FK "References GUILDS(id)"
        string title
        int target_xp
        int current_xp
        boolean is_completed
    }
```

*Relational Query Example (Demonstrating SQL JOINs):*
```sql
SELECT 
    g.name AS guild_name,
    u.username AS member_name,
    gm.role AS member_role,
    u.total_xp AS member_contribution
FROM guilds g
INNER JOIN guild_members gm ON g.id = gm.guild_id
INNER JOIN users u ON gm.user_id = u.id
WHERE g.id = $1
ORDER BY u.total_xp DESC;
```

---

## 🔌 API Design & Endpoints

CodeVerse exposes a streamlined, resource-oriented RESTful API adhering strictly to the canonical Low-Level Design contract:

### 1. Active Infrastructure Endpoints
| Method | Endpoint | Protection | Description | Status Code |
|:---|:---|:---:|:---|:---:|
| `GET` | `/api/health` | Public | Live process health, uptime, and database connectivity probe | `200 OK` |

### 2. Authentication Service (`/api/auth`) — Planned MVP
| Method | Endpoint | Protection | Description | Status Code | Error Codes |
|:---|:---|:---:|:---|:---:|:---|
| `POST` | `/api/auth/register` | Public | Registers a new user with bcrypt-hashed password | `201 Created` | `400 Bad Request`, `409 Conflict` |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and issues signed JWT | `200 OK` | `400 Bad Request`, `401 Unauthorized` |
| `GET` | `/api/auth/profile` | `authMiddleware` | Retrieves authenticated user claims (`req.user`) | `200 OK` | `401 Unauthorized` |

### 3. Curriculum & Roadmap Service (`/api/topics`) — Planned MVP
| Method | Endpoint | Protection | Description | Status Code | Error Codes |
|:---|:---|:---:|:---|:---:|:---|
| `GET` | `/api/topics` | Public | Returns curriculum topics and concept progression hierarchy | `200 OK` | `500 Server Error` |

### 4. Quiz & Assessment Service (`/api/quizzes`) — Planned MVP
| Method | Endpoint | Protection | Description | Status Code | Error Codes |
|:---|:---|:---:|:---|:---:|:---|
| `GET` | `/api/quizzes/:topicId` | Public | Starts quiz; returns questions **excluding** `correctAnswer` | `200 OK` | `404 Not Found`, `500 Server Error` |
| `POST` | `/api/quizzes/:id/submit` | `authMiddleware` | Server-side evaluation of submitted answers; awards XP | `201 Created` | `400 Bad Request`, `401 Unauthorized` |

### 5. Adaptive AI Question Service (`/api/ai-questions`) — Planned Phase 2
| Method | Endpoint | Protection | Description | Status Code | Error Codes |
|:---|:---|:---:|:---|:---:|:---|
| `POST` | `/api/ai-questions/generate` | `authMiddleware` | Generates difficulty-calibrated practice challenge via Gemini | `200 OK` | `401 Unauthorized`, `429 Rate Limit`, `503 Fallback` |

---

## 📁 File & Folder Architecture

The repository enforces a clean, modular structure aligned with the Low-Level Design specification:

```text
CodeVerse/
├── .gitignore                              # Git exclusion rules (node_modules, dist, .env)
├── package.json                            # Root npm workspaces configuration
├── package-lock.json                       # Workspace dependency lockfile
├── README.md                               # System overview & developer guide
├── docs/                                   # Authoritative architectural specifications
│   ├── PRD.md                              # Product Requirements Document
│   ├── HLD.md                              # High-Level Design
│   └── LLD.md                              # Low-Level Design
├── database/                               # Relational migration scripts
│   └── migrations/
│       └── .gitkeep                        # Phase 4 PostgreSQL DDL placeholder
├── frontend/                               # Client Tier (React 19 + Vite 6 SPA)
│   ├── index.html                          # HTML5 shell with Inter & JetBrains Mono fonts
│   ├── package.json                        # Frontend dependencies & scripts
│   ├── vite.config.js                      # Vite development & HMR configuration
│   ├── eslint.config.js                    # ESLint flat configuration for React 19
│   ├── .env.example                        # Template for frontend environment variables
│   └── src/
│       ├── main.jsx                        # React 19 root mounting
│       ├── App.jsx                         # Foundation telemetry shell
│       ├── index.css                       # Cyber design system tokens & reset
│       ├── config/
│       │   └── env.js                      # Client environment configuration
│       ├── api/                            # [Planned MVP] Decoupled HTTP client & endpoints
│       ├── components/                     # [Planned MVP] Modular UI components
│       │   ├── common/                     # Reusable CyberButton, MetricCard, etc.
│       │   ├── layout/                     # MainLayout, DashboardHUD
│       │   ├── roadmap/                    # RoadmapCanvas, ConceptNode
│       │   └── workspace/                  # BlockWorkspace, CodePreview, TerminalDock
│       ├── hooks/                          # [Planned MVP] Custom React hooks (useCodeRunner)
│       ├── pages/                          # [Planned MVP] DashboardPage, ChallengePage, etc.
│       ├── routes/                         # [Planned MVP] AppRoutes, ProtectedRoute
│       └── workers/                        # [Planned MVP] Isolated client Web Worker sandbox
└── backend/                                # Application Gateway (Node.js + Express 5)
    ├── package.json                        # Backend dependencies (Express 5, Mongoose 9)
    ├── eslint.config.js                    # ESLint flat configuration for Node.js
    ├── .env.example                        # Template for backend environment variables
    ├── test/
    │   ├── config/                         # Configuration and database unit tests
    │   │   ├── env.test.js
    │   │   └── database.test.js
    │   ├── health.smoke.test.js            # Automated health probe & 404 smoke tests
    │   ├── health.test.js                  # Health contract and DB observability tests
    │   └── lifecycle.test.js               # Startup lifecycle & graceful shutdown tests
    └── src/
        ├── app.js                          # Express 5 application setup, CORS, JSON parser
        ├── server.js                       # Server listener & graceful shutdown
        ├── config/
        │   ├── env.js                      # Centralized environment loader
        │   └── database.js                 # Resilient non-blocking MongoDB abstraction
        ├── middleware/
        │   └── errorHandler.js             # Centralized AppError and JSON error envelope
        ├── controllers/                    # [Planned MVP] Express controllers (auth, topic, quiz)
        ├── models/                         # [Planned MVP] Mongoose schemas (User, Topic, Question)
        ├── routes/                         # [Planned MVP] Express route modules
        ├── services/                       # [Planned MVP] Business logic & gamification
        └── validators/                     # [Planned MVP] Zod request validation schemas
```

---

## 🛠️ Tech Stack

### Frontend
- **Library:** [React](https://react.dev/) v19.2.8 (Component-based reactive UI)
- **Tooling / Bundler:** [Vite](https://vitejs.dev/) v8.2.0 (Ultra-fast Hot Module Replacement)
- **Styling:** Custom Vanilla CSS3 Design System with CSS Custom Properties (Theme tokens)
- **Typography:** Inter & system sans-serif fonts
- **Linting:** ESLint v10 with React Hooks & React Refresh plugins

### Backend
- **Runtime Environment:** [Node.js](https://nodejs.org/) (Asynchronous event-driven JavaScript)
- **Web Framework:** [Express.js](https://expressjs.com/) v5.2.1 (RESTful API architecture)
- **Database ODM:** [Mongoose](https://mongoosejs.com/) v9.9.1 (Strict schema modeling for MongoDB)
- **Cryptography:** [bcryptjs](https://github.com/dcodeIO/bcrypt.js) v3.0.3 (Salted password hashing)
- **Security & Session:** [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) v9.0.3 (Stateless token authentication)
- **Cross-Origin Handling:** [cors](https://github.com/expressjs/cors) v2.8.6 (Configured for client isolation)
- **Environment Management:** [dotenv](https://github.com/motdotla/dotenv) v17.4.2 (Zero-leak secret loading)

---

## ⚙️ Getting Started & Setup

### Prerequisites
- **Node.js:** `>=20.19.0` (Active LTS required by Mongoose 9 and MongoDB 7; natively supporting ESM, `--test`, `node:crypto`, and `AbortSignal.timeout`)
- **npm:** `>=10.0.0`
- **MongoDB:**
  - **Local Managed Mode (Zero-Config):** Automatically provisions an isolated persistent MongoDB replica set (`rs0`) in `.local-db/`—no pre-installed MongoDB service or database setup required!
  - **External Database Mode:** Any MongoDB 6.0+ cluster configured as a replica set (`?replicaSet=rs0`) to support multi-document ACID transactions for campaign rewards and guild mutations.

### 1. Clean Installation
```bash
# Clone the CodeVerse repository
git clone https://github.com/tanushreesrivastavs125-code/CodeVerse.git
cd CodeVerse

# Clean install all root and workspace dependencies from lockfile
npm ci
```

### 2. Environment Initialization
CodeVerse includes an idempotent environment generator that provisions missing `.env` files with a cryptographically secure 64-hex JWT secret using `node:crypto`:
```bash
npm run setup:env
```
> *Note:* If `.env` files already exist, `setup:env` leaves them strictly untouched. Secrets are never printed to the console or logs.

---

### 3. Launching CodeVerse

#### Option A: Windows Double-Click Convenience Launcher
On Windows, double-click or run from Command Prompt:
```cmd
Start-CodeVerse.cmd
```
*Features:*
- Native `.cmd` batch launcher—completely immune to PowerShell script execution policies.
- Automatically initializes environment files if missing.
- Starts managed local replica set on port 27017 with persistent storage in `.local-db/`.
- Starts backend on port 5000 and frontend on port 5173.
- Waits for health & transaction verification before opening your default web browser to `http://localhost:5173/`.

#### Option B: Cross-Platform Managed Local Mode (Default)
```bash
# Starts managed local replica set + backend + frontend
npm start
# or explicitly:
npm run start:local
```
- Development data (accounts, progress, stars, coins, guilds) persists across process restarts in `.local-db/`.
- Strict ports: Backend on `5000`, Frontend on `5173`, DB on `27017`.
- Strict port conflict handling: if any required port is occupied, the launcher aborts immediately with a clear error and never kills unrelated processes or silently shifts ports.

#### Option C: External Database Mode
To connect to your own existing MongoDB cluster or staging replica set:
```bash
npm run start:external
```
- Strictly requires `MONGODB_URI` to be set in `backend/.env`.
- Pre-flights connection to the external cluster before launching.
- Strict policy: **never** silently falls back to local database if external connection fails.

#### Option D: Production Preview Server
Serve the built React bundle (`frontend/dist`) and Express `/api/*` from the same origin against an external MongoDB replica set (without Vite or local managed `mongod`):
```bash
npm ci
npm run build:frontend
npm run start:prod
```
See [docs/PRODUCTION_PREVIEW.md](docs/PRODUCTION_PREVIEW.md) for the complete production configuration, TLS cookie/proxy guidance, database backup/restore commands, and release checklist.

#### Stopping Running Processes
Press `Ctrl+C` in the terminal where the launcher is running, or run from another terminal:
```bash
npm run stop
```
Gracefully asks the running launcher instance to stop its owned child processes via an authenticated loopback control channel (using a per-launch random bearer secret). If no launcher is active, or if ownership cannot be cryptographically verified, it safely refuses to terminate any process to prevent PID collision damage. In external database mode, it stops backend and frontend processes while leaving the external database untouched.

---

### 4. Verification & Health Probes

#### Root Verification Pipeline
Run all linters, unit tests, integration suites, and production build in a single authoritative command:
```bash
npm run verify
```

#### Readiness & Health Probe
The backend provides a comprehensive health probe at:
```http
GET http://localhost:5000/api/health
```
```json
{
  "status": "ok",
  "service": "CodeVerse API Gateway",
  "uptime": 42.15,
  "timestamp": "2026-11-13T16:20:00.000Z",
  "database": "connected",
  "transactions": true
}
```
*Note:* The health check explicitly verifies multi-document ACID transaction capability (`transactions: true`) required for campaign reward progression and guild operations.

---

## 🔐 Environment Variables

The application enforces strict separation of code and configuration via `.env`:

| Variable Name | Environment | Required | Description | Example / Default |
|:---|:---|:---:|:---|:---|
| `PORT` | Backend | Optional | Port for Express HTTP server | `5000` |
| `MONGODB_URI` | Backend | **Yes** | MongoDB replica set URI with replicaSet query param | `mongodb://127.0.0.1:27017/codeverse?replicaSet=rs0` |
| `JWT_SECRET` | Backend | **Yes** | Cryptographic secret (minimum 32 chars) for JWT tokens & cookies | Auto-generated 64-hex string via `npm run setup:env` |
| `CORS_ORIGIN` | Backend | Optional | Allowed CORS origin(s) for web client (comma-separated for multi-origin/LAN) | `http://localhost:5173` |
| `LLM_API_KEY` | Backend | Optional | Optional API key for external AI Mentor (Gemini/OpenAI) | `AIzaSy...` (falls back to autonomous guidance if absent) |
| `VITE_API_BASE_URL` | Frontend | Optional | Base URL for backend API calls | `/api` |

> **Security Rule:** Never commit real secrets or `.env` files to source control. `.env` and `.local-db/` are strictly ignored in `.gitignore`.

### 📱 Local Network & Mobile Device Access (LAN Configuration)

When accessing CodeVerse from a mobile device or secondary machine on your local Wi-Fi:
1. Identify your host computer's local IP address (e.g. run `ipconfig` on Windows or `ip a` on Linux to find `192.168.x.x`).
2. Add your LAN origin to `CORS_ORIGIN` in `backend/.env` using a comma-separated list:
   ```env
   CORS_ORIGIN=http://localhost:5173,http://192.168.1.8:5173
   ```
3. Restart CodeVerse (`npm run stop` then `npm run start:local` or `Start-CodeVerse.cmd`).
4. On your mobile device browser, navigate to `http://<YOUR_LAN_IP>:5173` (e.g. `http://192.168.1.8:5173`).
5. **Security Guarantee:** Wildcard `*` origins are strictly rejected with credentialed authentication to prevent CSRF and session hijacking. Localhost and `127.0.0.1` on the matching port remain automatically supported in development.

---

---

## 🧪 Testing Strategy

CodeVerse maintains a comprehensive multi-tier automated test suite:

| Test Scope | Command | Description |
|:---|:---|:---|
| **All Linters** | `npm run lint` | Runs ESLint flat config across backend, frontend, and shared modules |
| **All Tests** | `npm test` | Runs backend unit/integration tests, frontend tests, and frontend build |
| **Backend Suite** | `npm run test:backend` | 308 automated tests covering auth, campaign, mentor, guilds, and lifecycle |
| **Frontend Suite** | `npm run test:frontend` | 22 tests covering Blockly AST compilation, API client, and playback lifecycle |
| **Campaign Integration** | `npm run test:campaign:integration` | 15 end-to-end tests validating all 24 levels and transactional rewards against a real MongoDB replica set |
| **Full Release Verification** | `npm run verify` | Single command executing linting, unit tests, campaign integration, and production build |

### Production Bundle Optimization & Code Splitting
The frontend employs Route-based code splitting via `React.lazy()` and Rollup `manualChunks`:
- **Landing Page (`/`):** **27.34 kB (gzip: 8.58 kB)** initial bundle footprint!
- **Blockly Editor (`/playground`):** Isolated into a deferred chunk (~788 kB) loaded only when entering a flight mission.

### Current Status: ✅ Automated Infrastructure Test Suite (node --test)
The backend `package.json` executes native unit and smoke tests:
```json
"scripts": {
  "test": "node --test test/**/*.test.js"
}
```

### Planned Testing Roadmap
1. **Unit Testing (Jest / Vitest):**
   - Pure scoring algorithms and XP calculation.
   - Validation middleware rules (`validateQuestion`, `validateQuizSubmission`).
   - Password hashing and token generation utilities.
2. **Integration Testing (Supertest + In-Memory MongoDB Memory Server):**
   - End-to-end testing of `/api/auth/register` and `/api/auth/login`.
   - Protected endpoint authorization verification (`/api/auth/profile`).
   - Server-side quiz evaluation and score computation flow (`/api/quizzes/:topicId/submit`).
3. **Component Testing (React Testing Library):**
   - Proper rendering of `KingdomMap` with active and locked realm states.
   - Dynamic width rendering of XP meter in `GameHeader`.

---

## ⚠️ Error Handling

CodeVerse enforces a multi-layered defensive error-handling strategy across frontend and backend:

### 1. Implemented Server-Side Error Handling
- **Structured HTTP Status Codes:** Controllers wrap asynchronous operations in `try / catch` blocks, returning standardized error payloads:
  ```json
  {
    "message": "Failed to submit quiz",
    "error": "Error details"
  }
  ```
- **Validation Guards (`validationMiddleware.js`):** Intercepts malformed payloads before reaching controllers. Verifies `mongoose.Types.ObjectId.isValid` to prevent CastErrors from crashing the database layer.
- **Controlled Process Exits:** In `config/db.js`, MongoDB connection failures log a clear diagnostic and terminate gracefully (`process.exit(1)`).
- **Authentication Guards:** Missing or malformed `Authorization` headers yield immediate `401 Unauthorized` without leaking stack traces.

### 2. Planned Client-Side Error Handling
- **React Error Boundaries:** Top-level error boundaries to capture unhandled component crashes and display a playful "System Reboot" cyber screen.
- **Network Retry Mechanics:** Automatic exponential backoff when fetching dynamic realm data from the backend.
- **AI Fallback Resilience:** If an external LLM request times out or returns malformed JSON, the backend automatically intercepts the failure and returns a verified pre-seeded question.

---

## 🔒 Security Practices

| Security Domain | Implemented Practice in CodeVerse | Codebase Evidence |
|:---|:---|:---|
| **Password Storage** | Irreversible hashing using `bcryptjs` with 10 salt rounds before storing in MongoDB | `backend/src/routes/auth.routes.js` |
| **Session Security** | Stateless JSON Web Tokens signed with secret and set to expire after 24 hours (`1d`) | `backend/src/routes/auth.routes.js` |
| **Token Verification** | Custom `authMiddleware` intercepts requests, extracts Bearer tokens, and decodes claims | `backend/src/middleware/authMiddleware.js` |
| **Cheat Prevention** | Quiz questions served to clients **strip out the correct answer** (`.select("-correctAnswer")`); answers are evaluated strictly on the server | `backend/src/controllers/quiz.controller.js` |
| **Injection Defense** | Mongoose ODM enforces strict schema typing, sanitizing query payloads against NoSQL injection | `backend/src/models/` |
| **Payload Sanitization** | `validateQuestion` checks that options array contains the declared correct answer and has valid lengths | `backend/src/middleware/validationMiddleware.js` |
| **CORS Policy** | Explicit `cors()` middleware prevents unauthorized cross-origin requests | `backend/src/app.js` |
| **Secret Management** | All database URIs and JWT secrets loaded strictly through environment variables | `backend/src/config/db.js`, `server.js` |

---

## 📚 Engineering Concepts Demonstrated

This table maps the repository directly to mandatory engineering evaluation criteria:

| Concept | Status | File Location / Evidence | Technical Explanation & Architectural Rationale |
|:---|:---:|:---|:---|
| **1. React Component Composition** | ✅ Implemented | `frontend/src/App.jsx` | Modular UI hierarchy with telemetry dashboard shell and status cards. |
| **2. State Management with useState** | ✅ Implemented | `frontend/src/App.jsx` | Manages client-side health probe state (`probing`, `connected`, `unreachable`). |
| **3. Side Effects with useEffect** | ✅ Implemented | `frontend/src/App.jsx` | Asynchronous API polling effect with component unmount cleanup guard. |
| **4. Async Data Fetching from API** | ✅ Implemented | `frontend/src/App.jsx` | Modern `fetch` consuming `/api/health` with HTTP response error checking. |
| **5. Client-Side Routing** | 📋 Planned (MVP) | `frontend/src/routes/AppRoutes.jsx` | Declarative React Router v7 routes between Dashboard, Challenge, and Auth pages. |
| **6. Problem Modeling** | 📋 Planned (MVP) | `backend/src/models/` | Discrete domain models for Users, Topics, Questions, and QuizAttempts in MongoDB. |
| **7. System Design Basics** | ✅ Implemented | Full Repository Structure | Decoupled client-server design: Vite React SPA communicates over REST to Express 5 API. |
| **8. RESTful Endpoint Design** | ✅ Implemented | `backend/src/app.js` | Semantic URIs, standardized HTTP methods, and normalized JSON envelopes. |
| **9. HTTP Status Codes** | ✅ Implemented | `backend/src/app.js`, `errorHandler.js` | Semantic status codes utilized: `200 OK`, `404 Not Found`, `500 Server Error`. |
| **10. Server-Side Error Handling** | ✅ Implemented | `backend/src/middleware/errorHandler.js` | Centralized `AppError` class and global Express error middleware formatting JSON envelopes. |
| **11. Middleware** | ✅ Implemented | `backend/src/app.js` | Middleware pipeline: CORS configuration, JSON body parsing, and error interceptors. |
| **12. Mongo Schema Modeling** | 📋 Planned (MVP) | `backend/src/models/` | Strict Mongoose schemas with enums, required validation, and ref relationships. |
| **13. Mongo CRUD Operations** | 📋 Planned (MVP) | `backend/src/controllers/` | Mongoose queries with `.select("-correctAnswer")` and atomic progression updates. |
| **14. Relational Schema Design (PK/FK)** | 📋 Planned (Phase 4) | `database/migrations/001_relational_schema.sql` | Normalized PostgreSQL schema for Guilds and social graphs using PK/FK constraints. |
| **15. SQL JOINs** | 📋 Planned (Phase 4) | `database/migrations/` | Multi-table SQL `JOIN` queries linking Users and Guilds for weekly leaderboards. |
| **16. LLM API Integration** | 📋 Planned (Phase 2) | `backend/src/services/aiQuestionService.js` | Server-side integration calling Google Gemini 1.5 Flash via official client. |
| **17. Prompt Engineering** | 📋 Planned (Phase 2) | `backend/src/services/aiQuestionService.js` | System prompts enforcing role framing, Bloom's tiers, and curriculum guardrails. |
| **18. Structured Outputs** | 📋 Planned (Phase 2) | `backend/src/validators/aiQuestion.validator.js` | Strict Zod JSON schema validation guaranteeing parseable question response objects. |
| **19. Git Workflow** | ✅ Implemented | `.git/`, `.gitignore` | Branch isolation (`feature/project-foundation`), Conventional Commits, clean staging. |
| **20. Secrets Management** | ✅ Implemented | `.env.example`, `backend/src/config/env.js` | Zero hardcoded credentials; environment injection via `dotenv` with safe fallbacks. |
| **21. Event Loop** | ✅ Implemented | `backend/src/server.js` | Non-blocking asynchronous I/O offloading database connection attempts. |
| **22. Promises vs Callbacks** | ✅ Implemented | `backend/src/config/database.js` | Clean Promise chains and async handlers replacing legacy callback patterns. |
| **23. async / await** | ✅ Implemented | `server.js`, `database.js`, `App.jsx` | Linear asynchronous control flow across server listeners and frontend probe. |
| **24. Closures** | 📋 Planned (MVP) | `backend/src/controllers/quiz.controller.js` | Array callbacks retaining lexical scope over query result sets during grading. |
| **25. Hoisting & Scoping** | ✅ Implemented | Entire Codebase | Strict Temporal Dead Zone (TDZ) enforcement with `const`/`let` and ES Modules. |

---

## ⚡ Deep JavaScript Concepts

### 1. The Event Loop in CodeVerse's Backend
Node.js relies on a single execution thread powered by the **V8 Engine** and **libuv**. When a client hits `POST /api/quizzes/:topicId/submit`:
1. The incoming request is placed on the **Call Stack**.
2. Calling `Question.find()` initiates an asynchronous database I/O request, which is handed off to libuv's thread pool.
3. The main thread is immediately freed to handle incoming requests from other learners.
4. When MongoDB returns the records, libuv pushes the associated callback/promise resolution into the **Microtask Queue**.
5. The **Event Loop** continuously checks if the Call Stack is empty; once clear, it dequeues the microtask, resumes execution in the `submitQuiz` controller, and computes the score.

### 2. Promises vs Callbacks
Older Node.js applications relied on nested callback functions:
```javascript
// Historical callback pattern (prone to Callback Hell)
Question.find({ topic: topicId }, function(err, questions) {
    if (err) return handleErr(err);
    QuizAttempt.create(payload, function(err, attempt) { ... });
});
```
CodeVerse utilizes ES6+ **Promises** consumed via clean `async/await`:
```javascript
// Modern Promise consumption in CodeVerse (quiz.controller.js)
const questions = await Question.find({ topic: topicId });
const attempt = await QuizAttempt.create({ ... });
```
This guarantees predictable error propagation through unified `try / catch` blocks.

### 3. Closures in Action
A **closure** is the combination of a function bundled together with references to its lexical environment. In `backend/src/controllers/quiz.controller.js`:
```javascript
const evaluatedAnswers = answers.map((answer) => {
    // The inner arrow function forms a closure over 'questions' and 'score'
    const question = questions.find((q) => q._id.toString() === answer.question);
    if (!question) return null;
    const isCorrect = question.correctAnswer === answer.selectedAnswer;
    if (isCorrect) {
        score++; // Mutates score in outer lexical scope
    }
    return { question: question._id, selectedAnswer: answer.selectedAnswer, isCorrect };
}).filter(Boolean);
```
The inner callback retains access to the outer function's `questions` collection and mutates the outer `score` variable.

### 4. Hoisting and Temporal Dead Zone (TDZ)
- In the frontend (`GameHeader.jsx`, `KingdomMap.jsx`), components are declared using **function declarations** (`function GameHeader()`), which are hoisted to the top of their scope during compilation.
- In controllers and models, variables are strictly declared using `const` and `let`. Unlike `var` (which is hoisted and initialized as `undefined`), `const` and `let` reside in the **Temporal Dead Zone** from block entry until their declaration is evaluated, preventing subtle state bugs.

---

## 🎨 Design System

CodeVerse rejects generic, childish color schemes in favor of a **Dark, Futuristic Cyber-Game Aesthetic** that makes the learner feel like an elite terminal operative exploring an alien digital universe:

```text
┌────────────────────────────────────────────────────────────────────────┐
│  COLOR PALETTE TOKENS (index.css)                                     │
├──────────────────┬─────────────────┬───────────────────────────────────┤
│ Token            │ Hex Code        │ Semantic Purpose                  │
├──────────────────┼─────────────────┼───────────────────────────────────┤
│ --bg-primary     │ #0f172a         │ Deep Space Slate (Canvas Base)    │
│ --bg-secondary   │ #111827         │ Cyber Dark Navy (Navigation/HUD)  │
│ --bg-card        │ #1e293b         │ Tactical Card Surface             │
│ --bg-card-hover  │ #263449         │ Hover State Illumination          │
│ --purple         │ #7c3aed         │ Electric Violet (Active Realm)    │
│ --blue           │ #3b82f6         │ Cyber Neon Blue (Accent Elements) │
│ --xp-gold        │ #fbbf24         │ Pure XP Gold (Rewards & Meters)   │
│ --success        │ #22c55e         │ Emerald Matrix Green (Passed)     │
│ --boss-red       │ #ef4444         │ Critical Alert Red (Boss Realm)   │
│ --border         │ #334155         │ Subtle Grid Dividing Border       │
└──────────────────┴─────────────────┴───────────────────────────────────┘
```

### Visual Characteristics
- **Glassmorphism & Neon Glow:** Active cards utilize subtle outer box-shadow glows (`box-shadow: 0 0 24px rgba(124, 58, 237, 0.18)`).
- **Accessible Typography:** High contrast (`#f8fafc` text on `#0f172a` background) passing WCAG AAA standards for legibility.
- **Micro-Interactions:** Kingdom realm nodes gently elevate upon hover (`transform: translateY(-3px)`) with smooth CSS easing transitions.
- **Touch-Friendly Controls:** Large interactive target areas (minimum 48px height) ensuring ease of use for young learners on tablets or touch laptops.

---

## 🧠 UX Principles

To keep a 4th-grade student engaged and confident, the interface eliminates cognitive friction by constantly answering five core questions:

```text
  1. WHERE AM I?         ──► Clear Kingdom Header, Realm Breadcrumb ("Structure Realm")
  2. WHAT AM I LEARNING? ──► Plain-language mission subtitle ("HTML - Master structure")
  3. WHAT MUST I DO?     ──► Obvious, single primary action button ("Choose your next quest")
  4. DID I SUCCEED?      ──► Immediate visual reward (Gold XP counter, unlock animations)
  5. WHAT HAPPENS NEXT?  ──► Connected path leads directly to the next realm node
```

- **Zero Punishment for Failure:** Wrong answers are treated as "Sensor Glitches" or learning clues—not deductions or game-overs.
- **Progressive Disclosure:** Advanced options (like raw code views) are hidden until the learner completes foundational logic blocks.
- **Instant Gratification:** Every solved challenge triggers visual XP bar increments and milestone unlocks.

---

## 🚶 Example User Journey

```text
[STEP 1: The Mission Begins]
A 4th-grade learner opens CodeVerse and sees their command deck.
Header displays: "LV 01 | 0 / 100 XP".
A friendly robot avatar announces: "Mission 01: Help the Rover Reach the Energy Crystal!"

[STEP 2: Visual Logic Construction]
Instead of writing syntax, the learner drags 3 visual blocks:
[MOVE FORWARD] ──► [TURN RIGHT] ──► [MOVE FORWARD]
They press RUN. The rover navigates the digital grid and collects the crystal!

[STEP 3: Celebration & Feedback]
🎉 "Mission Accomplished!"
+50 XP awarded! The XP meter animates to 50%, and the next path node lights up.

[STEP 4: Scaffolding a Loop]
Mission 02 requires crossing a long bridge (8 tiles).
The learner tries dragging 8 separate MOVE blocks.
The game prompts: "Tip: Use the Repeat Loop block to save power!"
The learner snaps: [REPEAT 8 TIMES: MOVE FORWARD].
Success! The concept of Iteration is learned without ever typing 'for' or 'while'.

[STEP 5: The Code Reveal (Dual-View)]
The learner clicks "Inspect Code Matrix".
A glowing side panel reveals the real-world JavaScript code:
for (let step = 0; step < 8; step++) {
    rover.moveForward();
}
The learner realizes: "I just wrote real JavaScript!"
```

---

## 🎓 Project Viva Preparation

This comprehensive Q&A guide prepares the developer for technical examination across all engineering assessment levels:

### Level 1: Fundamentals & Vision
<details>
<summary><strong>Q: What core problem does this project solve?</strong></summary>

**A:** Traditional coding education introduces complex syntax (semicolons, parentheses, keywords) before beginners understand programming logic. CodeVerse solves this by abstracting logic into visual, interactive game mechanics first. Learners master sequencing, loops, and conditions before transitioning to real code syntax.
</details>

<details>
<summary><strong>Q: Why was React selected for the frontend?</strong></summary>

**A:** React provides a declarative component-driven model and efficient DOM reconciliation via its Virtual DOM. This allows rapid updates of game HUD states (XP bars, level badges, realm unlocking) without full-page reloads.
</details>

---

### Level 2: Implementation Details
<details>
<summary><strong>Q: Where and why are MongoDB ObjectId references used?</strong></summary>

**A:** In `backend/src/models/Question.js` and `QuizAttempt.js`, we use `mongoose.Schema.Types.ObjectId` with `ref: "Topic"` and `ref: "User"`. This normalizes data, avoiding duplicate topic strings across thousands of questions while enabling clean population (`.populate("topic", "title")`).
</details>

<details>
<summary><strong>Q: How does the backend prevent quiz cheating?</strong></summary>

**A:** In `backend/src/controllers/quiz.controller.js`, the `startQuiz` endpoint uses Mongoose's `.select("-correctAnswer")` projection. This strips the correct answer from the HTTP response. The answers are evaluated exclusively on the server during the `submitQuiz` POST request.
</details>

---

### Level 3: Architecture & Security
<details>
<summary><strong>Q: Why use JWT instead of traditional server sessions?</strong></summary>

**A:** JSON Web Tokens allow stateless authentication. The server does not need to store session IDs in memory or Redis. The token contains cryptographically signed user claims (`id`, `role`), which any horizontal backend instance can verify using the shared `JWT_SECRET`.
</details>

<details>
<summary><strong>Q: Why are both MongoDB and PostgreSQL featured in the architecture?</strong></summary>

**A:** CodeVerse leverages a polyglot persistence strategy. MongoDB's document model is ideal for flexible, semi-structured curriculum content, nested lesson blocks, and dynamic quiz formats. PostgreSQL is architected for strict relational integrity, ACID transactions, and complex queries involving social graphs, guilds, and competitive leaderboards where SQL `JOIN`s are essential.
</details>

---

### Level 4: AI Systems & Adaptation
<details>
<summary><strong>Q: How does the AI know what difficulty level to generate?</strong></summary>

**A:** The backend aggregates the learner's profile (current level, mastery percentage per topic, past incorrect answers). It maps this to Bloom's Taxonomy (Recognition $\rightarrow$ Application $\rightarrow$ Debugging) and injects strict constraints into the LLM prompt, forbidding constructs above the learner's current syllabus.
</details>

<details>
<summary><strong>Q: What safeguards prevent an LLM from breaking the quiz UI?</strong></summary>

**A:** We enforce structured outputs using response schema mode. If the model returns invalid JSON, missing properties, or an option list that doesn't include the correct answer, the backend's validation layer catches the failure and serves a verified fallback question from the MongoDB seed bank.
</details>

---

### Level 5: Scale, Cost & Production Engineering
<details>
<summary><strong>Q: How would you reduce LLM API operational costs with 100,000 active learners?</strong></summary>

**A:** 
1. **Semantic Caching:** Cache generated questions in Redis keyed by `topic:level:difficulty`. Identical requests can be served from cache rather than calling the LLM.
2. **Batch Pre-generation:** Run off-peak background workers to synthesize and validate question pools.
3. **Hybrid Generation:** Serve 80% curated/cached questions and 20% dynamic AI questions for personalized mistake remediation.
</details>

<details>
<summary><strong>Q: How does the system handle high traffic during peak classroom hours?</strong></summary>

**A:** The stateless Express backend can scale horizontally behind an NGINX or AWS ALB load balancer. Static React assets are distributed via a global CDN (e.g., Cloudflare/Vercel). Database read operations on topics and questions can be cached using Redis.
</details>

---

### Level 6: Deep System Reasoning & Trade-offs
<details>
<summary><strong>Q: Why execute user-submitted code in the browser instead of on the backend?</strong></summary>

**A:** Running arbitrary beginner code on a Node.js backend requires complex Docker sandboxing (e.g., gVisor, Firecracker) to prevent Remote Code Execution (RCE), fork bombs, and DDoS attacks. For educational code, executing in an isolated client-side Web Worker or Pyodide (WebAssembly) sandbox provides zero server risk, zero latency, and zero server compute costs.
</details>

<details>
<summary><strong>Q: What trade-off was made by separating the React frontend and Express backend?</strong></summary>

**A:** Decoupling frontend and backend increases deployment complexity (managing two services, CORS policies, environment variables). However, it provides complete architectural flexibility: the same Express REST API can eventually power mobile applications (React Native) or classroom dashboards without rewriting backend business logic.
</details>

---

## 🗺️ Product Roadmap

```mermaid
gantt
    title CodeVerse Authoritative Development Roadmap
    dateFormat  YYYY-MM
    section Phase 1: MVP Core
    Step 0 Foundation Setup (Workspaces, Health Probe)   :done,    p1_0, 2026-09, 2026-10
    Authentication Subsystem (JWT, bcrypt)              :active,  p1_1, 2026-10, 2026-11
    Curriculum & Topics Domain                          :         p1_2, 2026-11, 2026-11
    Visual Block Workspace (Blockly)                    :         p1_3, 2026-11, 2026-12
    Browser Web Worker Execution Sandbox                :         p1_4, 2026-12, 2026-12
    Deterministic Quiz Engine & Grading                 :         p1_5, 2026-12, 2027-01
    XP Formulas & Level Progression                     :         p1_6, 2027-01, 2027-01
    section Phase 2: Adaptive Learning
    Adaptive Difficulty Engine (Bloom's Staircase)      :         p2_1, 2027-01, 2027-02
    Gemini 1.5 Flash Question Generation                :         p2_2, 2027-02, 2027-03
    Structured Zod Validation & Fallback Bank           :         p2_3, 2027-03, 2027-03
    section Phase 3: Production Hardening
    Comprehensive Test Automation & CI/CD               :         p3_1, 2027-03, 2027-04
    Rate Limiting, Observability & Cloud Deployment     :         p3_2, 2027-04, 2027-05
    section Phase 4: Social Systems
    PostgreSQL 16 Schema & Guild Migration              :         p4_1, 2027-05, 2027-06
    Relational Leaderboards & Multi-table SQL JOINs     :         p4_2, 2027-06, 2027-07
```

---

## 🤝 Contributing

1. Fork the repository (`git checkout -b feature/AmazingFeature`).
2. Commit your changes with clear messages (`git commit -m 'Add AmazingFeature'`).
3. Push to the branch (`git push origin feature/AmazingFeature`).
4. Open a Pull Request.

---

## 📄 License

Distributed under the **ISC License**. See `LICENSE` for more information.

---

## 🌟 Final Vision

> *"Don't just learn to code.*  
> *Learn to think, build, experiment, and create."*

**CodeVerse** envisions a world where no student is alienated by confusing syntax or boring lectures. By blending game mechanics, computational thinking, visual blocks, and AI adaptation, we empower the next generation of engineers to build the future—one realm at a time.

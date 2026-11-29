# StudySphere 🎓

> **Peer study partner matching for college students and skill learners.**  
> Built for students who are tired of studying alone and want to find an accountable peer matched by topic, experience level, availability, and study goals.

---

## 📌 Problem Statement

College students and self-directed learners aged 18 and above who want to master a new skill (like JavaScript, Python, or Data Structures & Algorithms) often have trouble finding the right study partner. 

Today, learners search through cluttered WhatsApp groups, fragmented Discord servers, or study in isolation. Notifications and social media constantly pull attention away, leaving questions unanswered and motivation depleted. 

**StudySphere** provides a distraction-free, student-only platform where learners showcase what they are studying, get matched with peers based on a transparent rule-based algorithm, agree on study times, and hold each other accountable through weekly recurring study sessions.

---

## 🚀 Features in the MVP

### 1. Authentication & Age Gate (18+)
- Email & password registration and Google OAuth sign-in via Better Auth.
- Mandatory email verification before accessing the application.
- Server-enforced self-declared age check requiring users to be 18 or older.
- Two distinct roles: `student` and `admin`.

### 2. Comprehensive Study Profile
- Track 1 to 5 skill topics: JavaScript, Python, Java, C/C++, DSA, Web Development, SQL and Databases, Machine Learning, or Other.
- Skill levels (`beginner`, `intermediate`, `advanced`) with calculated "Days Studying" from start dates.
- Granular weekly availability matrix (Days: Mon–Sun; Time slots: Morning, Afternoon, Evening, Night).
- Study goals (Skill, Exam, College Subject, Other) and a 300-character bio.
- Profile completeness tracking.

### 3. Algorithmic Peer Matching (`0–100` Match Score)
- Transparent rule-based score comparing two profiles:
  - **Topic Match (35 pts)**: Shared study topics.
  - **Level Match (20 pts)**: Skill level alignment.
  - **Days Studying (15 pts)**: Relative experience parity.
  - **Availability Overlap (20 pts)**: Overlapping day/time slots.
  - **Study Goal (10 pts)**: Alignment on reasons for studying.
- Dynamic match breakdown bars explaining the score.
- Search and filter by topic, level, minimum days studying, and availability.

### 4. Study Requests & Safety
- Send study requests with a shared topic and a maximum 40-word introductory message.
- Enforced limits: Maximum 10 requests per day (`MAX_REQUESTS_PER_DAY`); maximum 1 pending request between any two users.
- Receiver can accept or decline without awkward explanations.

### 5. Chat & Session Scheduling
- Clean, focused 1-on-1 text chat unlocked upon request acceptance.
- Serverless-compatible polling (every 3–5 seconds) without WebSockets.
- Rate-limited messaging (max 1 message/second per user).
- Propose and confirm study sessions with Google Meet links.
- Weekly recurring sessions with automated email reminders sent before meetings.

### 6. Safety & Admin Governance
- Immediate bilateral **Block**: Hides blocked users from peer search, prevents requests, and denies message access.
- **Report System**: Selectable reason and 500-character detail field with rate limiting.
- **Admin Dashboard (`/admin`)**: Protected by server-side `requireAdmin()` guard. Review open reports, suspend or unsuspend abusive users, and trigger scheduled reminders on demand.
- Full self-service account deletion cascading through all user data.

---

## 🚫 Features Out of Scope for MVP

As specified in the PRD (Sections 4.9 and 10), the following features are intentionally out of scope for the MVP:
- **Voice and Video Calling**: Users use external Google Meet, Zoom, or Discord links.
- **Real-Time WebSockets**: Polling is intentionally used for serverless hosting compatibility.
- **Gamification**: Study points, streaks, badges, and leaderboards are deferred to Phase 2.
- **AI Study Assistant**: AI proctoring, doubt solvers, and chatbots are out of scope.
- **Mobile Native Apps**: Responsive mobile web application (optimized for 375px+).
- **Users Under 18**: High school students (under 18) require parental consent infrastructure (deferred to Phase 3).
- **Payments & Subscriptions**: 100% free for students during pilot.
- **Machine Learning Matching**: Scoring is deterministic and rule-based for complete explainability.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack/Webpack, TypeScript) |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui, Lucide Icons, Sonner |
| **Animations** | Motion (with reduced motion support under 300ms) |
| **Database** | MongoDB (Official Native Driver `mongodb` v7 — **No Mongoose**) |
| **Authentication** | Better Auth (Email/Password, Google OAuth, Sessions) |
| **Validation** | Zod (strict client and server schema validation) |
| **Email Service** | Nodemailer (SMTP / Gmail / Resend) |
| **Testing** | Vitest, mongodb-memory-server, ESLint |
| **Hosting** | Vercel (Web App & Serverless APIs) + MongoDB Atlas (Database) |

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and configure the following variables:

| Variable | Required | Description | Example |
|---|---|---|---|
| `MONGODB_URI` | **Yes** | Connection string for MongoDB database | `mongodb+srv://user:pass@cluster.mongodb.net/studysphere` |
| `MONGODB_DB_NAME` | No | Database name override | `studysphere` |
| `BETTER_AUTH_SECRET` | **Yes** | 32+ character random secret for signing tokens | Generate via `openssl rand -hex 32` |
| `BETTER_AUTH_URL` | **Yes** | Public canonical URL of the application | `http://localhost:3000` (or `https://your-domain.vercel.app`) |
| `NEXT_PUBLIC_APP_URL`| **Yes** | Public URL used in frontend metadata & links | `http://localhost:3000` (or `https://your-domain.vercel.app`) |
| `ADMIN_EMAILS` | No | Comma-separated list of admin emails | `admin@studysphere.edu,team@college.edu` |
| `CRON_SECRET` | No | Secret bearer token for automated Vercel Cron | Generate via `openssl rand -hex 16` |
| `GOOGLE_CLIENT_ID` | Optional | Google Cloud Console OAuth Client ID | `123456789-abc.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET`| Optional| Google Cloud Console OAuth Client Secret | `GOCSPX-abc123xyz` |
| `SMTP_HOST` | Optional | SMTP mail server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | Optional | SMTP mail server port | `465` (SSL) or `587` (TLS) |
| `SMTP_USER` | Optional | SMTP username / email address | `notifications@studysphere.app` |
| `SMTP_PASS` | Optional | SMTP password or Google App Password | `abcd efgh ijkl mnop` |
| `EMAIL_FROM` | Optional | Sender display name and address | `StudySphere <noreply@studysphere.app>` |
| `SEED_ALLOW` | No | Must be set to `true` to allow `npm run seed` in production | `true` |

---

## 🏃 Local Setup & Development

### 1. Clone the repository
```bash
git clone https://github.com/your-username/studysphere01.git
cd studysphere01
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# Fill in your MONGODB_URI and BETTER_AUTH_SECRET in .env
```

### 4. Seed demo data (optional for local testing)
```bash
npm run seed
```

### 5. Run development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Action |
|---|---|
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Build optimized production bundles for all routes |
| `npm start` | Run Next.js production server |
| `npm run lint` | Run ESLint checks across TypeScript and React code |
| `npm test` | Run Vitest unit and integration test suite |
| `npm run seed` | Seed 9 realistic demo peers, requests, and schedules (refuses in production without `SEED_ALLOW=true`) |
| `npm run seed:clear` | Safely remove all demo records (`isDemo: true`) without touching real data |

---

## 🤖 How This App Was Built

StudySphere was built using **Antigravity**, Google DeepMind's agentic AI assistant, guided step-by-step by human engineers from the team following the **StudySphere Product Requirements Document (PRD v2.1)**. 

Every component, scoring heuristic, database index, security guard, and server route was engineered iteratively, cross-verified with 55 unit and integration tests, and strictly reviewed to meet university software engineering standards.

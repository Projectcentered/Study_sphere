---
trigger: always_on
---

# StudySphere Project Context & Team 12 Guidelines

This rule automatically gives every Team 12 collaborator's Antigravity agent complete context on StudySphere so teammates can seamlessly continue development, pitch updates, or viva preparation from any machine.

## 1. Project Identity & Live Resources
- **Project**: **StudySphere** — Peer study partner matching platform for college students and adult skill learners (`18+`).
- **Course / Institution**: Innovation & Entrepreneurship (`DMB0101`), B-Tech CSE–IoT, NIET Greater Noida | Faculty Mentor: **Mr. Shawan Mondal**.
- **Team 12 Roles**:
  - **Govind Kumar**: MVP Architecture & Full-Stack Engineering
  - **Gaurav Singh**: Problem Discovery & User Validation
  - **Gaurav Mouar**: Documentation & Legal Compliance (DPDP Act 2023)
  - **Gungun Verma**: Design Thinking & UX Research
  - **Harsh Kumar Jha**: Market Sizing, BMC, SWOT/PESTLE & Unit Economics
- **Live Production URL**: `https://study-sphere-sdsb.vercel.app`
- **GitHub Repository**: `https://github.com/Projectcentered/Study_sphere`
- **Editable Canva Presentation** (`15 slides`, Design ID `DAHcajsfDqc`): `https://canva.link/pyfwk37oid2o0z2`
- **Team Viva Deliverables in Repo Root**:
  - `TEAM_VIVA_PACK.md` — Master index & pre-demo checklist
  - `StudySphere_Pitch_Deck.pptx` — 15-slide presentation with live site screenshots embedded
  - `StudySphere_PPT_15_Slides_Explained_and_QA.pdf` — Slide-by-slide stage script, Q&A & Speaker Alerts
  - `StudySphere_Role_Wise_Viva_Questions.pdf` — Role-wise cross-questions for all 5 members
  - `StudySphere_IE_40_Basic_and_Tricky_Questions.pdf` — 20 Basic + 20 Tricky Innovation & Entrepreneurship questions
  - `README.md`, `DEMO.md`, `TESTING.md` — Technical documentation & 5-minute demo guide

## 2. Critical Engineering Invariants (Do Not Regress!)
- **Tech Stack**: Next.js 16 (App Router, Turbopack, `cacheComponents: true`), Tailwind CSS v4, MongoDB native driver `mongodb` v7 (no Mongoose), Better Auth (Email/Password + Google OAuth), Zod, Nodemailer (Gmail SMTP).
- **Build Mode**: Keep Turbopack (`next dev` / `next build`) in `package.json`; `@tailwindcss/turbopack` in `next.config.ts` requires it.
- **Auth & Origin Fixes Already Applied**:
  - `src/lib/auth-client.ts` resolves origin dynamically (`window.location.origin`) to prevent mobile/production `Failed to fetch`.
  - `src/app/api/auth/[...all]/route.ts` uses direct `auth.handler(req)` exports and `src/lib/auth.ts` includes full Proxy traps (`get`, `has`, `ownKeys`, `getOwnPropertyDescriptor`).
  - `src/lib/session.ts` normalizes Next.js `ReadonlyHeaders` via `new Headers(rawHeaders)` and rethrows Next.js internal `digest` bailout errors.
  - `src/lib/mongodb.ts` caches `global._mongoClient` across environments when `uriOverride` is omitted; `getDb()` requires `MONGODB_DB_NAME` (`studysphere`).
  - `src/app/sign-in/page.tsx` uses `window.location.assign("/dashboard")` after login to bypass stale pre-login prefetched redirects.
- **Email & Seeding**:
  - `src/lib/email.ts` strips whitespace from `SMTP_PASS` (Gmail App Password); `src/app/verify-email/page.tsx` checks `res.error` on resend.
  - `vercel.json` cron is daily (`0 0 * * *`) for Vercel Hobby plan compliance.
  - `scripts/seed.mjs` populates `MONGODB_DB_NAME` (`studysphere`) with 9 demo peers (`isDemo: true`). Never commit `.env` or secret keys.

## 3. Honest MVP vs. Future Roadmap Boundaries (Never Misrepresent!)
- **Live Today (`Q4 2026 MVP`)**:
  - Routes: `/`, `/sign-up`, `/sign-in`, `/verify-email`, `/confirm-dob`, `/onboarding`, `/peers`, `/peers/[id]`, `/chat`, `/dashboard`, `/dashboard/requests`, `/dashboard/profile`, `/dashboard/blocked`, `/dashboard/settings`, `/admin`.
  - 9 Fixed Topics: `JavaScript`, `Python`, `Java`, `C/C++`, `DSA`, `Web Development`, `SQL and Databases`, `Machine Learning`, `Other`.
  - 5-Factor Deterministic Match Score (`0–100`): Topic Match (`35`), Level Match (`20`), Availability Overlap (`20`), Days Studying Parity (`15`), Study Goal (`10`).
  - Guardrails: Shared topic required, `40`-word intro cap, `10` requests/day cap, `1` pending request per pair, `1` msg/sec chat rate limit, 3–5s polling, weekly recurring session proposals (external Google Meet links), bilateral Block/Report, `/admin` moderation (`requireAdmin()`), server-enforced `18+` DOB check.
- **Phase 2 (`H1 2027` — NOT in live codebase)**: Study Points, Streaks, Pomodoro timers, in-app WebRTC video rooms, real-time WebSockets, capped AI exam prep (`Student Plus ₹99/mo` or `₹499/sem`, ~54-user commercial break-even on ~₹4,500/mo scaled ops).
- **Phase 3 (`H2 2027` — NOT in live codebase)**: Institutional SSO campus badges, B2B Departmental NAAC `Criteria 2.3.1` Analytics (`₹25k/dept/yr`), DPDP Section 9 parental-consent flow for Under-18 learners.
- **PPT Speaker Clarifications**: On `StudySphere_Pitch_Deck.pptx`, clarify orally: Slide 9 missing numbers (`4.3 Cr` TAM / `60L` SAM / `400–500` NIET SOM), Slide 11 (`₹25k` is per-department cohort tier & `~54` break-even), Slide 14 (basic scheduling/daily checks exist in MVP; sub-hour push reminders are Phase 2), Slide 15 (replace QR placeholder verbally with `study-sphere-sdsb.vercel.app`).

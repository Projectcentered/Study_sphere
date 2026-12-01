# StudySphere — Team 12 Viva & Presentation Master Pack

> **Course**: Innovation & Entrepreneurship (`DMB0101`) | **Department**: B-Tech CSE–IoT (NIET Greater Noida)  
> **Faculty Mentor**: Mr. Shawan Mondal  
> **Live Production Website**: https://study-sphere-sdsb.vercel.app  
> **Editable Canva Deck**: https://canva.link/pyfwk37oid2o0z2 *(Design ID: `DAHcajsfDqc`)*  
> **GitHub Repository**: https://github.com/Projectcentered/Study_sphere

---

## 1. Quick Download Links (For All Team 12 Members)

| Document | Purpose | Direct 1-Click Download |
| :--- | :--- | :--- |
| **Pitch Deck (15 Slides PPTX)** | Final presentation with live website screenshots embedded on Slides 1, 4 & 6 | [Download PPTX](https://raw.githubusercontent.com/Projectcentered/Study_sphere/main/StudySphere_Pitch_Deck.pptx) |
| **PPT Slide-by-Slide Guide (8-Page PDF)** | Exact content of all 15 slides + Hinglish/English stage explanation + point-wise Q&A + Speaker Alerts | [Download PDF](https://raw.githubusercontent.com/Projectcentered/Study_sphere/main/StudySphere_PPT_15_Slides_Explained_and_QA.pdf) |
| **Role-Wise Tricky Cross-Questions (9-Page PDF)** | Deep evaluator traps tailored separately for Govind, Gaurav Singh, Gaurav Mouar, Gungun & Harsh + Rapid-Fire table | [Download PDF](https://raw.githubusercontent.com/Projectcentered/Study_sphere/main/StudySphere_Role_Wise_Viva_Questions.pdf) |
| **40 I&E Question Bank (9-Page PDF)** | 20 Basic + 20 Tricky pure Innovation & Entrepreneurship questions with model answers | [Download PDF](https://raw.githubusercontent.com/Projectcentered/Study_sphere/main/StudySphere_IE_40_Basic_and_Tricky_Questions.pdf) |

---

## 2. Team 12 Member Roles & Viva Focus Areas

| Member | Primary Responsibility | Key Topics to Own in Viva |
| :--- | :--- | :--- |
| **Govind Kumar** | MVP Architecture & Full-Stack Engineering | 5-Factor Match (`src/lib/match.ts`), Serverless APIs, Polling (`3–5s`) vs WebSockets, Security (`ReadonlyHeaders` production fix, Zod, rate limits), 55 unit/integration tests |
| **Gaurav Singh** | Problem Discovery & User Validation | Isolated learner paradox, coordination vs motivation, campus validation without bias, Adverse Selection defense |
| **Gaurav Mouar** | Documentation & Legal Compliance | DPDP Act 2023 (Section 9 18+ age gate, Right to Erasure vs moderation records, `underage` reporting), Admin governance (`/admin`), external Meet link notice |
| **Gungun Verma** | Design Thinking & UX Research | Empathize $\rightarrow$ Define $\rightarrow$ Ideate $\rightarrow$ Prototype $\rightarrow$ Test, SCAMPER rules in code (`40-word` intro cap, request gating), onboarding drop-off & rejection anxiety safeguards |
| **Harsh Kumar Jha** | Market Sizing, BMC, SWOT/PESTLE & Unit Economics | TAM (~4.3 Cr) / SAM (~60L) / SOM (400–500 NIET $\rightarrow$ 50k NCR), Zero-CAC GTM, Freemium (`₹0` core, `₹99/mo` Phase 2 Plus, `₹25k/dept` Phase 3), ~54 subscriber break-even |

---

## 3. Honest MVP vs. Phase 2/3 Boundaries (Do NOT Bluff on Stage!)

Always keep this clear distinction when answering judges:

- **Live Today (`Q4 2026 MVP` on Vercel + MongoDB Atlas)**:
  - Auth: Email/Password (mandatory email verification via Gmail SMTP) + Google OAuth + server-enforced 18+ DOB gate.
  - 9 Fixed Study Topics: `JavaScript`, `Python`, `Java`, `C/C++`, `DSA`, `Web Development`, `SQL and Databases`, `Machine Learning`, `Other`.
  - 5-Factor Match Engine (`0–100`): Topic (`35`) + Level (`20`) + Availability Overlap (`20`) + Days Studying Parity (`15`) + Study Goal (`10`), with visual breakdown bars on `/peers/[id]`.
  - Anti-Spam Guardrails: Shared topic required, `40-word` intro message limit, `10` requests/day cap, max `1` pending request per pair, `1 msg/sec` chat rate limit.
  - Accountability & Safety: 1-on-1 chat (`/chat`), weekly recurring session proposal (with external Google Meet link), daily Vercel Cron / admin reminder triggers, 1-click bilateral Block (`/dashboard/blocked`), Report system, and `/admin` moderation (`requireAdmin()`).
- **Deferred to Phase 2 (`H1 2027`)**:
  - Gamification (`Study Points`, `Streaks`), in-app `WebRTC` audio/video rooms, real-time WebSockets / push reminders, and `Student Plus (₹99/mo)` exam prep add-ons.
- **Deferred to Phase 3 (`H2 2027`)**:
  - Institutional SSO (`Verified Campus Badges`), B2B Departmental NAAC `Criteria 2.3.1` Analytics (`₹25k/dept/yr`), and DPDP Section 9 parental-consent flow for Under-18 learners.

---

## 4. Critical Speaker Alerts for the Final PPTX (`StudySphere_Pitch_Deck.pptx`)

When presenting the 15-slide Canva/PPTX deck, clarify these 4 points proactively before judges challenge them:

1. **Slide 9 (Market Wedge)**: Exact TAM/SAM/SOM numbers aren't printed on the slide — state orally: *~4.3 Crore TAM (AISHE), ~60 Lakh SAM, and 400–500 NIET pilot SOM scaling to 50,000+ Delhi-NCR students*.
2. **Slide 11 (Monetization)**: Canva printed `₹25k / year / campus` — clarify orally that `₹25k/yr` is a **per-department cohort pilot**, and scaled commercial break-even (~₹4,500/mo infra) is **~54 Student Plus subscribers** at ₹99/mo (`₹84` net contribution margin).
3. **Slide 14 (Roadmap)**: Canva listed `reminders` under `H1 2027 Phase 2` — clarify that basic weekly scheduling and daily cron/admin reminder checks are already built in the MVP, while `H1 2027 Phase 2` adds real-time sub-hour push alerts & in-app WebRTC rooms.
4. **Slide 15 (Live Demo)**: Shows placeholder text `QR / URL supplied with the live submission` — keep a pre-logged-in browser tab open at `https://study-sphere-sdsb.vercel.app` (`/peers`, `/peers/[id]`, `/chat`, `/dashboard`) for instant judge testing.

---

## 5. Quick Pre-Demo Checklist for Teammates

- **Login on Demo Day**:
  - Fastest sign-in: Click **"Continue with Google"** (instant activation, just confirm 18+ DOB on `/confirm-dob`).
  - Email/Password sign-up: If the verification link isn't in Primary Inbox, check **Spam / Updates**, or click **Resend email** at `/verify-email?email=<your-email>`.
- **Pre-Open Browser Tabs**:
  1. Tab 1: `https://study-sphere-sdsb.vercel.app` (Hero)
  2. Tab 2: `/peers` (logged in, showing ranked match cards)
  3. Tab 3: `/peers/[id]` (showing 5-factor `Why this match` bars)
  4. Tab 4: `/dashboard` (showing stats & recommendations)
  5. Tab 5: `/chat` (ready to propose a weekly session)

# StudySphere Product Requirements Document (PRD)

| Item | Details |
|---|---|
| Version | 2.1 (draft), 13 November 2026 |
| Team | Group 12A, Innovation and Entrepreneurship (DMB0101) |
| Stack | Next.js (App Router, TypeScript), MongoDB (native driver), Better Auth (email + Google), shadcn/ui, Vercel + MongoDB Atlas |
| Status | Planning document. The app is not built yet. Survey and pilot are pending. |

## 1. Problem Statement
College students, and young adults aged 18 and above who are learning again after a drop year, find it hard to study a new skill with the right partner. A student who wants to learn JavaScript often does not know who else is learning the same thing at the same level. Today they use WhatsApp groups, Discord servers, YouTube and AI chatbots. Each tool does one small job, and none of them helps a student find a partner for the same topic.
Social media makes this worse, because the same phone used for study keeps pulling attention away. Students end up studying alone and doubts stay unsolved. There is no simple, student-only place where a learner can show what they are studying, find a partner for that topic and start studying together. The result is lost time, low focus and missed chances to learn from each other.
In simple words: students want to study, but they study alone, use too many apps and their phones pull them away. Our first focus is skill learners. A student survey is planned to confirm this problem.

## 2. Goals and Success Metrics
Primary goal for the MVP: check whether students start studying with a partner more easily when they can find one by topic, level and availability, instead of using general group chats.

| Metric | Target for the pilot (20-30 students) |
|---|---|
| Profile completion | More than 60% of signed-up users complete their study profile |
| Study requests sent | At least 15 requests during the pilot |
| Request accept rate | More than 30% of requests are accepted |
| Chats started | At least 8 peer pairs start a chat |
| Retention | More than 25% of users return within 7 days of first visit |
| Repeat sessions | At least 5 peer pairs have more than one study session |

These are targets we set for the pilot. They are not results. Real numbers will be reported after the pilot.

## 3. Target Users
| Group | Who | When |
|---|---|---|
| Primary | College students aged 18 and above who are learning a skill | MVP |
| Secondary | Drop-year or study-line-dropped learners aged 18 and above | MVP |
| Future | School students from class 8 (under 18), with parental consent and safety rules | Phase 3 |

- **Persona A, the Skill Learner (example)**: A college student who wants to learn a new skill, for example JavaScript. They do not know where to start and want a partner who has studied the topic for longer.
- **Persona B, the Exam Preparer (example, later phase)**: A student or drop-year learner, aged 18 or above, preparing a topic for an exam such as GATE. They study alone and want a regular partner. Exam topics are added in Phase 2.

The personas are examples written by the team. They are not survey results.

## 4. MVP Feature Scope

### 4.1 Authentication
- Sign up and sign in with email and password, and with Google.
- Email verification through an email service (provider [to be decided]). A user must verify the email before using the app.
- Date of birth field. Users under 18 cannot register in the MVP. This check is self-declared.
- Sessions are managed by Better Auth. Dashboard, profile, finder, requests and chat are protected routes.
- Two roles: student and admin.

### 4.2 Study Profile
- Name, date of birth (used only for the age check, never shown), institution (optional).
- Topics: 1 to 5 skill topics chosen from a fixed list (JavaScript, Python, DSA, web development) plus an "Other" option. Exam topics are added in Phase 2. For each topic, the level (beginner, intermediate, advanced) and the date the user started studying it. "Days studying" is calculated from this date.
- Availability: days of the week and time slots (morning, afternoon, evening, night).
- Study goal: learn a skill, prepare for an exam, a college subject, or other.
- Short bio, maximum 300 characters. A profile is "complete" when all required fields are filled.

### 4.3 Peer Finder
- The "Find Peers" page lists other complete profiles that share at least one topic with the user, ranked by the Study Match score (section 6).
- Filters: topic, level, minimum days studying, availability.
- The page never shows the user themselves or users they have blocked.

### 4.4 Study Request
- A user sends a request to a peer with a short message. The message word limit is [to be decided].
- Status: pending, accepted or declined. Only one pending request is allowed between two users. A daily send limit is [to be decided].
- The receiver can decline without giving a reason. Accepting a request unlocks the chat.

### 4.5 Chat (simple, polling)
- Text chat between two peers after a request is accepted. Only these two users can read the messages.
- The page checks for new messages every few seconds (polling). Real-time chat is planned for Phase 2.

### 4.6 Scheduling
- A peer proposes a date and time for a study session. The other peer confirms or declines. Both see the confirmed slot.
- Retention hook: two peers can repeat a session every week. The app sends an email reminder before each session, and the dashboard shows the number of sessions this week.

### 4.7 Safety
- Report a user with a reason. Block a user. A blocked user cannot send requests or messages.

### 4.8 Admin
- An admin can view reports and suspend an account. Normal users cannot open admin pages.

### 4.9 Out of Scope for the MVP
- Voice and video calls, Study Points, streaks and leaderboards, AI study assistant, AI proctor or focus check, Opportunity Hub (hackathons, internships).
- Users under 18, real-time chat, mobile app (the MVP is a responsive website), payments and ML-based matching.

## 5. Core User Flows
- Flow 1, onboarding: Sign up, verify email, set the study profile, then land on the dashboard.
- Flow 2, find a peer: Open Find Peers, apply filters, see ranked results with a match badge, open a profile and send a request.
- Flow 3, study together: The peer accepts, both open the chat and agree on a study time.

## 6. Study Match Score
A rule-based score from 0 to 100 compares two profiles. It is computed on the server when needed and kept in one function, so the weights are easy to tune later. No machine learning is used in the MVP.

| Attribute | Weight | Rule |
|---|---|---|
| Same topic | 35 | At least one shared topic is required. More shared topics give more points. |
| Level match | 20 | Same level gets full points, one level apart gets half, further apart gets 0. |
| Days studying | 15 | The closer the two values are, the more points are given. |
| Availability overlap | 20 | Two or more shared day and time slots give full points, one gives half, none gives 0. |
| Study goal | 10 | Same goal gets full points, otherwise 0. |

Weights are a team proposal and will be tuned after the pilot. Buckets: Great Match (80-100), Good Match (60-79), Fair Match (40-59), Low Match (below 40).

## 7. Data Model (MongoDB Collections)
Collections are accessed through the native MongoDB driver. Better Auth manages the user records and the app adds its own fields.

### 7.1 users
| Field | Type | Notes |
|---|---|---|
| _id | ObjectId | Primary key |
| name, email | string | Email is unique |
| emailVerified | boolean | Managed by Better Auth |
| role | "student" \| "admin" | Default student |
| dateOfBirth | Date | Private, used only for the 18+ check |
| status | "active" \| "suspended" | Set by admin |
| createdAt, updatedAt | Date | |

### 7.2 profiles
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | Reference to users._id |
| institution | string | Optional |
| topics | Array of { topic, level, studyingSince } | topic from fixed list or "Other"; level: beginner, intermediate or advanced |
| availability | Array of { day, slot } | slot: morning, afternoon, evening or night |
| goal | string | skill, exam, college_subject or other |
| bio | string | Maximum 300 characters |
| profileComplete | boolean | Only complete profiles appear in Find Peers |

### 7.3 requests
| Field | Type | Notes |
|---|---|---|
| fromUserId, toUserId | ObjectId | Sender and receiver |
| topic | string | Topic the request is about |
| message | string | Short message |
| status | "pending" \| "accepted" \| "declined" | |
| matchScore | number | Score at the time the request was sent |
| createdAt, respondedAt | Date | |

### 7.4 messages, schedules, reports and blocks
| Collection | Main fields |
|---|---|
| messages | requestId, senderId, text, createdAt |
| schedules | requestId, proposedBy, startsAt, repeatWeekly (boolean), reminderSentAt, status ("proposed", "confirmed" or "declined") |
| reports | reporterId, reportedUserId, reason, status ("open" or "reviewed"), createdAt |
| blocks | blockerId, blockedId, createdAt |

## 8. Technical Architecture
| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), TypeScript |
| UI components | shadcn/ui (pre-built, editable components) |
| Database | MongoDB through the official native driver (no Mongoose) |
| Authentication | Better Auth with email and password and Google sign-in |
| Email verification | Email service (Nodemailer / SMTP) |
| Hosting | Vercel for the app and MongoDB Atlas for the database |
| Build tool | Antigravity |

### 8.1 Suggested routes
```
/                         landing page
/sign-up, /sign-in         auth pages
/onboarding               study profile setup after first sign up
/dashboard                overview, requests and upcoming sessions
/dashboard/profile        edit study profile
/peers                    Find Peers, ranked by Study Match score
/peers/[id]               peer profile and match breakdown
/chat/[requestId]         chat and scheduling for an accepted request
/admin                    reports and suspensions (admin only)
/api/profiles, /api/peers, /api/requests, /api/messages,
/api/schedules, /api/reports, /api/blocks
```

## 9. Non-Functional Requirements
- Responsive on mobile and desktop.
- Protected routes redirect users who are not signed in to /sign-in.
- Input validation on client and server.
- Passwords stored hashed by auth library. Secrets live only in environment variables and never in Git.
- Privacy: only 18+ users in MVP, minimum data collected, date of birth never shown.

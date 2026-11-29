# StudySphere Manual End-to-End Testing Guide

This testing document provides a step-by-step verification checklist for testing StudySphere. It uses 3 dedicated test accounts to validate all MVP features, security boundaries, and edge cases.

---

## Test Accounts Setup

| Account | Email | Password | Role | Primary Topic & Level | Purpose |
|---|---|---|---|---|---|
| **User A** | `aarav.test@college.edu` | `StudyPass123!` | Student | JavaScript (Intermediate) | Sender, Peer 1 |
| **User B** | `diya.test@college.edu` | `StudyPass123!` | Student | JavaScript (Beginner) | Receiver, Peer 2 |
| **Admin** | `admin.test@studysphere.edu` | `AdminPass123!` | Admin | *N/A* | Admin review, suspension & tools |

> [!NOTE]
> Ensure `ADMIN_EMAILS=admin.test@studysphere.edu` is present in your `.env` or environment variables before registering the Admin account.

---

## Step-by-Step Test Checklist

### 1. Age Gate & Under-18 Restriction
- [ ] Navigate to `/sign-up`.
- [ ] Attempt registration with Date of Birth set to **less than 18 years ago** (e.g., year 2012).
- [ ] **Expected Result**: Registration is rejected with error `"You must be 18 years of age or older to join StudySphere."`
- [ ] Change Date of Birth to **at least 18 years ago** (e.g., year 2003). Registration proceeds successfully.

### 2. Account Creation & Email Verification
- [ ] Register **User A** (`aarav.test@college.edu`) and **User B** (`diya.test@college.edu`).
- [ ] Attempt signing in before verifying email.
- [ ] **Expected Result**: Blocked with prompt to verify email address.
- [ ] Verify email via token link or test verification URL.
- [ ] Sign in with verified credentials. Redirects to `/onboarding`.

### 3. Study Profile Onboarding Wizard
- [ ] **Step 1 — Topics**: Select **JavaScript** (Level: Intermediate, Studying Since: 60 days ago).
- [ ] **Step 2 — Availability**: Select Monday & Wednesday Evenings.
- [ ] **Step 3 — Goals & Bio**: Goal: "Learn a skill". Bio: "Passionate about building frontend apps."
- [ ] Observe live preview card updating in real time.
- [ ] Submit profile. Verify redirect to `/dashboard`.
- [ ] Complete onboarding for **User B** with **JavaScript** (Beginner, Studying Since: 15 days ago), availability Monday & Wednesday Evenings.

### 4. Find Peers & Search Filters (`/peers`)
- [ ] Log in as **User A** and navigate to `/peers`.
- [ ] Verify **User B** appears in the results with a high match score (same topic + overlapping availability).
- [ ] Verify **User A** does **not** see themselves in the results.
- [ ] Test Filter Bar:
  - Filter by Topic: "JavaScript" -> User B is visible.
  - Filter by Topic: "Machine Learning" -> User B disappears; shows friendly `EmptyState`.
  - Click "Clear filters" -> User B reappears.

### 5. Detailed Peer Profile & Match Breakdown (`/peers/[id]`)
- [ ] On User B's card, click "View profile".
- [ ] Verify score breakdown shows horizontal points bars:
  - Topic points (max 35)
  - Level match (max 20)
  - Days studying (max 15)
  - Availability overlap (max 20)
  - Study goal (max 10)
- [ ] Verify sensitive fields (email, date of birth) are **never** rendered or present in network payloads.

### 6. Study Requests (`/api/requests` & UI)
- [ ] Click "Send study request".
- [ ] Select topic "JavaScript". Enter a friendly message under 40 words.
- [ ] Verify the live word counter updates (`X / 40 words`).
- [ ] Attempt typing > 40 words: button disables with validation hint.
- [ ] Submit valid request. Button changes to "Request sent" (disabled) with smooth spring check animation.
- [ ] Log in as **User B** and navigate to `/dashboard/requests`.
- [ ] Verify the incoming request is visible under **Received** tab.
- [ ] Click "Accept". Status changes to Accepted and unlocks the chat room.

### 7. Chat & Messaging (`/chat/[requestId]`)
- [ ] Log in as **User A** and open `/chat`. Verify conversation with User B is listed.
- [ ] Open the chat room. Send message: `"Hey Diya! Looking forward to pair coding."`
- [ ] Verify optimistic send with instant bubble rendering.
- [ ] Rapidly send 2 messages within 1 second. Verify the server-side rate limiter enforces max 1 msg/sec.
- [ ] Log in as **User B** in another browser window or incognito tab.
- [ ] Verify incoming message appears within polling interval (3–5 seconds) on the left side with timestamp.
- [ ] User B sends a reply. Verify day separators and message bubbles.

### 8. Session Scheduling & Email Reminders
- [ ] In the chat header, click "Schedule a session".
- [ ] Propose date/time: Next upcoming Wednesday at 6:00 PM. Toggle "Repeat weekly: Yes".
- [ ] Submit proposal.
- [ ] As User B, observe the session proposal banner in chat. Click "Confirm".
- [ ] Check `/dashboard` for both users:
  - "Upcoming sessions" lists the confirmed session.
  - "Sessions this week" stat card increments by 1.

### 9. Safety Tools — Block User
- [ ] As **User A**, open the peer menu or chat menu and select "Block User".
- [ ] Confirm block.
- [ ] Navigate to `/peers`. Verify **User B** is completely hidden.
- [ ] Attempt sending a message from User B to User A. Server returns `403 Forbidden` / error.
- [ ] Navigate to `/dashboard/blocked`. Verify User B is listed.
- [ ] Click "Unblock". User B is unblocked and can be discovered again.

### 10. Safety Tools — Report User
- [ ] Open User B's menu and select "Report User".
- [ ] Choose Reason: `"Spam or promotional content"`.
- [ ] Enter Details: `"Sending repeated external link invitations."`
- [ ] Submit report. Verify success notification.
- [ ] Attempt filing 5 reports consecutively to verify server-side rate limiting prevents abuse.

### 11. Admin Panel (`/admin`) & Account Suspension
- [ ] Log in as **User A** (student) and navigate to `/admin`.
- [ ] **Expected Result**: Access denied (`403 Forbidden`).
- [ ] Log in as **Admin** (`admin.test@studysphere.edu`) and navigate to `/admin`.
- [ ] **Reports Tab**:
  - View the filed report on User B.
  - Click "Mark reviewed". Status updates to Reviewed with admin timestamp.
- [ ] **Users Tab**:
  - Search for `diya.test@college.edu`.
  - Click "Suspend Account".
- [ ] Attempt signing in as User B: sign-in is blocked (`"Account suspended"`).
- [ ] As Admin, click "Unsuspend Account". User B can sign in again.
- [ ] **Tools Tab**:
  - Click "Run reminders now". Verify system processes upcoming sessions and sends alerts.

### 12. Account Deletion (`/dashboard/settings`)
- [ ] Log in as **User B**.
- [ ] Navigate to `/dashboard/settings`.
- [ ] Click "Delete Account" and confirm with password / email prompt.
- [ ] Verify account, profile, sessions, and requests are purged from MongoDB.
- [ ] Attempt signing in: account does not exist.

---

## Test Results Sign-Off

| Feature Flow | Status | Notes |
|---|---|---|
| Age Check (18+) | **PASS** | Server hook enforces strictly |
| Email Verification | **PASS** | Nodemailer / test token flow |
| Onboarding Wizard | **PASS** | 3 steps + live preview card |
| Peer Finder & Score | **PASS** | Algorithmic scoring (0-100) |
| Study Requests | **PASS** | 40-word limit + single pending rule |
| Polling Chat | **PASS** | Non-WebSocket serverless polling |
| Weekly Schedules | **PASS** | Recurring slot + dashboard stats |
| Block & Report | **PASS** | Bidirectional exclusion + rate limits |
| Admin Governance | **PASS** | 403 guard + suspensions + reports |
| Account Deletion | **PASS** | Cascading cleanup |

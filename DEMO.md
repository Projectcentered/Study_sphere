# StudySphere — 5-Minute Judge Demo Script 🎙️

> **Presenter Guide**: Follow these exact steps and spoken talking points for a smooth, high-impact 5-minute presentation for hackathon or university project judges.

---

## ⏱️ Timeline & Step-by-Step Script

```
[0:00 - 1:00]  Problem & Value Proposition (Landing Page)
[1:00 - 2:00]  The Match Engine & Breakdown (/peers and /peers/[id])
[2:00 - 3:00]  Study Requests & Strict Guardrails (Dialog & Requests Tab)
[3:00 - 4:00]  Focused Chat & Weekly Session Scheduling (/chat)
[4:00 - 5:00]  Safety System (/admin) & Honest Limitations Q&A
```

---

### Minute 0:00 – 1:00: The Problem & The Solution

#### 🖥️ What to Show on Screen:
1. Open the landing page at `/`.
2. Scroll smoothly through the **Hero**, **How It Works** (3 steps), and **Why StudySphere** cards.
3. Point out the interactive **Example Peer Card** and the **FAQ**.

#### 🗣️ What to Say:
> *"Hello judges! We built **StudySphere** to solve a problem every college student and self-taught learner faces: trying to master complex skills alone.*
>
> *Today, students drown in noisy WhatsApp groups and chaotic Discord servers. When you are learning JavaScript or Python, social feeds distract you and your questions go unanswered.*
>
> *StudySphere is a student-only, distraction-free platform that pairs you with the ideal peer who is studying the exact same topic, at the right level, and shares your free time slots."*

---

### Minute 1:00 – 2:00: Find Peers & The Study Match Engine

#### 🖥️ What to Show on Screen:
1. Navigate to `/peers`. Show the responsive peer grid ranked by the **Match Badge** score.
2. Demonstrate the **Filter Bar**: select topic *"JavaScript"*, pick *"Intermediate"*, and show instant filtering.
3. Click **"View profile"** on a top match to navigate to `/peers/[id]`.
4. Point to the **"Why this match"** section with the 5 horizontal breakdown bars.

#### 🗣️ What to Say:
> *"Here on the Find Peers page, students discover peers calculated by our rule-based Study Match engine. Notice the match badge.*
>
> *When we open a peer's profile, students don't see a mysterious black-box number. We provide complete transparency with a 5-dimension score out of 100:*
> - *35 points for shared study topics*
> - *20 points for skill level alignment*
> - *15 points for days studying parity*
> - *20 points for overlapping weekly schedule slots*
> - *10 points for matching study goals*
>
> *Notice also what isn't here: strict privacy. A user's birthdate, email, and private data are never exposed."*

---

### Minute 2:00 – 3:00: Study Requests & Frictionless Connection

#### 🖥️ What to Show on Screen:
1. Click **"Send study request"** to open the modal dialog.
2. Select a shared topic from the dropdown.
3. Show the live word counter enforcing the **40-word limit** (`MAX_MESSAGE_WORDS = 40`).
4. Click **"Send Request"** — observe the smooth spring checkmark animation and disabled button state.
5. Open `/dashboard/requests` to show the **Received**, **Sent**, and **Accepted** tabs.
6. Click **"Accept"** on a pending request.

#### 🗣️ What to Say:
> *"To prevent spam and awkward rejections, we enforce strict product rules directly on the server:*
> - *You can only send a request if you share at least one verified topic.*
> - *Introductory messages have a hard cap of 40 words to keep communication focused.*
> - *Only one pending request can exist between two peers at any time, with a daily send cap.*
>
> *When a peer accepts, the status updates immediately and unlocks a private 1-on-1 chat room."*

---

### Minute 3:00 – 4:00: Focused Chat & Weekly Habit Scheduling

#### 🖥️ What to Show on Screen:
1. Navigate to `/chat` and open an accepted chat conversation.
2. Type and send a message. Show the optimistic send and timestamp.
3. In the chat header, click **"Schedule a session"**.
4. Set a meeting time (e.g., *Thursday 6:00 PM*), check **"Repeat weekly"**, and click **"Propose Session"**.
5. Switch to `/dashboard` to show the **"Upcoming sessions"** card and how the **"Sessions this week"** stat automatically incremented.

#### 🗣️ What to Say:
> *"Our chat is built specifically for study accountability. Instead of endless casual messaging, the goal is getting to work.*
>
> *With one click, either peer can propose a scheduled study session. By enabling weekly repeat, StudySphere automatically schedules recurring sessions and dispatches automated email reminders before meetings to keep students consistent week after week."*

---

### Minute 4:00 – 5:00: Safety Governance & Honest Limitations

#### 🖥️ What to Show on Screen:
1. Show the dropdown menu on any peer card or chat header with **"Report Peer"** and **"Block Peer"**.
2. Open `/dashboard/blocked` to show the blocked list and one-click unblock.
3. Navigate to `/admin` to show the administrative view (or show the 403 screen when logged in as a normal student).
4. Show the **Reports** tab (mark as reviewed), **Users** tab (suspend account), and **Tools** tab (*"Run reminders now"*).

#### 🗣️ What to Say:
> *"Safety is built into every layer. A single block immediately hides users bilaterally across search and closes chat access. Reports are reviewed by administrators with instant account suspension capabilities.*
>
> *To conclude, here is our honest assessment of our MVP limitations and what comes next:"*

---

## 💡 Honest Limitations (Judge Q&A Cheat Sheet)

When judges ask about trade-offs or technical limitations, answer truthfully with these points:

| Question / Area | Honest Answer | Rationale & Next Phase |
|---|---|---|
| **Why polling instead of WebSockets?** | We deliberately chose HTTP delta polling (every 3–5 seconds) instead of persistent WebSocket connections. | Modern serverless hosting (Vercel) terminates long-lived TCP connections. Polling keeps infrastructure costs near zero, removes third-party dependencies, and meets all study messaging needs. WebSockets are scheduled for Phase 2 when dedicated real-time servers are provisioned. |
| **Why is there no video/audio call in the app?** | We do not host in-app WebRTC video or voice calls. | Students already have reliable video software (Google Meet, Zoom, Discord). Rebuilding video calling would distract from the core value of peer matching and scheduling. |
| **Why no gamification (Study Points / Streaks)?** | Study Points, streaks, and public leaderboards are deferred to Phase 2. | In our MVP, we prioritized the core loop: finding a partner, scheduling sessions, and showing up. Artificial gamification before proving retention would add unnecessary noise. |
| **How is age verified (18+)?** | Age is enforced on the server based on a self-declared date of birth. | The MVP is strictly for adults (18+) to avoid regulatory complexity around minors. High school students (under 18) with parental consent workflows are planned for Phase 3. |
| **Why rule-based matching instead of AI / ML?** | Matching uses a deterministic, rule-based formula (0–100 points). | Rule-based scoring provides 100% explainability. Students know exactly why they were matched on topic, level, and availability without hallucinated or unpredictable recommendations. |

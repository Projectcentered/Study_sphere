import { MongoClient, ObjectId } from "mongodb";

try {
  process.loadEnvFile(".env");
} catch {}

// Safety check: Refuse to seed in production without explicit SEED_ALLOW=true
if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW !== "true") {
  console.error("ERROR: Refusing to seed demo data in production environment unless SEED_ALLOW=true is set.");
  process.exit(1);
}

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studysphere";

async function main() {
  console.log("Connecting to MongoDB for demo data seeding...");
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB_NAME || undefined);

  console.log("Cleaning up any existing demo records (isDemo: true)...");
  await Promise.all([
    db.collection("user").deleteMany({ isDemo: true }),
    db.collection("users").deleteMany({ isDemo: true }),
    db.collection("profiles").deleteMany({ isDemo: true }),
    db.collection("requests").deleteMany({ isDemo: true }),
    db.collection("messages").deleteMany({ isDemo: true }),
    db.collection("schedules").deleteMany({ isDemo: true }),
  ]);

  const now = new Date();
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);

  // 9 realistic but clearly indicated demo users
  const demoUsersData = [
    {
      name: "Alex Rivera (Demo)",
      email: "demo.alex.rivera@studysphere.test",
      institution: "Metropolitan University (Demo)",
      topics: [
        { topic: "JavaScript", level: "intermediate", studyingSince: twoMonthsAgo },
        { topic: "Web Development", level: "intermediate", studyingSince: threeMonthsAgo },
      ],
      availability: [
        { day: "mon", slot: "evening" },
        { day: "wed", slot: "evening" },
        { day: "sat", slot: "afternoon" },
      ],
      goal: "skill",
      bio: "Learning modern frontend frameworks and TypeScript. Looking for a partner to build full-stack projects 2x a week.",
    },
    {
      name: "Priya Patel (Demo)",
      email: "demo.priya.patel@studysphere.test",
      institution: "Tech Institute of Engineering (Demo)",
      topics: [
        { topic: "Python", level: "advanced", studyingSince: sixMonthsAgo },
        { topic: "Machine Learning", level: "intermediate", studyingSince: twoMonthsAgo },
      ],
      availability: [
        { day: "tue", slot: "evening" },
        { day: "thu", slot: "evening" },
        { day: "sun", slot: "morning" },
      ],
      goal: "skill",
      bio: "Working on data analysis and deep learning models. Happy to pair program on model evaluation and Python scripts.",
    },
    {
      name: "Marcus Chen (Demo)",
      email: "demo.marcus.chen@studysphere.test",
      institution: "State University (Demo)",
      topics: [
        { topic: "DSA", level: "intermediate", studyingSince: threeMonthsAgo },
        { topic: "C/C++", level: "beginner", studyingSince: oneMonthAgo },
      ],
      availability: [
        { day: "mon", slot: "night" },
        { day: "wed", slot: "night" },
        { day: "fri", slot: "evening" },
      ],
      goal: "exam",
      bio: "Grinding LeetCode Mediums on graphs and dynamic programming. Looking for a mock interview partner.",
    },
    {
      name: "Aisha Al-Mansoor (Demo)",
      email: "demo.aisha.mansoor@studysphere.test",
      institution: "Global College of Computing (Demo)",
      topics: [
        { topic: "Java", level: "intermediate", studyingSince: threeMonthsAgo },
        { topic: "SQL and Databases", level: "intermediate", studyingSince: twoMonthsAgo },
      ],
      availability: [
        { day: "sat", slot: "morning" },
        { day: "sun", slot: "afternoon" },
        { day: "mon", slot: "morning" },
      ],
      goal: "college_subject",
      bio: "Preparing database design assignments and Spring Boot backend services. Let's tackle queries and relational schemas together.",
    },
    {
      name: "Jordan Taylor (Demo)",
      email: "demo.jordan.taylor@studysphere.test",
      institution: "City Polytechnic (Demo)",
      topics: [
        { topic: "Web Development", level: "beginner", studyingSince: oneMonthAgo },
        { topic: "JavaScript", level: "beginner", studyingSince: oneMonthAgo },
      ],
      availability: [
        { day: "mon", slot: "evening" },
        { day: "wed", slot: "evening" },
        { day: "thu", slot: "evening" },
      ],
      goal: "skill",
      bio: "Just finished HTML and CSS fundamentals, now diving into DOM manipulation and vanilla JS. Excited to learn with peers!",
    },
    {
      name: "Elena Rostova (Demo)",
      email: "demo.elena.rostova@studysphere.test",
      institution: "Institute of Applied Sciences (Demo)",
      topics: [
        { topic: "Python", level: "intermediate", studyingSince: twoMonthsAgo },
        { topic: "DSA", level: "beginner", studyingSince: oneMonthAgo },
      ],
      availability: [
        { day: "tue", slot: "afternoon" },
        { day: "thu", slot: "afternoon" },
        { day: "sat", slot: "morning" },
      ],
      goal: "exam",
      bio: "Preparing for college midterm exams in algorithms and Python programming. Looking for quiet, focused study blocks.",
    },
    {
      name: "Liam O'Connor (Demo)",
      email: "demo.liam.oconnor@studysphere.test",
      institution: "Open Learning Academy (Demo)",
      topics: [
        { topic: "JavaScript", level: "intermediate", studyingSince: threeMonthsAgo },
        { topic: "SQL and Databases", level: "beginner", studyingSince: oneMonthAgo },
      ],
      availability: [
        { day: "fri", slot: "evening" },
        { day: "sat", slot: "evening" },
        { day: "sun", slot: "evening" },
      ],
      goal: "other",
      bio: "Self-studying web development after hours. Seeking a reliable weekend study companion to stay accountable.",
    },
    {
      name: "Sophia Garcia (Demo)",
      email: "demo.sophia.garcia@studysphere.test",
      institution: "National College of Technology (Demo)",
      topics: [
        { topic: "Machine Learning", level: "intermediate", studyingSince: threeMonthsAgo },
        { topic: "Python", level: "advanced", studyingSince: sixMonthsAgo },
      ],
      availability: [
        { day: "tue", slot: "evening" },
        { day: "thu", slot: "evening" },
        { day: "sun", slot: "morning" },
      ],
      goal: "skill",
      bio: "Passionate about computer vision and NLP models. Building portfolio projects and open to pair coding.",
    },
    {
      name: "Devansh Verma (Demo)",
      email: "demo.devansh.verma@studysphere.test",
      institution: "Regional Engineering College (Demo)",
      topics: [
        { topic: "DSA", level: "advanced", studyingSince: sixMonthsAgo },
        { topic: "Java", level: "advanced", studyingSince: sixMonthsAgo },
      ],
      availability: [
        { day: "mon", slot: "night" },
        { day: "wed", slot: "night" },
        { day: "sat", slot: "night" },
      ],
      goal: "exam",
      bio: "Practicing competitive programming and system design concepts. Open to discussing solutions and time complexity.",
    },
  ];

  const createdUsers = [];
  const createdProfiles = [];

  for (const item of demoUsersData) {
    const userId = new ObjectId();
    const idStr = userId.toString();

    const userDoc = {
      _id: userId,
      id: idStr,
      name: item.name,
      email: item.email,
      emailVerified: true,
      role: "student",
      dateOfBirth: new Date("2002-08-15"),
      status: "active",
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    };

    const profileDoc = {
      _id: new ObjectId(),
      userId: idStr,
      institution: item.institution,
      topics: item.topics,
      availability: item.availability,
      goal: item.goal,
      bio: item.bio,
      profileComplete: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    };

    createdUsers.push(userDoc);
    createdProfiles.push(profileDoc);
  }

  // Insert users into both collections to ensure compatibility with Better Auth
  await db.collection("user").insertMany(createdUsers);
  await db.collection("users").insertMany(createdUsers);
  await db.collection("profiles").insertMany(createdProfiles);
  console.log(`✓ Inserted ${createdUsers.length} demo users and profiles.`);

  // Create demo study requests
  const userAlex = createdUsers[0];
  const userPriya = createdUsers[1];
  const userMarcus = createdUsers[2];
  const userJordan = createdUsers[4];
  const userElena = createdUsers[5];
  const userSophia = createdUsers[7];

  // Request 1: Alex -> Jordan (Accepted)
  const req1Id = new ObjectId();
  const req1 = {
    _id: req1Id,
    fromUserId: userAlex.id,
    toUserId: userJordan.id,
    topic: "JavaScript",
    message: "Hey Jordan! Saw you are studying JavaScript as well. Would love to pair up on modern DOM projects.",
    status: "accepted",
    matchScore: 85,
    isDemo: true,
    createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    respondedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
  };

  // Request 2: Priya -> Sophia (Accepted)
  const req2Id = new ObjectId();
  const req2 = {
    _id: req2Id,
    fromUserId: userPriya.id,
    toUserId: userSophia.id,
    topic: "Python",
    message: "Hi Sophia, love your focus on ML! Let's schedule a study slot to review data pipelines together.",
    status: "accepted",
    matchScore: 92,
    isDemo: true,
    createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
    respondedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
  };

  // Request 3: Marcus -> Elena (Pending)
  const req3Id = new ObjectId();
  const req3 = {
    _id: req3Id,
    fromUserId: userMarcus.id,
    toUserId: userElena.id,
    topic: "DSA",
    message: "Hey Elena, would love to compare notes on dynamic programming before the exam.",
    status: "pending",
    matchScore: 78,
    isDemo: true,
    createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
  };

  await db.collection("requests").insertMany([req1, req2, req3]);
  console.log("✓ Inserted 3 demo study requests (2 accepted, 1 pending).");

  // Create demo messages for Request 1 (Alex & Jordan)
  const messagesReq1 = [
    {
      _id: new ObjectId(),
      requestId: req1Id.toString(),
      senderId: userAlex.id,
      text: "Hey Jordan! Glad to connect on JavaScript. What are you currently working on?",
      isDemo: true,
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    },
    {
      _id: new ObjectId(),
      requestId: req1Id.toString(),
      senderId: userJordan.id,
      text: "Hey Alex! Working through async/await and Fetch API. How about a session this week?",
      isDemo: true,
      createdAt: new Date(now.getTime() - 20 * 60 * 60 * 1000),
    },
    {
      _id: new ObjectId(),
      requestId: req1Id.toString(),
      senderId: userAlex.id,
      text: "Sounds great! I've proposed a Thursday evening session on the schedule tab.",
      isDemo: true,
      createdAt: new Date(now.getTime() - 18 * 60 * 60 * 1000),
    },
  ];

  // Create demo messages for Request 2 (Priya & Sophia)
  const messagesReq2 = [
    {
      _id: new ObjectId(),
      requestId: req2Id.toString(),
      senderId: userPriya.id,
      text: "Hi Sophia, thanks for accepting! Excited to compare Python ML workflows.",
      isDemo: true,
      createdAt: new Date(now.getTime() - 36 * 60 * 60 * 1000),
    },
    {
      _id: new ObjectId(),
      requestId: req2Id.toString(),
      senderId: userSophia.id,
      text: "Hi Priya! Same here, looking forward to working through scikit-learn models.",
      isDemo: true,
      createdAt: new Date(now.getTime() - 30 * 60 * 60 * 1000),
    },
  ];

  await db.collection("messages").insertMany([...messagesReq1, ...messagesReq2]);
  console.log("✓ Inserted demo messages for accepted chat rooms.");

  // Create demo scheduled sessions
  const nextThursday = new Date(now);
  nextThursday.setDate(now.getDate() + ((4 + 7 - now.getDay()) % 7 || 7));
  nextThursday.setHours(18, 0, 0, 0);

  const nextSaturday = new Date(now);
  nextSaturday.setDate(now.getDate() + ((6 + 7 - now.getDay()) % 7 || 7));
  nextSaturday.setHours(14, 0, 0, 0);

  const schedules = [
    {
      _id: new ObjectId(),
      requestId: req1Id.toString(),
      proposedBy: userAlex.id,
      startsAt: nextThursday,
      repeatWeekly: true,
      nextStartsAt: nextThursday,
      status: "confirmed",
      isDemo: true,
      createdAt: new Date(now.getTime() - 18 * 60 * 60 * 1000),
    },
    {
      _id: new ObjectId(),
      requestId: req2Id.toString(),
      proposedBy: userPriya.id,
      startsAt: nextSaturday,
      repeatWeekly: false,
      nextStartsAt: nextSaturday,
      status: "confirmed",
      isDemo: true,
      createdAt: new Date(now.getTime() - 25 * 60 * 60 * 1000),
    },
  ];

  await db.collection("schedules").insertMany(schedules);
  console.log("✓ Inserted 2 demo study schedules (1 repeating weekly, 1 one-off).");

  await client.close();
  console.log("\nDemo seeding completed successfully! All demo records marked with isDemo: true.");
}

main().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});

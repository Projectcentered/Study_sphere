import { MongoClient } from "mongodb";

try {
  process.loadEnvFile(".env");
} catch {}

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studysphere";

async function main() {
  console.log("Connecting to MongoDB to clear demo data...");
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();

  console.log("Removing only demo records where isDemo: true...");
  const [usersRes, userRes, profilesRes, reqsRes, msgsRes, schedsRes] = await Promise.all([
    db.collection("users").deleteMany({ isDemo: true }),
    db.collection("user").deleteMany({ isDemo: true }),
    db.collection("profiles").deleteMany({ isDemo: true }),
    db.collection("requests").deleteMany({ isDemo: true }),
    db.collection("messages").deleteMany({ isDemo: true }),
    db.collection("schedules").deleteMany({ isDemo: true }),
  ]);

  console.log(`✓ Deleted demo users: ${usersRes.deletedCount + userRes.deletedCount}`);
  console.log(`✓ Deleted demo profiles: ${profilesRes.deletedCount}`);
  console.log(`✓ Deleted demo requests: ${reqsRes.deletedCount}`);
  console.log(`✓ Deleted demo messages: ${msgsRes.deletedCount}`);
  console.log(`✓ Deleted demo schedules: ${schedsRes.deletedCount}`);

  await client.close();
  console.log("\nDemo data cleanup completed! Real users, profiles, and data remain completely untouched.");
}

main().catch((err) => {
  console.error("Clearing demo data failed:", err);
  process.exit(1);
});

import { MongoClient, Db } from "mongodb";

declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _indexesPromise: Promise<void> | undefined;
}

export function getMongoClient(uriOverride?: string): MongoClient {
  const uri = uriOverride || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing environment variable: MONGODB_URI is not defined. Please configure MONGODB_URI in your environment."
    );
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClient) {
      global._mongoClient = new MongoClient(uri);
    }
    return global._mongoClient;
  }
  return new MongoClient(uri);
}

export function getMongoClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing environment variable: MONGODB_URI is not defined. Please configure MONGODB_URI in your environment."
    );
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = getMongoClient(uri);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  } else {
    const client = new MongoClient(uri);
    return client.connect();
  }
}

/**
 * Ensures all required MongoDB indexes are created safely at startup.
 * Required by PRD Section 7:
 * - profiles.userId unique
 * - requests on (fromUserId, toUserId, status)
 * - messages on (requestId, createdAt)
 * - blocks unique on (blockerId, blockedId)
 * - schedules on (requestId) and (nextStartsAt)
 * - reports on (status, createdAt)
 */
export async function ensureIndexes(dbInstance?: Db): Promise<void> {
  if (global._indexesPromise) {
    return global._indexesPromise;
  }

  global._indexesPromise = (async () => {
    try {
      const targetDb = dbInstance || (await getDbInternal());
      await Promise.all([
        targetDb.collection("profiles").createIndex({ userId: 1 }, { unique: true }),
        targetDb.collection("requests").createIndex({ fromUserId: 1, toUserId: 1, status: 1 }),
        targetDb.collection("messages").createIndex({ requestId: 1, createdAt: 1 }),
        targetDb.collection("blocks").createIndex({ blockerId: 1, blockedId: 1 }, { unique: true }),
        targetDb.collection("schedules").createIndex({ requestId: 1 }),
        targetDb.collection("schedules").createIndex({ nextStartsAt: 1 }),
        targetDb.collection("reports").createIndex({ status: 1, createdAt: 1 }),
        targetDb.collection("rate_limits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        targetDb.collection("rate_limits").createIndex({ key: 1 }, { unique: true }),
      ]);
    } catch (err) {
      // Allow index creation error logging without crashing process if already existing or in memory test
      console.error("Warning: ensureIndexes encountered error:", err);
    }
  })();

  return global._indexesPromise;
}

async function getDbInternal(): Promise<Db> {
  const dbName = process.env.MONGODB_DB_NAME;
  if (!dbName) {
    throw new Error(
      "Missing environment variable: MONGODB_DB_NAME is not defined. Please configure MONGODB_DB_NAME in your environment."
    );
  }

  const client = await getMongoClientPromise();
  return client.db(dbName);
}

export async function getDb(): Promise<Db> {
  const db = await getDbInternal();
  // Safely trigger ensureIndexes in the background once at start-up
  ensureIndexes(db).catch(() => {});
  return db;
}

export function getDbSync(): Db {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studysphere";
  const dbName = process.env.MONGODB_DB_NAME || "studysphere";
  const client = getMongoClient(uri);
  return client.db(dbName);
}

export default getMongoClientPromise;

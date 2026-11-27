import { MongoClient, Db } from "mongodb";

declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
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

export async function getDb(): Promise<Db> {
  const dbName = process.env.MONGODB_DB_NAME;
  if (!dbName) {
    throw new Error(
      "Missing environment variable: MONGODB_DB_NAME is not defined. Please configure MONGODB_DB_NAME in your environment."
    );
  }

  const client = await getMongoClientPromise();
  return client.db(dbName);
}

export function getDbSync(): Db {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studysphere";
  const dbName = process.env.MONGODB_DB_NAME || "studysphere";
  const client = getMongoClient(uri);
  return client.db(dbName);
}

export default getMongoClientPromise;

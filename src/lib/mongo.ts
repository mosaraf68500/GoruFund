import { MongoClient } from "mongodb";
import { agentDebugLog } from "@/lib/agent-debug-log";
import { readFileSync } from "fs";
import path from "path";

function getMongoUri() {
  const envUri = process.env.MONGODB_URI;
  // If runtime env is localhost but .env.local has Atlas, prefer .env.local value.
  if (envUri && !/127\.0\.0\.1|localhost/.test(envUri)) {
    return envUri;
  }
  try {
    const envLocal = readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
    const line = envLocal
      .split("\n")
      .find((l) => l.trim().startsWith("MONGODB_URI="));
    if (line) {
      const fromFile = line.slice("MONGODB_URI=".length).trim();
      if (fromFile) return fromFile;
    }
  } catch {
    // ignore read errors, use fallback below
  }
  return envUri || "mongodb://127.0.0.1:27017/gorufund";
}

const uri = getMongoUri();

const dbName = process.env.MONGODB_DB_NAME || "gorufund";

export const mongoClient = new MongoClient(uri, {
  serverSelectionTimeoutMS: 12_000,
});
export const db = mongoClient.db(dbName);

// #region agent log
function maskMongoUri(u: string) {
  return u.replace(/\/\/([^:@/]+):([^@/]+)@/g, "//$1:***@");
}
void agentDebugLog({
  sessionId: "7e2341",
  hypothesisId: "H1-H2",
  location: "mongo.ts:module",
  message: "mongo module loaded (resolved uri shape)",
  data: {
    maskedUri: maskMongoUri(uri),
    dbName,
    mongodbUriFromEnv: Boolean(process.env.MONGODB_URI),
    usesAtlasHost: uri.includes("mongodb.net"),
    usesLocalhost: uri.includes("127.0.0.1") || uri.includes("localhost"),
  },
});
// #endregion

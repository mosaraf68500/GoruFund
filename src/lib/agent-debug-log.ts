import { appendFile, mkdir } from "fs/promises";
import path from "path";

const LOG_REL = ".cursor/debug-7e2341.log";
const INGEST =
  "http://127.0.0.1:7499/ingest/57cc522a-aca3-4d1a-b84c-28ad95c3f393";

/** NDJSON to workspace log + best-effort HTTP ingest (no secrets). */
export async function agentDebugLog(
  payload: Record<string, unknown> & {
    sessionId?: string;
    hypothesisId: string;
    location: string;
    message: string;
    data?: Record<string, unknown>;
  }
) {
  const line =
    JSON.stringify({
      ...payload,
      sessionId: payload.sessionId ?? "7e2341",
      timestamp: Date.now(),
    }) + "\n";
  try {
    const dir = path.join(process.cwd(), ".cursor");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(process.cwd(), LOG_REL), line, "utf8");
  } catch {
    // ignore
  }
  void fetch(INGEST, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "7e2341",
    },
    body: JSON.stringify({
      ...payload,
      sessionId: payload.sessionId ?? "7e2341",
      timestamp: Date.now(),
    }),
  }).catch(() => {});
}

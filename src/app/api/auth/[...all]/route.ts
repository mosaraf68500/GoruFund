import { auth } from "@/lib/auth";
import { agentDebugLog } from "@/lib/agent-debug-log";
import { toNextJsHandler } from "better-auth/next-js";

const { GET: innerGET, POST: innerPOST } = toNextJsHandler(auth);

// #region agent log
function debugLog(
  hypothesisId: string,
  location: string,
  message: string,
  data: Record<string, unknown>
) {
  void agentDebugLog({
    sessionId: "7e2341",
    hypothesisId,
    location,
    message,
    data,
  });
}
// #endregion

export async function GET(request: Request) {
  // #region agent log
  debugLog("H3", "api/auth/[...all]/route.ts:GET", "auth GET start", {
    path: new URL(request.url).pathname,
  });
  // #endregion
  try {
    return await innerGET(request);
  } catch (e) {
    // #region agent log
    debugLog("H1-H3", "api/auth/[...all]/route.ts:GET:catch", "auth GET threw", {
      name: e instanceof Error ? e.name : "unknown",
      msg: e instanceof Error ? e.message.slice(0, 200) : String(e),
    });
    // #endregion
    throw e;
  }
}

export async function POST(request: Request) {
  // #region agent log
  debugLog("H3", "api/auth/[...all]/route.ts:POST", "auth POST start", {
    path: new URL(request.url).pathname,
  });
  // #endregion
  try {
    const res = await innerPOST(request);
    // #region agent log
    if (res.status >= 500) {
      const snippet = await res
        .clone()
        .text()
        .then((t) => t.slice(0, 240))
        .catch(() => "");
      debugLog("H1-H3", "api/auth/[...all]/route.ts:POST:response", "auth POST 5xx", {
        status: res.status,
        bodySnippet: snippet,
      });
    }
    // #endregion
    return res;
  } catch (e) {
    // #region agent log
    debugLog("H1-H3", "api/auth/[...all]/route.ts:POST:catch", "auth POST threw", {
      name: e instanceof Error ? e.name : "unknown",
      msg: e instanceof Error ? e.message.slice(0, 200) : String(e),
    });
    // #endregion
    throw e;
  }
}

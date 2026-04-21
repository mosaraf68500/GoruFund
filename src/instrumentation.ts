export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const uri = process.env.MONGODB_URI || "";
  const { agentDebugLog } = await import("@/lib/agent-debug-log");
  await agentDebugLog({
    sessionId: "7e2341",
    hypothesisId: "H2",
    location: "instrumentation.ts:register",
    message: "next process startup (mongo env hint)",
    data: {
      mongodbUriFromEnv: Boolean(process.env.MONGODB_URI),
      usesLocalhostFallback:
        !process.env.MONGODB_URI || uri.includes("127.0.0.1"),
      usesAtlasHost: uri.includes("mongodb.net"),
    },
  });
}

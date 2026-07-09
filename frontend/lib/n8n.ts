const N8N_URL = process.env.N8N_WEBHOOK_URL || "http://localhost:5678";

export async function callWorkflow(path: string, body: unknown, method: "GET" | "POST" | "PATCH" | "DELETE" = "POST") {
  const res = await fetch(`${N8N_URL}/webhook/${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "GET" ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  const text = await res.text();

  if (!res.ok) {
    // n8n returns a JSON error body on most failures — surface it if we can
    let detail = text;
    try {
      const parsed = JSON.parse(text);
      detail = parsed.message || parsed.error || text;
    } catch {
      // not JSON, use raw text
    }
    throw new Error(
      `n8n workflow "${path}" failed (${res.status}): ${detail || "no error body returned"}`
    );
  }

  if (!text.trim()) {
    throw new Error(
      `n8n workflow "${path}" returned an empty response. This usually means the workflow errored ` +
      `before reaching its "Respond to Webhook" node — check n8n → Executions for this workflow to see ` +
      `which node failed.`
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`n8n workflow "${path}" returned non-JSON output: ${text.slice(0, 200)}`);
  }
}

const store = new Map(); // in-memory (server side); browser localStorage is source of truth

export async function GET(req) {
  const url = new URL(req.url);
  const chatId = url.searchParams.get("chatId");
  return { messages: chatId ? store.get(chatId) || [] : [] };
}

export async function POST(req) {
  const body = await req.json();
  const { chatId, message } = body;
  if (!chatId || !message) {
    return new Response(
      JSON.stringify({ error: "chatId and message required" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
  const list = store.get(chatId) || [];
  list.push(message);
  store.set(chatId, list);
  return { ok: true, message };
}

// POST /api/auth/login  { username }
export async function POST(req) {
  const { username } = await req.json();
  if (!username || !username.trim()) {
    return new Response(JSON.stringify({ error: "Username required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  return {
    id: crypto.randomUUID(),
    username: username.trim(),
    avatar: username.trim().slice(0, 2).toUpperCase(),
    bio: "",
  };
}

import type { APIRoute } from "astro";

export const GET: APIRoute = async () =>
  new Response(null, {
    status: 303,
    headers: {
      Location: "/",
      "Set-Cookie": "chat_nickname=; Path=/; Max-Age=0; SameSite=Lax"
    }
  });

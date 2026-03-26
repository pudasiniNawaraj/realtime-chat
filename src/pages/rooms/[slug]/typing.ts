import type { APIRoute } from "astro";

import { getRoomBySlug } from "@/lib/db";
import { publishTyping, setTyping } from "@/lib/chat-state";
import { ensureSessionId, parseCookie, sessionCookie } from "@/lib/session";

export const POST: APIRoute = async ({ params, request }) => {
  const room = params.slug ? await getRoomBySlug(params.slug) : null;
  if (!room) {
    return new Response("Room not found", { status: 404 });
  }

  const nickname = parseCookie(request.headers.get("cookie"), "chat_nickname");
  const { sessionId, isNew } = ensureSessionId(request.headers.get("cookie"));

  if (!nickname) {
    return new Response(null, { status: 204 });
  }

  setTyping(room.slug, sessionId, nickname);
  publishTyping(room.slug);
  setTimeout(() => {
    publishTyping(room.slug);
  }, 2600);

  return new Response(null, {
    status: 204,
    headers: isNew ? { "Set-Cookie": sessionCookie(sessionId) } : undefined
  });
};

import type { APIRoute } from "astro";

import { createMessage, getOlderMessages, getRoomBySlug } from "@/lib/db";
import { publishMessage, publishRooms } from "@/lib/chat-state";
import { renderMessage, renderMessages } from "@/lib/chat-ui";
import { ensureSessionId, parseCookie, sessionCookie } from "@/lib/session";

export const GET: APIRoute = async ({ params, request }) => {
  const room = params.slug ? await getRoomBySlug(params.slug) : null;
  if (!room) {
    return new Response("Room not found", { status: 404 });
  }

  const before = Number(new URL(request.url).searchParams.get("before") ?? "");
  if (!Number.isFinite(before) || before <= 0) {
    return new Response("", { status: 200 });
  }

  const { sessionId } = ensureSessionId(request.headers.get("cookie"));
  const older = await getOlderMessages(room.id, before);
  return new Response(renderMessages(older, sessionId), {
    headers: { "Content-Type": "text/html; charset=utf-8" }
  });
};

export const POST: APIRoute = async ({ params, request }) => {
  const room = params.slug ? await getRoomBySlug(params.slug) : null;
  if (!room) {
    return new Response("Room not found", { status: 404 });
  }

  const formData = await request.formData();
  const body = String(formData.get("body") ?? "").trim().slice(0, 1200);
  const nickname = parseCookie(request.headers.get("cookie"), "chat_nickname");
  const { sessionId, isNew } = ensureSessionId(request.headers.get("cookie"));

  if (!body || !nickname) {
    return new Response(null, { status: 204 });
  }

  const message = await createMessage({
    roomId: room.id,
    userSessionId: sessionId,
    nickname,
    body,
    kind: "user"
  });

  publishMessage(room.slug, renderMessage(message, sessionId));
  publishRooms();

  return new Response(null, {
    status: 204,
    headers: isNew ? { "Set-Cookie": sessionCookie(sessionId) } : undefined
  });
};

import type { APIRoute } from "astro";

import { createMessage, getRoomBySlug } from "@/lib/db";
import {
  clearTyping,
  getPresence,
  getTyping,
  joinRoom,
  leaveRoom,
  publishMessage,
  publishPresence,
  publishRooms,
  publishTyping,
  subscribeToRoom
} from "@/lib/chat-state";
import { renderMessage, renderPresence, renderTyping } from "@/lib/chat-ui";
import { ensureSessionId, parseCookie, sessionCookie } from "@/lib/session";

function formatSse(event: string, html: string) {
  const sanitized = html.replaceAll("\n", "");
  return `event: ${event}\ndata: ${sanitized}\n\n`;
}

export const GET: APIRoute = async ({ params, request }) => {
  const room = params.slug ? await getRoomBySlug(params.slug) : null;
  if (!room) {
    return new Response("Room not found", { status: 404 });
  }

  const nickname = parseCookie(request.headers.get("cookie"), "chat_nickname");
  if (!nickname) {
    return new Response("Missing nickname", { status: 401 });
  }

  const { sessionId, isNew } = ensureSessionId(request.headers.get("cookie"));
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const unsubscribe = subscribeToRoom(room.slug, (event) => {
        if (event.type === "message") {
          controller.enqueue(encoder.encode(formatSse("message", event.html)));
          return;
        }

        if (event.type === "presence") {
          controller.enqueue(encoder.encode(formatSse("presence", renderPresence(getPresence(room.slug)))));
          return;
        }

        controller.enqueue(
          encoder.encode(formatSse("typing", renderTyping(getTyping(room.slug, sessionId))))
        );
      });

  joinRoom(room.slug, sessionId, nickname);

      const joinMessage = await createMessage({
        roomId: room.id,
        userSessionId: sessionId,
        nickname,
        body: `${nickname} joined ${room.name}.`,
        kind: "system"
      });

      publishMessage(room.slug, renderMessage(joinMessage, sessionId));
      publishPresence(room.slug);
      publishTyping(room.slug);
      publishRooms();

      controller.enqueue(encoder.encode(": connected\n\n"));

      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": ping\n\n"));
      }, 15000);

      request.signal.addEventListener("abort", async () => {
        clearInterval(heartbeat);
        unsubscribe();
        leaveRoom(room.slug, sessionId);

        const leaveMessage = await createMessage({
          roomId: room.id,
          userSessionId: sessionId,
          nickname,
          body: `${nickname} left ${room.name}.`,
          kind: "system"
        });

        publishMessage(room.slug, renderMessage(leaveMessage, sessionId));
        publishPresence(room.slug);
        clearTyping(room.slug, sessionId);
        publishTyping(room.slug);
        publishRooms();
        controller.close();
      });
    }
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8",
      ...(isNew ? { "Set-Cookie": sessionCookie(sessionId) } : {})
    }
  });
};

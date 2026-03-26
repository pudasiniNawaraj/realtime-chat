import { g as getRoomBySlug, k as subscribeToRoom, m as joinRoom, f as createMessage, p as publishMessage, n as publishPresence, i as publishTyping, h as publishRooms, o as leaveRoom, q as clearTyping, b as getPresence, d as getTyping } from '../../../chunks/chat-state_CtDgdMcB.mjs';
import { d as renderMessage, r as renderPresence, a as renderTyping } from '../../../chunks/chat-ui_mo_did_A.mjs';
import { p as parseCookie, e as ensureSessionId, s as sessionCookie } from '../../../chunks/session_BoY3irNF.mjs';
export { renderers } from '../../../renderers.mjs';

function formatSse(event, html) {
  const sanitized = html.replaceAll("\n", "");
  return `event: ${event}
data: ${sanitized}

`;
}
const GET = async ({ params, request }) => {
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
      }, 15e3);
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
      ...isNew ? { "Set-Cookie": sessionCookie(sessionId) } : {}
    }
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

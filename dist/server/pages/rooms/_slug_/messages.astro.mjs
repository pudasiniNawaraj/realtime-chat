import { g as getRoomBySlug, e as getOlderMessages, f as createMessage, p as publishMessage, h as publishRooms } from '../../../chunks/chat-state_CtDgdMcB.mjs';
import { b as renderMessages, d as renderMessage } from '../../../chunks/chat-ui_mo_did_A.mjs';
import { e as ensureSessionId, p as parseCookie, s as sessionCookie } from '../../../chunks/session_BoY3irNF.mjs';
export { renderers } from '../../../renderers.mjs';

const GET = async ({ params, request }) => {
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
const POST = async ({ params, request }) => {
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
    headers: isNew ? { "Set-Cookie": sessionCookie(sessionId) } : void 0
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

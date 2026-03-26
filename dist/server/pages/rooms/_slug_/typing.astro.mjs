import { g as getRoomBySlug, s as setTyping, i as publishTyping } from '../../../chunks/chat-state_CtDgdMcB.mjs';
import { p as parseCookie, e as ensureSessionId, s as sessionCookie } from '../../../chunks/session_BoY3irNF.mjs';
export { renderers } from '../../../renderers.mjs';

const POST = async ({ params, request }) => {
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
    headers: isNew ? { "Set-Cookie": sessionCookie(sessionId) } : void 0
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

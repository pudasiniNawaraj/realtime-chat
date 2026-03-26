export { renderers } from '../renderers.mjs';

const GET = async () => new Response(null, {
  status: 303,
  headers: {
    Location: "/",
    "Set-Cookie": "chat_nickname=; Path=/; Max-Age=0; SameSite=Lax"
  }
});

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

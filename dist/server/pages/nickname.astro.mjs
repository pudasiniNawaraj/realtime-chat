import { e as ensureSessionId, s as sessionCookie, n as nicknameCookie } from '../chunks/session_BoY3irNF.mjs';
export { renderers } from '../renderers.mjs';

const POST = async ({ request, redirect }) => {
  const formData = await request.formData();
  const nickname = String(formData.get("nickname") ?? "").trim().slice(0, 24);
  if (!nickname) {
    return redirect("/");
  }
  const { sessionId } = ensureSessionId(request.headers.get("cookie"));
  const headers = new Headers({
    Location: "/chat/lobby"
  });
  headers.append("Set-Cookie", sessionCookie(sessionId));
  headers.append("Set-Cookie", nicknameCookie(nickname));
  return new Response(null, {
    status: 303,
    headers
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

/* empty css                                  */
import { e as createComponent, k as renderComponent, r as renderTemplate, h as createAstro, m as maybeRenderHead } from '../chunks/astro/server_C8TBcHqX.mjs';
import 'piccolore';
import { $ as $$BaseLayout } from '../chunks/BaseLayout_-UxZjItS.mjs';
import { p as parseCookie, e as ensureSessionId, s as sessionCookie } from '../chunks/session_BoY3irNF.mjs';
export { renderers } from '../renderers.mjs';

const $$Astro = createAstro();
const $$Index = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Index;
  const cookieHeader = Astro2.request.headers.get("cookie");
  const nickname = parseCookie(cookieHeader, "chat_nickname");
  const { sessionId, isNew } = ensureSessionId(cookieHeader);
  if (isNew) {
    Astro2.response.headers.append("Set-Cookie", sessionCookie(sessionId));
  }
  if (nickname) {
    return Astro2.redirect("/chat/lobby");
  }
  return renderTemplate`${renderComponent($$result, "BaseLayout", $$BaseLayout, { "title": "Pick a nickname" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<main class="flex min-h-screen items-center justify-center px-4 py-10"> <section class="glass relative w-full max-w-md overflow-hidden rounded-[2rem] p-8"> <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-cyan-300/15 to-transparent"></div> <div class="relative"> <div class="mb-8"> <p class="text-xs uppercase tracking-[0.35em] text-cyan-200/70">Realtime Chat</p> <h1 class="mt-3 text-4xl font-semibold tracking-tight text-white">Join the room.</h1> <p class="mt-3 max-w-sm text-sm leading-6 text-slate-300">
Pick a nickname and drop into the Lobby. Create rooms, watch presence update live, and chat in real time.
</p> </div> <form method="POST" action="/nickname" class="space-y-4 rounded-[1.75rem] border border-white/10 bg-white/5 p-5"> <label class="block"> <span class="mb-2 block text-sm font-medium text-slate-200">Nickname</span> <input type="text" name="nickname" maxlength="24" required autocomplete="nickname" placeholder="Alex" class="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-base text-white outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-300/50"> </label> <button type="submit" class="w-full rounded-2xl bg-cyan-300 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-950 transition hover:bg-cyan-200">
Enter Lobby
</button> </form> </div> </section> </main> ` })}`;
}, "/home/nawaraj/bcamp26/realtime/src/pages/index.astro", void 0);

const $$file = "/home/nawaraj/bcamp26/realtime/src/pages/index.astro";
const $$url = "";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

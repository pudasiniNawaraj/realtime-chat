import { e as createComponent, n as renderHead, o as renderSlot, p as renderScript, r as renderTemplate, h as createAstro } from './astro/server_C8TBcHqX.mjs';
import 'piccolore';
import 'clsx';
/* empty css                          */

const $$Astro = createAstro();
const $$BaseLayout = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$BaseLayout;
  const { title = "Realtime Chat" } = Astro2.props;
  return renderTemplate`<html lang="en"> <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">${renderHead()}</head> <body> ${renderSlot($$result, $$slots["default"])} ${renderScript($$result, "/home/nawaraj/bcamp26/realtime/src/layouts/BaseLayout.astro?astro&type=script&index=0&lang.ts")} ${renderScript($$result, "/home/nawaraj/bcamp26/realtime/src/layouts/BaseLayout.astro?astro&type=script&index=1&lang.ts")} </body> </html>`;
}, "/home/nawaraj/bcamp26/realtime/src/layouts/BaseLayout.astro", void 0);

export { $$BaseLayout as $ };

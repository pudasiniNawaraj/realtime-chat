import 'piccolore';
import { q as decodeKey } from './chunks/astro/server_C8TBcHqX.mjs';
import 'clsx';
import { N as NOOP_MIDDLEWARE_FN } from './chunks/astro-designed-error-pages_D0SX8Txc.mjs';
import 'es-module-lexer';

function sanitizeParams(params) {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => {
      if (typeof value === "string") {
        return [key, value.normalize().replace(/#/g, "%23").replace(/\?/g, "%3F")];
      }
      return [key, value];
    })
  );
}
function getParameter(part, params) {
  if (part.spread) {
    return params[part.content.slice(3)] || "";
  }
  if (part.dynamic) {
    if (!params[part.content]) {
      throw new TypeError(`Missing parameter: ${part.content}`);
    }
    return params[part.content];
  }
  return part.content.normalize().replace(/\?/g, "%3F").replace(/#/g, "%23").replace(/%5B/g, "[").replace(/%5D/g, "]");
}
function getSegment(segment, params) {
  const segmentPath = segment.map((part) => getParameter(part, params)).join("");
  return segmentPath ? "/" + segmentPath : "";
}
function getRouteGenerator(segments, addTrailingSlash) {
  return (params) => {
    const sanitizedParams = sanitizeParams(params);
    let trailing = "";
    if (addTrailingSlash === "always" && segments.length) {
      trailing = "/";
    }
    const path = segments.map((segment) => getSegment(segment, sanitizedParams)).join("") + trailing;
    return path || "/";
  };
}

function deserializeRouteData(rawRouteData) {
  return {
    route: rawRouteData.route,
    type: rawRouteData.type,
    pattern: new RegExp(rawRouteData.pattern),
    params: rawRouteData.params,
    component: rawRouteData.component,
    generate: getRouteGenerator(rawRouteData.segments, rawRouteData._meta.trailingSlash),
    pathname: rawRouteData.pathname || void 0,
    segments: rawRouteData.segments,
    prerender: rawRouteData.prerender,
    redirect: rawRouteData.redirect,
    redirectRoute: rawRouteData.redirectRoute ? deserializeRouteData(rawRouteData.redirectRoute) : void 0,
    fallbackRoutes: rawRouteData.fallbackRoutes.map((fallback) => {
      return deserializeRouteData(fallback);
    }),
    isIndex: rawRouteData.isIndex,
    origin: rawRouteData.origin
  };
}

function deserializeManifest(serializedManifest) {
  const routes = [];
  for (const serializedRoute of serializedManifest.routes) {
    routes.push({
      ...serializedRoute,
      routeData: deserializeRouteData(serializedRoute.routeData)
    });
    const route = serializedRoute;
    route.routeData = deserializeRouteData(serializedRoute.routeData);
  }
  const assets = new Set(serializedManifest.assets);
  const componentMetadata = new Map(serializedManifest.componentMetadata);
  const inlinedScripts = new Map(serializedManifest.inlinedScripts);
  const clientDirectives = new Map(serializedManifest.clientDirectives);
  const serverIslandNameMap = new Map(serializedManifest.serverIslandNameMap);
  const key = decodeKey(serializedManifest.key);
  return {
    // in case user middleware exists, this no-op middleware will be reassigned (see plugin-ssr.ts)
    middleware() {
      return { onRequest: NOOP_MIDDLEWARE_FN };
    },
    ...serializedManifest,
    assets,
    componentMetadata,
    inlinedScripts,
    clientDirectives,
    routes,
    serverIslandNameMap,
    key
  };
}

const manifest = deserializeManifest({"hrefRoot":"file:///home/nawaraj/bcamp26/realtime/","cacheDir":"file:///home/nawaraj/bcamp26/realtime/node_modules/.astro/","outDir":"file:///home/nawaraj/bcamp26/realtime/dist/","srcDir":"file:///home/nawaraj/bcamp26/realtime/src/","publicDir":"file:///home/nawaraj/bcamp26/realtime/public/","buildClientDir":"file:///home/nawaraj/bcamp26/realtime/dist/client/","buildServerDir":"file:///home/nawaraj/bcamp26/realtime/dist/server/","adapterName":"@astrojs/node","routes":[{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"page","component":"_server-islands.astro","params":["name"],"segments":[[{"content":"_server-islands","dynamic":false,"spread":false}],[{"content":"name","dynamic":true,"spread":false}]],"pattern":"^\\/_server-islands\\/([^/]+?)\\/?$","prerender":false,"isIndex":false,"fallbackRoutes":[],"route":"/_server-islands/[name]","origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"endpoint","isIndex":false,"route":"/_image","pattern":"^\\/_image\\/?$","segments":[[{"content":"_image","dynamic":false,"spread":false}]],"params":[],"component":"node_modules/astro/dist/assets/endpoint/node.js","pathname":"/_image","prerender":false,"fallbackRoutes":[],"origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/_slug_.Cnzq_ZNZ.css"}],"routeData":{"route":"/chat/[slug]","isIndex":false,"type":"page","pattern":"^\\/chat\\/([^/]+?)\\/?$","segments":[[{"content":"chat","dynamic":false,"spread":false}],[{"content":"slug","dynamic":true,"spread":false}]],"params":["slug"],"component":"src/pages/chat/[slug].astro","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/nickname","isIndex":false,"type":"endpoint","pattern":"^\\/nickname\\/?$","segments":[[{"content":"nickname","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/nickname.ts","pathname":"/nickname","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/reset","isIndex":false,"type":"endpoint","pattern":"^\\/reset\\/?$","segments":[[{"content":"reset","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/reset.ts","pathname":"/reset","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/rooms/[slug]/messages","isIndex":false,"type":"endpoint","pattern":"^\\/rooms\\/([^/]+?)\\/messages\\/?$","segments":[[{"content":"rooms","dynamic":false,"spread":false}],[{"content":"slug","dynamic":true,"spread":false}],[{"content":"messages","dynamic":false,"spread":false}]],"params":["slug"],"component":"src/pages/rooms/[slug]/messages.ts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/rooms/[slug]/typing","isIndex":false,"type":"endpoint","pattern":"^\\/rooms\\/([^/]+?)\\/typing\\/?$","segments":[[{"content":"rooms","dynamic":false,"spread":false}],[{"content":"slug","dynamic":true,"spread":false}],[{"content":"typing","dynamic":false,"spread":false}]],"params":["slug"],"component":"src/pages/rooms/[slug]/typing.ts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/rooms","isIndex":false,"type":"endpoint","pattern":"^\\/rooms\\/?$","segments":[[{"content":"rooms","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/rooms.ts","pathname":"/rooms","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/sse/room/[slug]","isIndex":false,"type":"endpoint","pattern":"^\\/sse\\/room\\/([^/]+?)\\/?$","segments":[[{"content":"sse","dynamic":false,"spread":false}],[{"content":"room","dynamic":false,"spread":false}],[{"content":"slug","dynamic":true,"spread":false}]],"params":["slug"],"component":"src/pages/sse/room/[slug].ts","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/sse/rooms","isIndex":false,"type":"endpoint","pattern":"^\\/sse\\/rooms\\/?$","segments":[[{"content":"sse","dynamic":false,"spread":false}],[{"content":"rooms","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/sse/rooms.ts","pathname":"/sse/rooms","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/_slug_.Cnzq_ZNZ.css"}],"routeData":{"route":"/","isIndex":true,"type":"page","pattern":"^\\/$","segments":[],"params":[],"component":"src/pages/index.astro","pathname":"/","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}}],"base":"/","trailingSlash":"ignore","compressHTML":true,"componentMetadata":[["/home/nawaraj/bcamp26/realtime/src/pages/chat/[slug].astro",{"propagation":"none","containsHead":true}],["/home/nawaraj/bcamp26/realtime/src/pages/index.astro",{"propagation":"none","containsHead":true}]],"renderers":[],"clientDirectives":[["idle","(()=>{var l=(n,t)=>{let i=async()=>{await(await n())()},e=typeof t.value==\"object\"?t.value:void 0,s={timeout:e==null?void 0:e.timeout};\"requestIdleCallback\"in window?window.requestIdleCallback(i,s):setTimeout(i,s.timeout||200)};(self.Astro||(self.Astro={})).idle=l;window.dispatchEvent(new Event(\"astro:idle\"));})();"],["load","(()=>{var e=async t=>{await(await t())()};(self.Astro||(self.Astro={})).load=e;window.dispatchEvent(new Event(\"astro:load\"));})();"],["media","(()=>{var n=(a,t)=>{let i=async()=>{await(await a())()};if(t.value){let e=matchMedia(t.value);e.matches?i():e.addEventListener(\"change\",i,{once:!0})}};(self.Astro||(self.Astro={})).media=n;window.dispatchEvent(new Event(\"astro:media\"));})();"],["only","(()=>{var e=async t=>{await(await t())()};(self.Astro||(self.Astro={})).only=e;window.dispatchEvent(new Event(\"astro:only\"));})();"],["visible","(()=>{var a=(s,i,o)=>{let r=async()=>{await(await s())()},t=typeof i.value==\"object\"?i.value:void 0,c={rootMargin:t==null?void 0:t.rootMargin},n=new IntersectionObserver(e=>{for(let l of e)if(l.isIntersecting){n.disconnect(),r();break}},c);for(let e of o.children)n.observe(e)};(self.Astro||(self.Astro={})).visible=a;window.dispatchEvent(new Event(\"astro:visible\"));})();"]],"entryModules":{"\u0000noop-middleware":"_noop-middleware.mjs","\u0000virtual:astro:actions/noop-entrypoint":"noop-entrypoint.mjs","\u0000@astro-page:src/pages/chat/[slug]@_@astro":"pages/chat/_slug_.astro.mjs","\u0000@astro-page:src/pages/nickname@_@ts":"pages/nickname.astro.mjs","\u0000@astro-page:src/pages/reset@_@ts":"pages/reset.astro.mjs","\u0000@astro-page:src/pages/rooms/[slug]/messages@_@ts":"pages/rooms/_slug_/messages.astro.mjs","\u0000@astro-page:src/pages/rooms/[slug]/typing@_@ts":"pages/rooms/_slug_/typing.astro.mjs","\u0000@astro-page:src/pages/rooms@_@ts":"pages/rooms.astro.mjs","\u0000@astro-page:src/pages/sse/room/[slug]@_@ts":"pages/sse/room/_slug_.astro.mjs","\u0000@astro-page:src/pages/sse/rooms@_@ts":"pages/sse/rooms.astro.mjs","\u0000@astro-page:src/pages/index@_@astro":"pages/index.astro.mjs","\u0000@astrojs-ssr-virtual-entry":"entry.mjs","\u0000@astro-renderers":"renderers.mjs","\u0000@astro-page:node_modules/astro/dist/assets/endpoint/node@_@js":"pages/_image.astro.mjs","\u0000@astrojs-ssr-adapter":"_@astrojs-ssr-adapter.mjs","\u0000@astrojs-manifest":"manifest_CN5hfZNe.mjs","/home/nawaraj/bcamp26/realtime/node_modules/unstorage/drivers/fs-lite.mjs":"chunks/fs-lite_COtHaKzy.mjs","/home/nawaraj/bcamp26/realtime/node_modules/astro/dist/assets/services/sharp.js":"chunks/sharp_DiAMdKF_.mjs","/home/nawaraj/bcamp26/realtime/src/layouts/BaseLayout.astro?astro&type=script&index=0&lang.ts":"_astro/BaseLayout.astro_astro_type_script_index_0_lang.BoQpHxd4.js","/home/nawaraj/bcamp26/realtime/src/layouts/BaseLayout.astro?astro&type=script&index=1&lang.ts":"_astro/BaseLayout.astro_astro_type_script_index_1_lang.Cs5PCAbp.js","astro:scripts/before-hydration.js":""},"inlinedScripts":[],"assets":["/_astro/_slug_.Cnzq_ZNZ.css","/_astro/BaseLayout.astro_astro_type_script_index_0_lang.BoQpHxd4.js","/_astro/BaseLayout.astro_astro_type_script_index_1_lang.Cs5PCAbp.js"],"buildFormat":"directory","checkOrigin":true,"allowedDomains":[],"actionBodySizeLimit":1048576,"serverIslandNameMap":[],"key":"ZZGvX0d9iE3bGgrkhXgLTkMa4l23tB/3WfX4KsQZ4Nk=","sessionConfig":{"driver":"fs-lite","options":{"base":"/home/nawaraj/bcamp26/realtime/node_modules/.astro/sessions"}}});
if (manifest.sessionConfig) manifest.sessionConfig.driverModule = () => import('./chunks/fs-lite_COtHaKzy.mjs');

export { manifest };

import { l as listRooms, c as countMessages, r as subscribeToRooms } from '../../chunks/chat-state_CtDgdMcB.mjs';
import { c as renderRoomList } from '../../chunks/chat-ui_mo_did_A.mjs';
export { renderers } from '../../renderers.mjs';

function formatSse(event, html) {
  const sanitized = html.replaceAll("\n", "");
  return `event: ${event}
data: ${sanitized}

`;
}
const GET = async ({ request }) => {
  const active = new URL(request.url).searchParams.get("active") ?? "lobby";
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const rooms = await listRooms();
      const withCounts = await Promise.all(
        rooms.map(async (entry) => ({ ...entry, messageCount: await countMessages(entry.id) }))
      );
      controller.enqueue(encoder.encode(formatSse("rooms", renderRoomList(withCounts, active))));
      const unsubscribe = subscribeToRooms((event) => {
        if (event.type !== "rooms") {
          return;
        }
        void (async () => {
          const nextRooms = await listRooms();
          const withCounts2 = await Promise.all(
            nextRooms.map(async (entry) => ({ ...entry, messageCount: await countMessages(entry.id) }))
          );
          controller.enqueue(encoder.encode(formatSse("rooms", renderRoomList(withCounts2, active))));
        })();
      });
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": ping\n\n"));
      }, 15e3);
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        unsubscribe();
        controller.close();
      });
    }
  });
  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8"
    }
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

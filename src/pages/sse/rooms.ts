import type { APIRoute } from "astro";

import { countMessages, listRooms } from "@/lib/db";
import { renderRoomList } from "@/lib/chat-ui";
import { subscribeToRooms } from "@/lib/chat-state";

function formatSse(event: string, html: string) {
  const sanitized = html.replaceAll("\n", "");
  return `event: ${event}\ndata: ${sanitized}\n\n`;
}

export const GET: APIRoute = async ({ request }) => {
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
          const withCounts = await Promise.all(
            nextRooms.map(async (entry) => ({ ...entry, messageCount: await countMessages(entry.id) }))
          );
          controller.enqueue(encoder.encode(formatSse("rooms", renderRoomList(withCounts, active))));
        })();
      });

      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": ping\n\n"));
      }, 15000);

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

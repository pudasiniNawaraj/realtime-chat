import type { APIRoute } from "astro";

import { createRoom, getRoomBySlug } from "@/lib/db";
import { publishRooms } from "@/lib/chat-state";
import { slugifyRoomName } from "@/lib/chat-ui";

export const POST: APIRoute = async ({ request, redirect }) => {
  const formData = await request.formData();
  const rawName = String(formData.get("name") ?? "").trim();

  if (!rawName) {
    return redirect("/chat/lobby");
  }

  const slug = slugifyRoomName(rawName);
  if (!slug) {
    return redirect("/chat/lobby");
  }

  const existing = await getRoomBySlug(slug);
  const room = existing ?? (await createRoom(rawName.slice(0, 32), slug));

  publishRooms();

  return redirect(`/chat/${room?.slug ?? "lobby"}`, 303);
};

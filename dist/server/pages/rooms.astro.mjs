import { g as getRoomBySlug, j as createRoom, h as publishRooms } from '../chunks/chat-state_CtDgdMcB.mjs';
import { s as slugifyRoomName } from '../chunks/chat-ui_mo_did_A.mjs';
export { renderers } from '../renderers.mjs';

const POST = async ({ request, redirect }) => {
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
  const room = existing ?? await createRoom(rawName.slice(0, 32), slug);
  publishRooms();
  return redirect(`/chat/${room?.slug ?? "lobby"}`, 303);
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };

import { EventEmitter } from "node:events";

type PresenceMember = {
  sessionId: string;
  nickname: string;
};

type RoomEvent =
  | { type: "message"; html: string }
  | { type: "presence" }
  | { type: "typing" }
  | { type: "rooms" };

const emitter = new EventEmitter();
const roomPresence = new Map<string, Map<string, PresenceMember>>();
const roomTyping = new Map<string, Map<string, { nickname: string; expiresAt: number }>>();

emitter.setMaxListeners(0);

function emit(roomSlug: string, event: RoomEvent) {
  emitter.emit(`room:${roomSlug}`, event);
}

function emitRooms() {
  emitter.emit("rooms", { type: "rooms" } satisfies RoomEvent);
}

export function subscribeToRoom(roomSlug: string, listener: (event: RoomEvent) => void) {
  emitter.on(`room:${roomSlug}`, listener);
  return () => emitter.off(`room:${roomSlug}`, listener);
}

export function subscribeToRooms(listener: (event: RoomEvent) => void) {
  emitter.on("rooms", listener);
  return () => emitter.off("rooms", listener);
}

export function publishMessage(roomSlug: string, html: string) {
  emit(roomSlug, { type: "message", html });
}

export function publishPresence(roomSlug: string) {
  emit(roomSlug, { type: "presence" });
}

export function publishTyping(roomSlug: string) {
  emit(roomSlug, { type: "typing" });
}

export function publishRooms() {
  emitRooms();
}

export function joinRoom(roomSlug: string, sessionId: string, nickname: string) {
  const members = roomPresence.get(roomSlug) ?? new Map<string, PresenceMember>();
  members.set(sessionId, { sessionId, nickname });
  roomPresence.set(roomSlug, members);
}

export function leaveRoom(roomSlug: string, sessionId: string) {
  roomPresence.get(roomSlug)?.delete(sessionId);
  roomTyping.get(roomSlug)?.delete(sessionId);
}

export function getPresence(roomSlug: string) {
  return Array.from(roomPresence.get(roomSlug)?.values() ?? []).sort((a, b) =>
    a.nickname.localeCompare(b.nickname)
  );
}

export function setTyping(roomSlug: string, sessionId: string, nickname: string) {
  const entries = roomTyping.get(roomSlug) ?? new Map<string, { nickname: string; expiresAt: number }>();
  entries.set(sessionId, { nickname, expiresAt: Date.now() + 2500 });
  roomTyping.set(roomSlug, entries);
}

export function clearTyping(roomSlug: string, sessionId: string) {
  roomTyping.get(roomSlug)?.delete(sessionId);
}

export function getTyping(roomSlug: string, excludeSessionId?: string) {
  const entries = roomTyping.get(roomSlug);
  if (!entries) {
    return [];
  }

  const now = Date.now();

  for (const [sessionId, entry] of entries) {
    if (entry.expiresAt <= now) {
      entries.delete(sessionId);
    }
  }

  return Array.from(entries.entries())
    .filter(([sessionId]) => sessionId !== excludeSessionId)
    .map(([, entry]) => entry.nickname)
    .sort((a, b) => a.localeCompare(b));
}

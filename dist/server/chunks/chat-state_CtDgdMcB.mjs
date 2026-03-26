import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { eq, asc, count, desc, and, lt } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
import { EventEmitter } from 'node:events';

const rooms = sqliteTable("rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdAt: integer("created_at").notNull()
});
const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").notNull().references(() => rooms.id, { onDelete: "cascade" }),
  userSessionId: text("user_session_id"),
  nickname: text("nickname").notNull(),
  body: text("body").notNull(),
  kind: text("kind", { enum: ["user", "system"] }).notNull().default("user"),
  createdAt: integer("created_at").notNull()
});

const dataDir = path.join(process.cwd(), ".data");
const dbFile = path.join(dataDir, "chat.sqlite");
fs.mkdirSync(dataDir, { recursive: true });
const sqlite = new Database(dbFile);
sqlite.pragma("journal_mode = WAL");
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_session_id TEXT,
    nickname TEXT NOT NULL,
    body TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'user',
    created_at INTEGER NOT NULL
  );
`);
const db = drizzle(sqlite);
const now = Date.now();
sqlite.prepare("INSERT OR IGNORE INTO rooms (slug, name, created_at) VALUES (?, ?, ?)").run("lobby", "Lobby", now);
async function listRooms() {
  return db.select().from(rooms).orderBy(asc(rooms.name));
}
async function getRoomBySlug(slug) {
  const [room] = await db.select().from(rooms).where(eq(rooms.slug, slug)).limit(1);
  return room ?? null;
}
async function createRoom(name, slug) {
  const createdAt = Date.now();
  await db.insert(rooms).values({ name, slug, createdAt });
  return getRoomBySlug(slug);
}
async function createMessage(input) {
  const createdAt = Date.now();
  const result = await db.insert(messages).values({
    roomId: input.roomId,
    userSessionId: input.userSessionId ?? null,
    nickname: input.nickname,
    body: input.body,
    kind: input.kind ?? "user",
    createdAt
  }).returning();
  return result[0];
}
async function getRecentMessages(roomId, limit = 30) {
  const rows = await db.select().from(messages).where(eq(messages.roomId, roomId)).orderBy(desc(messages.id)).limit(limit);
  return rows.reverse();
}
async function getOlderMessages(roomId, beforeId, limit = 20) {
  const rows = await db.select().from(messages).where(and(eq(messages.roomId, roomId), lt(messages.id, beforeId))).orderBy(desc(messages.id)).limit(limit);
  return rows.reverse();
}
async function countMessages(roomId) {
  const [result] = await db.select({ total: count() }).from(messages).where(eq(messages.roomId, roomId));
  return result?.total ?? 0;
}

const emitter = new EventEmitter();
const roomPresence = /* @__PURE__ */ new Map();
const roomTyping = /* @__PURE__ */ new Map();
emitter.setMaxListeners(0);
function emit(roomSlug, event) {
  emitter.emit(`room:${roomSlug}`, event);
}
function emitRooms() {
  emitter.emit("rooms", { type: "rooms" });
}
function subscribeToRoom(roomSlug, listener) {
  emitter.on(`room:${roomSlug}`, listener);
  return () => emitter.off(`room:${roomSlug}`, listener);
}
function subscribeToRooms(listener) {
  emitter.on("rooms", listener);
  return () => emitter.off("rooms", listener);
}
function publishMessage(roomSlug, html) {
  emit(roomSlug, { type: "message", html });
}
function publishPresence(roomSlug) {
  emit(roomSlug, { type: "presence" });
}
function publishTyping(roomSlug) {
  emit(roomSlug, { type: "typing" });
}
function publishRooms() {
  emitRooms();
}
function joinRoom(roomSlug, sessionId, nickname) {
  const members = roomPresence.get(roomSlug) ?? /* @__PURE__ */ new Map();
  members.set(sessionId, { sessionId, nickname });
  roomPresence.set(roomSlug, members);
}
function leaveRoom(roomSlug, sessionId) {
  roomPresence.get(roomSlug)?.delete(sessionId);
  roomTyping.get(roomSlug)?.delete(sessionId);
}
function getPresence(roomSlug) {
  return Array.from(roomPresence.get(roomSlug)?.values() ?? []).sort(
    (a, b) => a.nickname.localeCompare(b.nickname)
  );
}
function setTyping(roomSlug, sessionId, nickname) {
  const entries = roomTyping.get(roomSlug) ?? /* @__PURE__ */ new Map();
  entries.set(sessionId, { nickname, expiresAt: Date.now() + 2500 });
  roomTyping.set(roomSlug, entries);
}
function clearTyping(roomSlug, sessionId) {
  roomTyping.get(roomSlug)?.delete(sessionId);
}
function getTyping(roomSlug, excludeSessionId) {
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
  return Array.from(entries.entries()).filter(([sessionId]) => sessionId !== excludeSessionId).map(([, entry]) => entry.nickname).sort((a, b) => a.localeCompare(b));
}

export { getRecentMessages as a, getPresence as b, countMessages as c, getTyping as d, getOlderMessages as e, createMessage as f, getRoomBySlug as g, publishRooms as h, publishTyping as i, createRoom as j, subscribeToRoom as k, listRooms as l, joinRoom as m, publishPresence as n, leaveRoom as o, publishMessage as p, clearTyping as q, subscribeToRooms as r, setTyping as s };

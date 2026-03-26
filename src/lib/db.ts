import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { and, asc, count, desc, eq, lt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";

import { messages, rooms, type Message, type Room } from "./schema";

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
sqlite
  .prepare("INSERT OR IGNORE INTO rooms (slug, name, created_at) VALUES (?, ?, ?)")
  .run("lobby", "Lobby", now);

export { db };

export async function listRooms() {
  return db.select().from(rooms).orderBy(asc(rooms.name));
}

export async function getRoomBySlug(slug: string) {
  const [room] = await db.select().from(rooms).where(eq(rooms.slug, slug)).limit(1);
  return room ?? null;
}

export async function createRoom(name: string, slug: string) {
  const createdAt = Date.now();
  await db.insert(rooms).values({ name, slug, createdAt });
  return getRoomBySlug(slug);
}

export async function createMessage(input: {
  roomId: number;
  userSessionId?: string | null;
  nickname: string;
  body: string;
  kind?: "user" | "system";
}) {
  const createdAt = Date.now();
  const result = await db
    .insert(messages)
    .values({
      roomId: input.roomId,
      userSessionId: input.userSessionId ?? null,
      nickname: input.nickname,
      body: input.body,
      kind: input.kind ?? "user",
      createdAt
    })
    .returning();

  return result[0];
}

export async function getRecentMessages(roomId: number, limit = 30) {
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.roomId, roomId))
    .orderBy(desc(messages.id))
    .limit(limit);

  return rows.reverse();
}

export async function getOlderMessages(roomId: number, beforeId: number, limit = 20) {
  const rows = await db
    .select()
    .from(messages)
    .where(and(eq(messages.roomId, roomId), lt(messages.id, beforeId)))
    .orderBy(desc(messages.id))
    .limit(limit);

  return rows.reverse();
}

export async function countMessages(roomId: number) {
  const [result] = await db
    .select({ total: count() })
    .from(messages)
    .where(eq(messages.roomId, roomId));

  return result?.total ?? 0;
}

export type RoomWithStats = Room & { messageCount?: number };
export type StoredMessage = Message;

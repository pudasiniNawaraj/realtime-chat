import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const rooms = sqliteTable("rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdAt: integer("created_at").notNull()
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  userSessionId: text("user_session_id"),
  nickname: text("nickname").notNull(),
  body: text("body").notNull(),
  kind: text("kind", { enum: ["user", "system"] }).notNull().default("user"),
  createdAt: integer("created_at").notNull()
});

export type Room = typeof rooms.$inferSelect;
export type Message = typeof messages.$inferSelect;

import { pgTable, text, serial, timestamp, integer, boolean, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

// Singleton watch party state (only one row)
export const watchPartyStateTable = pgTable("watch_party_state", {
  id: serial("id").primaryKey(),
  videoUrl: text("video_url"),
  title: text("title").notNull().default("Próxima série ou anime em breve · Beta"),
  currentTimestamp: doublePrecision("current_timestamp").notNull().default(0),
  isPlaying: boolean("is_playing").notNull().default(false),
  likes: integer("likes").notNull().default(0),
  views: integer("views").notNull().default(0),
  lastSyncAt: timestamp("last_sync_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertWatchPartyStateSchema = createInsertSchema(watchPartyStateTable).omit({ id: true, lastSyncAt: true, updatedAt: true });
export type InsertWatchPartyState = z.infer<typeof insertWatchPartyStateSchema>;
export type WatchPartyState = typeof watchPartyStateTable.$inferSelect;

// Track which users liked the session
export const sessionLikesTable = pgTable("session_likes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSessionLikeSchema = createInsertSchema(sessionLikesTable).omit({ id: true, createdAt: true });
export type InsertSessionLike = z.infer<typeof insertSessionLikeSchema>;
export type SessionLike = typeof sessionLikesTable.$inferSelect;

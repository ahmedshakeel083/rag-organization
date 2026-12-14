import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { ChatCitation } from "./types";

export const chatConversations = pgTable(
  "chat_conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: varchar("owner_id", { length: 255 }).notNull(),
    title: varchar("title", { length: 120 }).notNull().default("New conversation"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("chat_conversations_owner_updated_idx").on(table.ownerId, table.updatedAt),
  ]
);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => chatConversations.id, { onDelete: "cascade" }),
    messageId: varchar("message_id", { length: 255 }).notNull(),
    role: varchar("role", { length: 16 }).notNull(),
    text: text("text").notNull(),
    citations: jsonb("citations").$type<ChatCitation[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("chat_messages_conversation_message_idx").on(
      table.conversationId,
      table.messageId
    ),
    index("chat_messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt
    ),
    check("chat_messages_role_check", sql`${table.role} in ('user', 'assistant')`),
  ]
);

export const chatFeedback = pgTable(
  "chat_feedback",
  {
    id: serial("id").primaryKey(),
    messageId: integer("message_id")
      .notNull()
      .references(() => chatMessages.id, { onDelete: "cascade" }),
    rating: varchar("rating", { length: 16 }).notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("chat_feedback_message_idx").on(table.messageId),
    check("chat_feedback_rating_check", sql`${table.rating} in ('helpful', 'not_helpful')`),
    check(
      "chat_feedback_comment_length_check",
      sql`${table.comment} is null or char_length(${table.comment}) <= 2000`
    ),
  ]
);

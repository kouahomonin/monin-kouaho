import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const videos = pgTable('videos', {
  id: serial().primaryKey(),
  title: text().notNull(),
  platform: text().notNull().default('YouTube'),
  youtubeId: text('youtube_id').notNull(),
  accessMode: text('access_mode').notNull().default('courant'),
  priceCents: integer('price_cents').notNull().default(299),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

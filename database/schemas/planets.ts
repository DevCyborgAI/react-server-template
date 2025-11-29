import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const planetsTable = pgTable('planets', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .$onUpdate(() => new Date()),
})

export type InsertPlanet = typeof planetsTable.$inferInsert
export type SelectPlanet = typeof planetsTable.$inferSelect

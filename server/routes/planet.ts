import { ORPCError, os } from '@orpc/server'
import { eq } from 'drizzle-orm'
import type { IncomingHttpHeaders } from 'node:http'
import * as z from 'zod'
import db from '../../database/connection'
import { planetsTable } from '../../database/schemas'

// Dummy function to parse JWT token.
// THIS ABSOLUTELY SHOULD NOT BE USED IN PRODUCTION
export const parseJWT = (token: string | undefined) => {
  if (!token) return null

  try {
    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString())
    return decoded
  } catch {
    return null
  }
}

const PlanetSchema = z.object({
  id: z.number().int().min(1),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const listPlanet = os

  .route({ method: 'GET', path: '/planets' })
  .input(
    z.object({
      limit: z.number().int().min(1).max(100).optional(),
      cursor: z.number().int().min(0).default(0),
    })
  )
  .output(z.array(PlanetSchema))
  .handler(async ({ input }) => {
    const limit = input.limit || 10
    const planets = await db.select().from(planetsTable).limit(limit).offset(input.cursor)

    return planets
  })

export const findPlanet = os

  .route({ method: 'GET', path: '/planets/{id}' })
  .input(z.object({ id: z.coerce.number().int().min(1) }))
  .output(PlanetSchema)
  .handler(async ({ input }) => {
    const planet = await db.select().from(planetsTable).where(eq(planetsTable.id, input.id)).limit(1)

    if (!planet || planet.length === 0) {
      throw new ORPCError('NOT_FOUND', { message: 'Planet not found' })
    }

    return planet[0]
  })

export const createPlanet = os

  .$context<{ headers: IncomingHttpHeaders }>()
  .use(({ context, next }) => {
    const user = parseJWT(context.headers.authorization?.split(' ')[1])

    if (user) {
      return next({ context: { user } })
    }

    throw new ORPCError('UNAUTHORIZED')
  })
  .route({ method: 'POST', path: '/planets' })
  .input(PlanetSchema.omit({ id: true, createdAt: true, updatedAt: true }))
  .output(PlanetSchema)
  .handler(async ({ input, context }) => {
    const [planet] = await db
      .insert(planetsTable)
      .values({
        name: input.name,
        description: input.description,
      })
      .returning()

    console.log(`Adding planet from user: ${context.user}`)

    return planet
  })

export const updatePlanet = os

  .$context<{ headers: IncomingHttpHeaders }>()
  .use(({ context, next }) => {
    const user = parseJWT(context.headers.authorization?.split(' ')[1])

    if (user) {
      return next({ context: { user } })
    }

    throw new ORPCError('UNAUTHORIZED')
  })
  .route({ method: 'PUT', path: '/planets/{id}' })
  .input(
    z.object({
      id: z.coerce.number().int().min(1),
      name: z.string().optional(),
      description: z.string().nullable().optional(),
    })
  )
  .output(PlanetSchema)
  .handler(async ({ input, context }) => {
    const updateData: { name?: string; description?: string | null } = {}

    if (input.name !== undefined) updateData.name = input.name
    if (input.description !== undefined) updateData.description = input.description

    const [planet] = await db.update(planetsTable).set(updateData).where(eq(planetsTable.id, input.id)).returning()

    if (!planet) {
      throw new ORPCError('NOT_FOUND', { message: 'Planet not found' })
    }

    console.log(`Updating planet from user: ${context.user}`)

    return planet
  })

export const deletePlanet = os

  .$context<{ headers: IncomingHttpHeaders }>()
  .use(({ context, next }) => {
    const user = parseJWT(context.headers.authorization?.split(' ')[1])

    if (user) {
      return next({ context: { user } })
    }

    throw new ORPCError('UNAUTHORIZED')
  })
  .route({ method: 'DELETE', path: '/planets/{id}' })
  .input(z.object({ id: z.coerce.number().int().min(1) }))
  .output(z.object({ success: z.boolean() }))
  .handler(async ({ input, context }) => {
    const result = await db.delete(planetsTable).where(eq(planetsTable.id, input.id)).returning()

    if (!result || result.length === 0) {
      throw new ORPCError('NOT_FOUND', { message: 'Planet not found' })
    }

    console.log(`Deleting planet from user: ${context.user}`)

    return { success: true }
  })

export const router = {
  list: listPlanet,
  find: findPlanet,
  create: createPlanet,
  update: updatePlanet,
  delete: deletePlanet,
}

export default router

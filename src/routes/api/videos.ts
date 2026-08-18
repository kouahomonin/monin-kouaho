import { desc, eq } from 'drizzle-orm'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { db } from '../../../db/index.js'
import { videos } from '../../../db/schema.js'

const videoInput = z.object({
  title: z.string().trim().min(1).max(120),
  platform: z.enum(['YouTube', 'Instagram', 'Facebook']),
  youtubeId: z.string().regex(/^[a-zA-Z0-9_-]{6,20}$/),
  accessMode: z.enum(['courant', 'premium', 'exclusif']),
  priceCents: z.number().int().min(0).max(100000),
})

export const Route = createFileRoute('/api/videos')({
  server: {
    handlers: {
      GET: async () => {
        const items = await db.select().from(videos).orderBy(desc(videos.createdAt))
        return Response.json(items)
      },
      POST: async ({ request }) => {
        const parsed = videoInput.safeParse(await request.json())
        if (!parsed.success) {
          return Response.json({ error: 'Données vidéo invalides.' }, { status: 400 })
        }

        const [created] = await db.insert(videos).values(parsed.data).returning()
        return Response.json(created, { status: 201 })
      },
      DELETE: async ({ request }) => {
        const id = Number(new URL(request.url).searchParams.get('id'))
        if (!Number.isInteger(id) || id < 1) {
          return Response.json({ error: 'Identifiant invalide.' }, { status: 400 })
        }

        const [deleted] = await db.delete(videos).where(eq(videos.id, id)).returning()
        if (!deleted) {
          return Response.json({ error: 'Vidéo introuvable.' }, { status: 404 })
        }

        return Response.json({ ok: true })
      },
    },
  },
})

import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        // The BIOS line the whole page is for, and the page with the same subject for the other line.
        bios: z.number().optional(),
        other: z.string().optional(),
      }),
    }),
  },
})

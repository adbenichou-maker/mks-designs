import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const products = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().int(),
      title: z.string(),
      category: z.enum(['t-shirt', 'bag']),
      technique: z.string(),
      print: z.string(),
      color: z.string(),
      image: image(),
      imageAlt: z.string(),
      sizes: z.array(z.string()).min(1),
      /** Euros. null = not decided yet: no price is shown anywhere. */
      price: z.number().positive().nullable(),
      /** Number of copies printed. null = open edition. */
      edition: z.number().int().positive().nullable(),
    }),
});

export const collections = { products };

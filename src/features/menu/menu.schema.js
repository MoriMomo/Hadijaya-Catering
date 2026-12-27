// zod/mini has the same checks as zod in a much smaller download.
import * as z from 'zod/mini';

export const MenuItemSchema = z.object({
  id: z.int().check(z.positive()),
  name: z.string().check(z.minLength(1)),
  category: z.enum([
    'paket',
    'nasi',
    'daging',
    'ayam',
    'telur',
    'tahu-tempe',
    'sambel',
    'snack'
  ]),
  price: z.number().check(z.nonnegative()),
  desc: z.string(),
  featured: z._default(z.boolean(), false),
  img: z.optional(z.nullable(z.string())),
  fallbackImg: z.optional(z.nullable(z.string()))
});

export const MenuResponseSchema = z.array(MenuItemSchema);

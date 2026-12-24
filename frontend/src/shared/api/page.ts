import { z } from 'zod'
import { decode } from './client'

export const identifier = z.union([z.string().trim().min(1), z.number().int().safe()]).transform(String)
export const pageSize = 25
export interface Page<T> {
  rows: T[]
  total: number
}
export function pageParams(page: number, size = pageSize) {
  return { page: String(page), rows: String(size) }
}
export function parsePage<T>(input: unknown, schema: z.ZodType<T>): Page<T> {
  const { pageData, totalColumns } = decode(
    z.object({
      pageData: z.array(schema),
      totalColumns: z
        .union([z.string().regex(/^\d+$/), z.number()])
        .transform(Number)
        .pipe(z.number().int().nonnegative()),
    }),
    input,
  )
  return { rows: pageData, total: totalColumns }
}

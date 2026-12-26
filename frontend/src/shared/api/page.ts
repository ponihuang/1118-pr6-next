import { z } from 'zod'
import { decode } from './client'
export const pageSize = 25
export interface Page<T> {
  rows: T[]
  total: number
}
export function pageParams(page: number, size = pageSize) {
  return { page, pageSize: size }
}
export function parsePage<T>(input: unknown, schema: z.ZodType<T>): Page<T> {
  const { items, total } = decode(
    z.object({ total: z.number().int().nonnegative(), items: z.array(schema) }),
    input,
  )
  return { rows: items, total }
}

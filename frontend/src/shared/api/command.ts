import { z } from 'zod'
import type { operations } from './openapi'

type Operation = keyof operations
type Body<T> = T extends { requestBody: { content: { 'application/json': infer B } } } ? B : unknown
type Path<T> = T extends { path: infer P } ? P : unknown
type Query<T> = T extends { query: infer Q } ? Q : unknown
type Input<K extends Operation> = Body<operations[K]> &
  Path<operations[K]['parameters']> &
  Query<operations[K]['parameters']>
type Validators<T> = { [K in keyof T]-?: z.ZodType<T[K]> }

// OpenAPI 決定欄位型別，Zod 驗證送出前的實際值。
export function command<const K extends Operation, S extends z.ZodRawShape>(
  operation: K,
  shape: S & Validators<Input<K>>,
) {
  return { operation, input: z.strictObject(shape) } as const
}
export interface Command {
  readonly operation: Operation
  readonly input: z.ZodObject
}
export type Fields<C extends Command> =
  Input<C['operation']> extends infer T
    ? unknown extends T
      ? Record<string, never>
      : { [K in keyof T]: T[K] }
    : never

export const nonEmpty = z.string().min(1)
export const id = z.string().regex(/^[a-zA-Z0-9_-]+$/)
export const pageFields = {
  page: z.number().int().positive(),
  pageSize: z.number().int().min(1).max(1000),
}

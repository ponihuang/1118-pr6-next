import { z } from 'zod'

// 各功能只宣告一次欄位。TypeScript 取輸入型別，送出時再以同一份 schema 檢查。
export function command<const A extends string, const F extends string, S extends z.ZodRawShape>(
  app: A,
  func: F,
  shape: S,
) {
  return { app, func, input: z.strictObject(shape) } as const
}

export interface Command {
  readonly app: string
  readonly func: string
  readonly input: z.ZodObject
}
export type Fields<C extends Command> = z.input<C['input']>

export const bit = z.enum(['0', '1'])
export const nonEmpty = z.string().min(1)
export const pageFields = {
  page: z.string().regex(/^[1-9][0-9]*$/),
  rows: z.string().regex(/^[1-9][0-9]*$/),
}

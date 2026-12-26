import { z } from 'zod'
import { command, id, nonEmpty } from '@/shared/api/command'
export const commands = {
  session: command('getSession', {}),
  logout: command('logout', {}),
  time: command('getServerTime', {}),
  systems: command('listSystems', {}),
  navigation: command('getMenu', { systemId: id }),
}
export const sessionSchema = z.object({ username: nonEmpty, level: id, mustChangePassword: z.boolean() })
const systemSchema = z.object({
  uuid: id,
  name: z.string(),
  englishName: z.string().nullish(),
  indexUrl: z.string().nullish(),
})
const nodeSchema = z.object({ url: z.string(), level: z.unknown().optional() })
export const menuSchema = z.object({ sidebar: z.array(z.object({ children: z.array(nodeSchema) })) })
export type System = z.infer<typeof systemSchema>
export const systemsSchema = z.array(systemSchema)
export const serverTimeSchema = z.object({ zone: nonEmpty, unixTime: z.number().int().positive() })

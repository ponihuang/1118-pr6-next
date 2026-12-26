import { z } from 'zod'
import { command, nonEmpty } from '@/shared/api/command'
import { identifier } from '@/shared/api/page'

export const commands = {
  connect: command('login', 'connect', {}),
  logout: command('login', 'logout', {}),
  time: command('login', 'time', {}),
  systems: command('sidemenu', 'systemReadList', {}),
  navigation: command('sidemenu', 'systemReadOne', { uuid: nonEmpty, name: z.string() }),
}

const systemSchema = z.object({
  uuid: identifier,
  name: z.string(),
  english_name: z.string().nullish(),
  index_url: z.string().nullish(),
})
const nodeSchema = z.object({ url: z.string(), level: z.unknown().optional() })
export const menuSchema = z.object({
  sidebar: z.array(
    z.object({
      children: z.array(nodeSchema).nullish(),
    }),
  ),
})
export type System = z.infer<typeof systemSchema>
export const systemsSchema = z.array(systemSchema)
export const serverTimeSchema = z.object({ zone: z.string(), unixtime: z.coerce.number().positive() })

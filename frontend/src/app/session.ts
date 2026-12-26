import { checkSession, endSession, getNavigation } from './api'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { errorText, readCookie, writeCookie } from '@/shared/api/client'
import { menus } from './pages'
import type { Access } from './navigation'
import type { System } from './schema'

export const useSession = defineStore('session', () => {
  const access = shallowRef<Record<string, Access>>({})
  const systems = shallowRef<System[]>([])
  const username = ref('')
  const level = ref('')
  const error = ref('')
  const ready = ref(false)
  const forced = ref(false)
  let controller: AbortController | undefined
  const available = computed(() =>
    menus.filter(({ key }) => access.value[key] && access.value[key] !== 'hidden'),
  )

  async function check() {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    try {
      await checkSession(signal)
      const status = readCookie('pr6_password_change') === 'required'
      const nav = status ? { systems: [], access: {} } : await getNavigation(signal)
      if (signal.aborted) return false
      forced.value = status
      username.value = readCookie('username')
      level.value = readCookie('level')
      access.value = nav.access
      systems.value = nav.systems
      error.value = ''
      ready.value = true
    } catch (e) {
      if (signal.aborted) return false
      access.value = {}
      systems.value = []
      ready.value = false
      error.value = errorText(e)
    }
    return true
  }
  async function logout() {
    await endSession()
    controller?.abort()
    for (const key of ['token', 'username', 'level', 'pr6_password_change', 'userip']) {
      writeCookie(key, null)
    }
    access.value = {}
    systems.value = []
    username.value = ''
    level.value = ''
    ready.value = false
  }

  return { forced, available, access, systems, username, level, ready, error, check, logout }
})

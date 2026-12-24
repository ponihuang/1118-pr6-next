<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter, RouterLink } from 'vue-router'
import { ElConfigProvider, ElMessage, ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faBars, faClock, faGear, faSliders, faChevronDown } from '@fortawesome/free-solid-svg-icons'
import { errorText, goToLogin } from '@/shared/api/client'
import { roleLabel } from '@/shared/roles'
import LoadError from '@/shared/ui/LoadError.vue'
import { useSession } from './session'
import { systemUrl } from './navigation'
import ServerClock from './ServerClock.vue'
import SidebarSection from './SidebarSection.vue'

const session = useSession()
const route = useRoute()
const router = useRouter()
function accountCommand(command: string) {
  if (command === 'logout') void logout()
  else if (command === 'password') void router.push('/change_password')
}
const menu = computed(() => String(route.meta.menu))
const access = computed(() => (route.meta.personal ? 'write' : (session.access[menu.value] ?? 'hidden')))
const systemOptions = computed(() => session.systems.map(({ uuid, name }) => ({ uuid, name })))
const pageProps = computed(() => {
  switch (route.meta.context) {
    case 'account':
      return { username: session.username, operatorLevel: session.level }
    case 'password':
      return { forced: session.forced }
    case 'logs':
      return { pages: session.available, mobile: mobile.value }
    case 'systems':
      return { systems: systemOptions.value }
    default:
      return {}
  }
})
const links = computed(() =>
  session.systems.map((system) => ({ ...system, href: systemUrl(system) })).filter((s) => s.href),
)
const narrow = window.matchMedia('(max-width: 760px)')
const mobile = ref(narrow.matches)
const collapsed = ref(mobile.value)
const compact = computed(() => !mobile.value && collapsed.value)
const hidden = computed(() => mobile.value && collapsed.value)
const open = ref<'systems' | 'settings' | null>('settings')
const busy = ref(false)
function resize() {
  mobile.value = narrow.matches
  collapsed.value = mobile.value
}
narrow.addEventListener('change', resize)
onScopeDispose(() => narrow.removeEventListener('change', resize))
watch(
  () => route.fullPath,
  () => {
    if (mobile.value) collapsed.value = true
    open.value = 'settings'
  },
)
function retry() {
  window.location.reload()
}
async function logout() {
  if (busy.value) return
  busy.value = true
  try {
    await session.logout()
    goToLogin()
  } catch (e) {
    if (!session.ready) session.error = errorText(e)
    else ElMessage.error(errorText(e))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <ElConfigProvider :locale="zhCn">
    <RouterView v-if="route.name === 'login'" />
    <template v-else>
      <header class="topbar">
        <RouterLink class="brand" to="/">PR6系统管理后台</RouterLink>
        <button
          v-if="session.ready"
          class="toggle"
          aria-label="切换菜单"
          aria-controls="sidebar"
          :aria-expanded="!collapsed"
          @click="collapsed = !collapsed"
        >
          <FontAwesomeIcon :icon="faBars" />
        </button>
        <div class="operator" v-if="session.ready">
          <span>使用者帐号：</span>
          <ElDropdown trigger="click" @command="accountCommand">
            <button class="user" :disabled="busy">
              {{ session.username }}
              <span class="operator-level">({{ roleLabel(session.level) }})</span>
              <FontAwesomeIcon :icon="faChevronDown" />
            </button>
            <template #dropdown>
              <ElDropdownMenu>
                <ElDropdownItem v-if="!session.forced" command="password">修改密码</ElDropdownItem>
                <ElDropdownItem command="logout">登出</ElDropdownItem>
              </ElDropdownMenu>
            </template>
          </ElDropdown>
        </div>
      </header>
      <div v-if="session.error" class="startup">
        <h2>PR6系统管理后台</h2>
        <LoadError :message="session.error" @retry="retry" />
      </div>
      <div v-else-if="!session.ready" class="startup" role="status">正在验证登录状态…</div>
      <div v-else class="workspace" :class="{ collapsed }">
        <aside id="sidebar" class="sidebar" :inert="hidden">
          <div class="sidebar-inner">
            <div class="clock">
              <FontAwesomeIcon :icon="faClock" />
              <ServerClock />
            </div>
            <nav v-if="!session.forced" :key="route.fullPath" aria-label="主菜单">
              <SidebarSection
                v-if="links.length"
                label="系统切换"
                :icon="faSliders"
                :compact="compact"
                :expanded="open === 'systems'"
                @toggle="open = open === 'systems' ? null : 'systems'"
              >
                <a v-for="system in links" :key="system.uuid" :href="system.href || undefined">
                  {{ system.name }}
                </a>
              </SidebarSection>
              <SidebarSection
                label="系统设置"
                :icon="faGear"
                :compact="compact"
                :expanded="open === 'settings'"
                @toggle="open = open === 'settings' ? null : 'settings'"
              >
                <RouterLink
                  v-for="item in session.available"
                  :key="item.key"
                  :to="'/' + item.key"
                  :class="{ active: menu === item.key }"
                >
                  {{ item.label }}
                </RouterLink>
              </SidebarSection>
            </nav>
          </div>
        </aside>
        <main>
          <div v-if="access === 'hidden'" role="alert">
            <h2>无访问权限</h2>
            请从左侧菜单选择已授权的功能。
          </div>
          <RouterView v-else v-slot="{ Component }">
            <component
              :is="Component"
              :key="route.fullPath"
              v-bind="pageProps"
              :writable="access === 'write'"
            />
          </RouterView>
        </main>
      </div>
    </template>
  </ElConfigProvider>
</template>

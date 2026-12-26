import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'element-plus/dist/index.css'
import '@/shared/styles/base.scss'
import '@/shared/styles/components.scss'
import '@/app/layouts/shell.scss'
import '@/shared/styles/forms.scss'
import AppShell from '@/app/layouts/AppShell.vue'
import { router } from '@/app/router'

export function createAdminApp() {
  return createApp(AppShell).use(createPinia()).use(router)
}

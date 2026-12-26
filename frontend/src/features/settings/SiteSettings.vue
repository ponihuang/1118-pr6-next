<script setup lang="ts">
import AppPage from '@/shared/ui/AppPage.vue'
import { confirmAction } from '@/shared/ui/confirmAction'
import { computed, ref, watch } from 'vue'
import {
  ElButton,
  ElCard,
  ElInput,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElSelect,
  ElMessage,
} from 'element-plus'
import { useResource } from '@/shared/composables/useResource'
import { useSave } from '@/shared/composables/useSave'
import LoadError from '@/shared/ui/LoadError.vue'
import { timeZone } from './schema'
import { loadSites, systemSettings, updateSite, updateSettings, zones } from './api'
const props = defineProps<{ writable: boolean }>()
const {
  data: sites,
  refresh: readSites,
  loading: readingSites,
  error: siteError,
} = useResource(loadSites)
const selected = ref<string>()
const current = computed(() => sites.value?.find((row) => row.siteId === selected.value))
const single = computed(() => sites.value?.length === 1)
const {
  data,
  refresh: readSettings,
  loading,
  error: settingsError,
} = useResource(async (signal) => {
  if (current.value) return systemSettings(current.value.siteId, signal)
})
const settings = computed(() => {
  if (
    loading.value ||
    settingsError.value ||
    !current.value ||
    data.value?.siteId !== current.value.siteId
  )
    return
  return data.value
})
const { save: saveSite, saving: writingSite, error: saveSiteError } = useSave()
const { save, saving, error } = useSave()
const confirming = ref(false)
const busy = computed(() => saving.value || writingSite.value || confirming.value)
const draftDisabled = ref<boolean>()
const disabled = computed({
  get: () => draftDisabled.value ?? settings.value?.disabled ?? false,
  set: (value: boolean) => {
    draftDisabled.value = value
  },
})
const draftZone = ref<string>()
const zone = computed({
  get: () => draftZone.value ?? settings.value?.timeZone ?? '',
  set: (value: string) => {
    draftZone.value = value
  },
})
const newKey = ref('')

watch(sites, (rows) => {
  selected.value = rows?.length === 1 ? rows[0]?.siteId : undefined
})
watch(selected, () => {
  draftZone.value = undefined
  newKey.value = error.value = saveSiteError.value = ''
  draftDisabled.value = undefined
  void readSettings()
})

async function saveState() {
  const site = settings.value
  if (!props.writable || !site || busy.value) return
  const value = disabled.value
  if (value === site.disabled) {
    ElMessage.info('前台停用参数未变更')
    return
  }
  const title = current.value?.name || site.siteId
  confirming.value = true
  try {
    if (
      !(await confirmAction(
        '确定' + (value ? '关闭' : '开启') + '「' + title + '」的前台吗？',
        '确认前台状态',
      ))
    )
      return
    if (settings.value !== site || !props.writable) return
    if (await saveSite(() => updateSite(site.siteId, value), '保存成功')) {
      // 前台開關與時區表單獨立，保留尚未送出的時區與密鑰。
      data.value = { ...site, disabled: value }
      draftDisabled.value = undefined
    }
  } finally {
    confirming.value = false
  }
}
async function submit() {
  const site = settings.value
  if (!props.writable || !site || busy.value) return
  const selectedZone = timeZone.safeParse(site.timeZoneLocked ? site.timeZone : zone.value)
  if (!selectedZone.success) {
    error.value = '请选择时区'
    return
  }
  const key = newKey.value.trim()
  if (selectedZone.data === site.timeZone && !key) {
    ElMessage.info('设置未变更')
    return
  }
  if (await save(() => updateSettings(site.siteId, selectedZone.data, key), '保存成功')) {
    newKey.value = ''
    draftZone.value = undefined
    await readSettings()
  }
}
</script>
<template>
  <AppPage>
    <ElCard>
      <LoadError v-if="siteError" :message="siteError" @retry="readSites" />
      <p v-else-if="readingSites">资料读取中…</p>
      <form v-else class="page-form" @submit.prevent="saveState">
        <fieldset>
          <div v-if="!single" class="form-row">
            <span>目前站台</span>
            <ElSelect v-model="selected" aria-label="目前站台" placeholder="请选择站台" :disabled="busy">
              <ElOption
                v-for="item in sites"
                :key="item.siteId"
                :value="item.siteId"
                :label="item.name || item.siteId"
              />
            </ElSelect>
          </div>
          <LoadError v-if="settingsError" :message="settingsError" @retry="readSettings" />
          <p v-else-if="loading" class="field-note">资料读取中…</p>
          <template v-else-if="settings">
            <div class="form-row">
              <span>前台停用参数</span>
              <ElRadioGroup v-model="disabled" :disabled="!writable || busy" aria-label="前台停用参数">
                <ElRadio :value="false">开启</ElRadio>
                <ElRadio :value="true">关闭</ElRadio>
              </ElRadioGroup>
            </div>
            <p v-if="saveSiteError" role="alert" class="form-error">{{ saveSiteError }}</p>
            <div class="form-actions" v-if="writable">
              <ElButton
                native-type="submit"
                :disabled="busy"
                class="pr6-button"
                type="primary"
                :loading="writingSite"
              >
                保存
              </ElButton>
            </div>
          </template>
        </fieldset>
      </form>
    </ElCard>
    <ElCard v-if="settings">
      <form class="page-form" @submit.prevent="submit">
        <fieldset :disabled="busy || !writable">
          <div class="form-row">
            <span>时区</span>
            <ElSelect
              aria-label="时区"
              v-model="zone"
              :disabled="settings.timeZoneLocked || busy || !writable"
              placeholder="请选择时区"
            >
              <ElOption v-for="(label, i) in zones" :key="label" :label="label" :value="String(i + 1)" />
            </ElSelect>
          </div>
          <div class="form-row">
            <span>密钥状态</span>
            <span>{{ settings.robotKeyConfigured ? '已设置' : '未设置' }}</span>
          </div>
          <label v-if="writable">
            <span>机器人密钥</span>
            <ElInput
              v-model="newKey"
              :disabled="busy"
              autocomplete="new-password"
              type="password"
              placeholder="请输入机器人密钥"
            />
          </label>
          <p v-if="error" role="alert" class="form-error">{{ error }}</p>
          <div class="form-actions" v-if="writable">
            <ElButton
              native-type="submit"
              :disabled="busy"
              class="pr6-button"
              type="primary"
              :loading="saving"
            >
              保存
            </ElButton>
          </div>
        </fieldset>
      </form>
    </ElCard>
  </AppPage>
</template>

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
const {
  data: settings,
  refresh: readSettings,
  loading: readingSettings,
  error: settingsError,
} = useResource(systemSettings)
const { save: saveSite, saving: writingSite, error: saveSiteError } = useSave()
const { save, saving, error } = useSave()
const selected = ref<number>()
const current = computed(() =>
  selected.value === undefined ? undefined : sites.value?.[selected.value],
)
const title = computed(() => current.value?.name || '当前站台')
const single = computed(() => sites.value?.length === 1)
const disabled = ref('')
const zone = ref('')
const newKey = ref('')
watch(sites, (rows) => {
  selected.value = rows?.length === 1 ? 0 : undefined
})
watch(current, (row) => {
  disabled.value = row?.is_disable ?? ''
})
watch(settings, (info) => {
  zone.value = info?.zone ?? ''
})
async function saveState() {
  if (!props.writable || !single.value || !current.value || writingSite.value || readingSites.value)
    return
  const value = disabled.value
  if (value !== '0' && value !== '1') return
  if (value === current.value.is_disable) {
    ElMessage.info('前台停用参数未变更')
    return
  }
  if (
    !(await confirmAction(
      '确定' + (value === '1' ? '关闭' : '开启') + '「' + title.value + '」的前台吗？',
      '确认前台状态',
    ))
  )
    return
  if (await saveSite(() => updateSite(value), '保存成功')) await readSites()
}
async function submit() {
  if (
    siteError.value ||
    readingSites.value ||
    !props.writable ||
    !single.value ||
    !settings.value ||
    saving.value ||
    readingSettings.value
  )
    return
  const selectedZone = timeZone.safeParse(zone.value)
  if (!selectedZone.success) {
    error.value = '请选择时区'
    return
  }
  if (!settings.value.locked && zone.value === settings.value.zone && !newKey.value.trim()) {
    ElMessage.info('设置未变更')
    return
  }
  if (settings.value.locked && !newKey.value.trim()) {
    error.value = '请输入机器人密钥'
    return
  }
  if (await save(() => updateSettings(selectedZone.data, newKey.value.trim()), '保存成功')) {
    newKey.value = ''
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
            <ElSelect v-model="selected" aria-label="目前站台" placeholder="请选择站台">
              <ElOption
                v-for="(item, i) in sites"
                :key="i"
                :value="i"
                :label="item.name || '站台 ' + (i + 1)"
              />
            </ElSelect>
          </div>
          <p v-if="!single" class="field-note">当前接口无法指定写入站台，仅供查阅。</p>
          <div class="form-row">
            <span>前台停用参数</span>
            <ElRadioGroup
              v-model="disabled"
              :disabled="!writable || !single || writingSite"
              aria-label="前台停用参数"
            >
              <ElRadio value="0">开启</ElRadio>
              <ElRadio value="1">关闭</ElRadio>
            </ElRadioGroup>
          </div>
          <p v-if="saveSiteError" role="alert" class="form-error">{{ saveSiteError }}</p>
          <div class="form-actions" v-if="writable && single">
            <ElButton native-type="submit" class="pr6-button" type="primary" :loading="writingSite">
              保存
            </ElButton>
          </div>
        </fieldset>
      </form>
    </ElCard>
    <ElCard>
      <LoadError v-if="settingsError" :message="settingsError" @retry="readSettings" />
      <p v-else-if="readingSettings">资料读取中…</p>
      <form v-else-if="settings" class="page-form" @submit.prevent="submit">
        <fieldset :disabled="saving || !writable || !single || !!siteError || readingSites">
          <div class="form-row">
            <span>时区</span>
            <ElSelect
              aria-label="时区"
              v-model="zone"
              :disabled="
                settings.locked || saving || !writable || !single || !!siteError || readingSites
              "
              placeholder="请选择时区"
            >
              <ElOption v-for="(label, i) in zones" :key="label" :label="label" :value="String(i + 1)" />
            </ElSelect>
          </div>
          <label v-if="writable">
            <span>机器人密钥</span>
            <ElInput
              v-model="newKey"
              autocomplete="new-password"
              type="password"
              placeholder="请输入机器人密钥"
            />
          </label>
          <p v-if="error" role="alert" class="form-error">{{ error }}</p>
          <div class="form-actions" v-if="writable && single">
            <ElButton native-type="submit" class="pr6-button" type="primary" :loading="saving">
              保存
            </ElButton>
          </div>
        </fieldset>
      </form>
    </ElCard>
  </AppPage>
</template>

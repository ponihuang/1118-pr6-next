<script setup lang="ts">
import PermissionButton from '@/shared/ui/PermissionButton.vue'
import AppTable from '@/shared/ui/AppTable.vue'
import AppPage from '@/shared/ui/AppPage.vue'
import { confirmAction } from '@/shared/ui/confirmAction'
import { computed, ref, shallowRef, watch } from 'vue'
import {
  ElCard,
  ElSelect,
  ElOption,
  ElSwitch,
  ElCheckbox,
  ElMessage,
  ElTabs,
  ElTabPane,
} from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faTrashCan } from '@fortawesome/free-solid-svg-icons'
import LoadError from '@/shared/ui/LoadError.vue'
import { useResource } from '@/shared/composables/useResource'
import { useSave } from '@/shared/composables/useSave'
import type { IpRow } from './schema'
import { list, switchState, setEnabled, toggleIp } from './api'
import IpDialog, { type Action } from './components/IpDialog.vue'
const props = defineProps<{ writable: boolean }>()
const tab = ref('list'),
  filter = ref<'0' | '1' | '2'>('2')
const selected = ref<string[]>([])
const action = shallowRef<Action>()
const deleted = computed(() => tab.value === 'deleted')
const { data, loading, error, refresh } = useResource((signal) =>
  list(deleted.value, filter.value, signal),
)
const {
  data: enabled,
  loading: checking,
  error: stateError,
  refresh: readSwitch,
} = useResource(switchState)
const { save, saving, error: saveError } = useSave()
const busy = computed(() => loading.value || saving.value)
const editable = computed(() => props.writable && !deleted.value)
const headers = computed(() => {
  const base = ['IP', '建立者', '操作者']
  if (deleted.value) return ['系统编号', ...base]
  return editable.value ? ['选取', ...base, '状态', '操作'] : [...base, '状态']
})
watch([tab, filter], () => {
  selected.value = []
  saveError.value = ''
  void refresh()
})
function choose(id: string) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((item) => item !== id)
    : [...selected.value, id]
}
function batch() {
  const rows = (data.value ?? []).filter((row) => selected.value.includes(row.id))
  if (!rows.length) {
    ElMessage.error('请选择要删除的资料')
    return
  }
  action.value = { kind: 'batch', rows }
}
async function saved() {
  action.value = undefined
  selected.value = []
  await refresh()
}
async function toggle(row?: IpRow) {
  if (!editable.value || busy.value) return
  if (!row) {
    if (enabled.value === undefined || checking.value || stateError.value) return
    if (
      !(await confirmAction(
        '确定' +
          (enabled.value ? '关闭' : '开启') +
          '白名单限制吗？开启后，只有白名单中已启用的 IP 可以访问。',
        '确认白名单状态',
      ))
    )
      return
    await save(() => setEnabled(!enabled.value), '白名单状态已更新')
    await readSwitch()
  } else {
    await save(() => toggleIp(row), '状态已更新')
    selected.value = []
    await refresh()
  }
}
</script>
<template>
  <AppPage>
    <ElCard class="tab-card ip-card">
      <ElTabs class="page-tab" type="border-card" v-model="tab">
        <ElTabPane label="白名单列表" name="list" :disabled="saving" />
        <ElTabPane label="已删除列表" name="deleted" :disabled="saving" />
      </ElTabs>
      <section>
        <div v-if="!deleted" class="search-box legacy-tools">
          <PermissionButton
            :writable="editable"
            class="add"
            :disabled="busy || !!error"
            @click="action = { kind: 'create', existing: data?.map((row) => row.ip_address) ?? [] }"
          >
            新增
          </PermissionButton>
          <PermissionButton
            :writable="editable"
            type="danger"
            :disabled="busy || !!error"
            @click="batch"
          >
            批次删除
          </PermissionButton>
          <div class="search-group">
            状态
            <ElSelect aria-label="状态筛选" v-model="filter" :disabled="saving">
              <ElOption label="全部" value="2" />
              <ElOption label="开启" value="1" />
              <ElOption label="关闭" value="0" />
            </ElSelect>
          </div>
          <div class="search-group push-end">
            白名单状态
            <ElSwitch
              v-if="!stateError && enabled !== undefined"
              aria-label="白名单总开关"
              :model-value="enabled"
              :disabled="!editable || busy || checking"
              @change="toggle()"
            />
            <span v-else>{{ checking ? '读取中…' : '未知' }}</span>
          </div>
        </div>
        <LoadError v-if="stateError && !deleted" :message="stateError" @retry="readSwitch" />
        <p v-if="saveError" role="alert" class="form-error">{{ saveError }}</p>
        <LoadError v-if="error" :message="error" @retry="saved" />
        <template v-else>
          <div class="table-wrap">
            <AppTable :headers="headers" :empty="!data?.length" :loading="loading">
              <tr v-for="row in data" :key="row.id">
                <td v-if="deleted">{{ row.id }}</td>
                <td v-else-if="editable">
                  <ElCheckbox
                    :model-value="selected.includes(row.id)"
                    @change="choose(row.id)"
                    :disabled="saving"
                    :aria-label="'选取 ' + row.ip_address"
                  />
                </td>
                <td>{{ row.ip_address }}</td>
                <td>{{ row.create_name || '—' }}</td>
                <td>{{ row.edit_name || '-' }}</td>
                <td v-if="!deleted">
                  <span v-if="row.open == null">—</span>
                  <ElSwitch
                    v-else
                    :model-value="row.open"
                    :aria-label="'启用 ' + row.ip_address"
                    :disabled="!editable || saving"
                    @change="toggle(row)"
                  />
                </td>
                <td v-if="editable" class="actions">
                  <button
                    :aria-label="'删除 ' + row.ip_address"
                    :disabled="saving"
                    @click="action = { kind: 'delete', rows: [row] }"
                  >
                    <FontAwesomeIcon :icon="faTrashCan" />
                  </button>
                </td>
              </tr>
            </AppTable>
          </div>
        </template>
      </section>
    </ElCard>
    <IpDialog v-if="action && editable" :action="action" @close="action = undefined" @saved="saved" />
  </AppPage>
</template>
<style scoped lang="scss">
.ip-card :deep(.el-tabs__content) {
  display: none;
}
section {
  padding: 15px;
}
.page-table {
  min-width: 510px;
}
.legacy-tools .push-end {
  margin-right: 12px;
}
.page-table :deep(.el-checkbox) {
  padding-right: 8px;
}
.page-table :deep(th),
.page-table td {
  box-sizing: content-box;
}
section > .table-wrap:first-child {
  padding-top: 10px;
}
.form-error {
  margin-bottom: 10px;
}
</style>

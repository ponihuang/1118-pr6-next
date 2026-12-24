<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import {
  ElButton,
  ElCard,
  ElSelect,
  ElOption,
  ElSwitch,
  ElCheckbox,
  ElMessageBox,
  ElMessage,
  ElTabs,
  ElTabPane,
} from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faTrashCan } from '@fortawesome/free-solid-svg-icons'
import LoadError from '@/shared/ui/LoadError.vue'
import { useResource } from '@/shared/useResource'
import { useSave } from '@/shared/useSave'
import { list, switchState, setEnabled, toggleIp, type IpRow } from './api'
import IpDialog, { type Action } from './IpDialog.vue'
const props = defineProps<{ writable: boolean }>()
const tab = ref('list'),
  filter = ref('2')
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
const columns = computed(() => (deleted.value ? 4 : editable.value ? 6 : 4))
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
    try {
      await ElMessageBox.confirm(
        '确定' +
          (enabled.value ? '关闭' : '开启') +
          '白名单限制吗？开启后，只有白名单中已启用的 IP 可以访问。',
        '确认白名单状态',
        { confirmButtonText: '确定', cancelButtonText: '取消' },
      )
    } catch {
      return
    }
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
  <h2>IP白名单</h2>
  <ElCard class="tab-card ip-card">
    <ElTabs class="page-tab" type="border-card" v-model="tab">
      <ElTabPane label="白名单列表" name="list" :disabled="saving" />
      <ElTabPane label="已删除列表" name="deleted" :disabled="saving" />
    </ElTabs>
    <section>
      <div v-if="!deleted" class="search-box legacy-tools">
        <template v-if="editable">
          <ElButton
            class="pr6-button add"
            :disabled="busy || !!error"
            @click="action = { kind: 'create', existing: data?.map((row) => row.ip_address) ?? [] }"
          >
            新增
          </ElButton>
          <ElButton class="pr6-button" type="danger" :disabled="busy || !!error" @click="batch">
            批次删除
          </ElButton>
        </template>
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
          <table class="page-table">
            <thead>
              <tr>
                <th v-if="deleted">系统编号</th>
                <th v-else-if="editable">选取</th>
                <th>IP</th>
                <th>建立者</th>
                <th>操作者</th>
                <th v-if="!deleted">状态</th>
                <th v-if="editable">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading || !data?.length">
                <td :colspan="columns">{{ loading ? '资料读取中…' : '查无资料' }}</td>
              </tr>
              <tr v-else v-for="row in data" :key="row.id">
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
            </tbody>
          </table>
        </div>
      </template>
    </section>
  </ElCard>
  <IpDialog v-if="action && editable" :action="action" @close="action = undefined" @saved="saved" />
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
.page-table th,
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

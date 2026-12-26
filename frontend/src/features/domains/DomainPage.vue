<script setup lang="ts">
import PermissionButton from '@/shared/ui/PermissionButton.vue'
import FormDialog from '@/shared/ui/FormDialog.vue'
import StatusBadge from '@/shared/ui/StatusBadge.vue'
import AppTable from '@/shared/ui/AppTable.vue'
import AppPage from '@/shared/ui/AppPage.vue'
import { confirmAction } from '@/shared/ui/confirmAction'
import { ref, computed } from 'vue'
import { ElCard, ElInput, ElSelect, ElOption } from 'element-plus'
import { useSave } from '@/shared/composables/useSave'
import { useResource } from '@/shared/composables/useResource'
import { useLocalPage } from '@/shared/composables/useLocalPage'
import ListPager from '@/shared/ui/ListPager.vue'
import LoadError from '@/shared/ui/LoadError.vue'
import { service } from './api'
import { useDomainCheck } from './composables/useDomainCheck'
import { uses, validHost, type Domain, type SystemOption } from './model'
const props = defineProps<{ writable: boolean; systems: SystemOption[] }>()
const { data, loading, error, refresh } = useResource((signal) => service.domains(signal))
const { running, task, checkError, check } = useDomainCheck(refresh)
const system = ref('')
const filtered = computed(() =>
  data.value?.filter((row) => !system.value || row.systemId === system.value),
)
const { page, visible, total } = useLocalPage(filtered)
const { save, saving, error: saveError } = useSave()
const draft = ref<Pick<Domain, 'id' | 'host' | 'systemId' | 'usage'>>()
const title = (id: string) => props.systems.find((s) => s.uuid === id)?.name ?? '—'
function closeDialog() {
  draft.value = undefined
  saveError.value = ''
}
function edit(row?: Domain) {
  saveError.value = ''
  draft.value = {
    id: row?.id ?? '',
    systemId: row?.systemId || system.value,
    host: row?.host ?? '',
    usage: row?.usage ?? '前台',
  }
}
async function submit() {
  if (!draft.value || !props.writable || saving.value) return
  const value = { ...draft.value, host: draft.value.host.trim().toLowerCase() }
  if (!value.systemId) {
    saveError.value = '请选择系统'
    return
  }
  if (!validHost(value.host)) {
    saveError.value = '请填写域名，可包含通配符或端口，不含协议及路径'
    return
  }
  if (await save(() => service.save(value), '保存成功')) {
    draft.value = undefined
    system.value = ''
    page.value = 1
    await refresh()
  }
}
async function configure(row: Domain) {
  if (!props.writable) return
  if (!(await confirmAction('确定为「' + row.host + '」配置证书吗？', '配置证书'))) return
  if (await save(() => service.certificate(row.id), '证书配置已提交')) await refresh()
}
</script>
<template>
  <AppPage>
    <ElCard>
      <div class="search-box">
        <PermissionButton
          :writable="writable"
          class="add"
          :disabled="loading || saving || running"
          @click="edit()"
        >
          新增
        </PermissionButton>
        <div class="search-group">
          系统
          <ElSelect placeholder="全部" v-model="system" aria-label="筛选系统" @change="page = 1">
            <ElOption label="全部" value="" />
            <ElOption v-for="s in systems" :key="s.uuid" :label="s.name" :value="s.uuid" />
          </ElSelect>
        </div>
        <PermissionButton
          :writable="writable"
          class="push-end"
          type="primary"
          :disabled="loading || !data?.length || saving || running"
          @click="writable && !saving && check()"
        >
          {{ running ? '检测中…' : task ? '继续查询进度' : '检测全部域名' }}
        </PermissionButton>
      </div>
      <p v-if="task" role="status" class="notice">
        {{ task.status === 'queued' ? '排队中' : '检测中' }} {{ task.completed }} / {{ task.total }}
      </p>
      <p v-if="checkError" role="alert" class="form-error">{{ checkError }}</p>
      <p v-if="saveError && !draft" role="alert" class="form-error">{{ saveError }}</p>
      <LoadError v-if="error" :message="error" @retry="refresh" />
      <template v-else>
        <div class="table-wrap">
          <AppTable
            class="data"
            :headers="[
              '系统',
              '用途',
              '域名',
              '证书',
              '检测结果',
              '检测时间',
              ...(writable ? ['操作'] : []),
            ]"
            :empty="!visible.length"
            :loading="loading"
            keep-rows
          >
            <tr v-for="item in visible" :key="item.id">
              <td>{{ title(item.systemId) }}</td>
              <td>{{ item.usage }}</td>
              <td>{{ item.host }}</td>
              <td>{{ item.certificate ? '已配置' : '未配置' }}</td>
              <td>
                <StatusBadge
                  variant="label"
                  :tone="item.status === '正常' ? 'ok' : item.status === '异常' ? 'bad' : 'neutral'"
                >
                  {{ item.status }}
                </StatusBadge>
              </td>
              <td>{{ item.checkedAt || '—' }}</td>
              <td v-if="writable" class="actions">
                <button :disabled="saving || loading || running" @click="edit(item)">修改</button>
                <button :disabled="saving || loading || running" @click="configure(item)">
                  配置证书
                </button>
              </td>
            </tr>
          </AppTable>
        </div>
        <ListPager :page="page" :total="total" :loading="loading" @change="page = $event" />
      </template>
    </ElCard>
    <FormDialog
      v-if="draft"
      fixed
      :title="draft.id ? '修改域名' : '新增域名'"
      :error="saveError"
      submit-label="保存"
      @close="closeDialog"
      :saving="saving"
      @submit="submit"
    >
      <tr>
        <td>系统</td>
        <td>
          <ElSelect
            v-model="draft.systemId"
            :disabled="saving"
            aria-label="系统"
            placeholder="请选择系统"
          >
            <ElOption v-for="s in systems" :key="s.uuid" :label="s.name" :value="s.uuid" />
          </ElSelect>
        </td>
      </tr>
      <tr>
        <td>用途</td>
        <td>
          <ElSelect v-model="draft.usage" :disabled="saving" aria-label="用途">
            <ElOption v-for="option in uses" :key="option" :label="option" :value="option" />
          </ElSelect>
        </td>
      </tr>
      <tr>
        <td>域名</td>
        <td>
          <ElInput
            aria-label="域名"
            :disabled="saving"
            v-model="draft.host"
            placeholder="例如 *.example.com 或 admin.example.com:8443"
          />
        </td>
      </tr>
    </FormDialog>
  </AppPage>
</template>
<style scoped>
.page-table.data {
  min-width: 790px;
}
.actions button {
  width: auto;
  min-width: 0;
  height: auto;
  margin: 0 7px;
  line-height: 1.5;
  font-size: 14px;
  text-decoration: underline;
}
</style>

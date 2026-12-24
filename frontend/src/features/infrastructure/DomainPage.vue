<script setup lang="ts">
import { ref, inject, computed } from 'vue'
import { ElCard, ElButton, ElInput, ElSelect, ElOption, ElDialog, ElMessageBox } from 'element-plus'
import { useSave } from '@/shared/useSave'
import { useResource } from '@/shared/useResource'
import { useLocalPage } from '@/shared/useLocalPage'
import ListPager from '@/shared/ui/ListPager.vue'
import LoadError from '@/shared/ui/LoadError.vue'
import { infrastructure, uses, validHost, type Domain, type SystemOption } from './model'
const props = defineProps<{ writable: boolean; systems: SystemOption[] }>()
const service = inject(infrastructure, null)
const { data, loading, error, refresh } = useResource((signal) =>
  service ? service.domains(signal) : Promise.resolve([]),
)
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
  if (!service) {
    saveError.value = '未接入域名管理接口，无法保存'
    return
  }
  if (await save(() => service.save(value), '保存成功')) {
    draft.value = undefined
    system.value = ''
    page.value = 1
    await refresh()
  }
}
async function check() {
  if (!props.writable || !service) return
  if (await save(() => service.check(), '检测完成')) await refresh()
}
async function configure(row: Domain) {
  if (!props.writable || !service) return
  try {
    await ElMessageBox.confirm('确定为「' + row.host + '」配置证书吗？', '配置证书', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  if (await save(() => service.certificate(row.id), '证书配置已提交')) await refresh()
}
</script>
<template>
  <h2>域名管理</h2>
  <ElCard>
    <div class="search-box">
      <ElButton v-if="writable" class="pr6-button add" :disabled="loading || saving" @click="edit()">
        新增
      </ElButton>
      <div class="search-group">
        系统
        <ElSelect placeholder="全部" v-model="system" aria-label="筛选系统" @change="page = 1">
          <ElOption label="全部" value="" />
          <ElOption v-for="s in systems" :key="s.uuid" :label="s.name" :value="s.uuid" />
        </ElSelect>
      </div>
      <ElButton
        v-if="writable"
        class="pr6-button push-end"
        type="primary"
        :disabled="loading || !service || !data?.length || saving"
        @click="check"
      >
        检测全部域名
      </ElButton>
    </div>
    <p v-if="!service" class="notice">
      域名管理接口尚未接入，可预填域名，暂不支持保存、检测或配置证书。
    </p>
    <p v-if="saveError && !draft" role="alert" class="form-error">{{ saveError }}</p>
    <LoadError v-if="error" :message="error" @retry="refresh" />
    <template v-else>
      <div class="table-wrap">
        <table class="page-table data">
          <thead>
            <tr>
              <th>系统</th>
              <th>用途</th>
              <th>域名</th>
              <th>证书</th>
              <th>检测结果</th>
              <th>检测时间</th>
              <th v-if="writable">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!visible.length">
              <td :colspan="writable ? 7 : 6">{{ loading ? '资料读取中…' : '查无资料' }}</td>
            </tr>
            <tr v-for="item in visible" :key="item.id">
              <td>{{ title(item.systemId) }}</td>
              <td>{{ item.usage }}</td>
              <td>{{ item.host }}</td>
              <td>{{ item.certificate ? '已配置' : '未配置' }}</td>
              <td>
                <span
                  class="status-label"
                  :class="{ bad: item.status === '异常', ok: item.status === '正常' }"
                >
                  {{ item.status }}
                </span>
              </td>
              <td>{{ item.checkedAt || '—' }}</td>
              <td v-if="writable" class="actions">
                <button :disabled="saving || loading" @click="edit(item)">修改</button>
                <button :disabled="saving || loading" @click="configure(item)">配置证书</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ListPager :page="page" :total="total" :loading="loading" @change="page = $event" />
    </template>
  </ElCard>
  <ElDialog
    v-if="draft"
    :model-value="true"
    class="form-dialog"
    :title="draft.id ? '修改域名' : '新增域名'"
    width="600px"
    align-center
    :close-on-click-modal="false"
    :show-close="!saving"
    :close-on-press-escape="!saving"
    @close="closeDialog"
  >
    <form @submit.prevent="submit">
      <table class="form-table">
        <tbody>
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
        </tbody>
      </table>
      <p v-if="saveError" role="alert" class="form-error">{{ saveError }}</p>
      <div class="submit-line">
        <ElButton class="pr6-button" native-type="submit" type="primary" :loading="saving">
          {{ service ? '保存' : '检查格式' }}
        </ElButton>
      </div>
    </form>
  </ElDialog>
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

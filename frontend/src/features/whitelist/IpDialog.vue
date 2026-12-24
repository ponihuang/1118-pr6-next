<script setup lang="ts">
import { ref } from 'vue'
import { ElDialog, ElInput, ElButton } from 'element-plus'
import { useSave } from '@/shared/useSave'
import DeleteDialog from '@/shared/ui/DeleteDialog.vue'
import { addIp, removeIps, validIp, type IpRow } from './api'
export type Action = { kind: 'create'; existing: string[] } | { kind: 'delete' | 'batch'; rows: IpRow[] }
const props = defineProps<{ action: Action }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const { saving, save, error } = useSave()
const input = ref('')
const target = props.action
async function submit() {
  if (saving.value || target.kind !== 'create') return
  const ip = input.value.trim()
  if (!validIp(ip)) {
    error.value = '请输入有效的 IP 地址'
    return
  }
  if (target.existing.includes(ip)) {
    error.value = '该 IP 已在白名单中'
    return
  }
  if (await save(() => addIp(ip), '新增成功')) emit('saved')
}
function remove() {
  if (target.kind === 'create' || !target.rows.length) throw new Error('请选择要删除的资料')
  return removeIps(target.rows)
}
</script>
<template>
  <DeleteDialog
    v-if="target.kind !== 'create'"
    :target="target.rows.map((row) => row.ip_address).join('、')"
    :count="target.kind === 'batch' ? target.rows.length : undefined"
    :remove="remove"
    @deleted="emit('saved')"
    @close="emit('close')"
  />
  <ElDialog
    v-else
    :model-value="true"
    class="form-dialog"
    align-center
    draggable
    width="600px"
    title="新增"
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    :show-close="!saving"
    @close="emit('close')"
  >
    <form @submit.prevent="submit">
      <table class="form-table">
        <tbody>
          <tr>
            <td><label for="new-ip">IP</label></td>
            <td><ElInput id="new-ip" v-model="input" placeholder="请输入IP" :disabled="saving" /></td>
          </tr>
        </tbody>
      </table>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="submit-line">
        <ElButton type="primary" class="pr6-button" native-type="submit" :loading="saving">
          送出
        </ElButton>
      </div>
    </form>
  </ElDialog>
</template>

<script setup lang="ts">
import FormDialog from '@/shared/ui/FormDialog.vue'
import { ref } from 'vue'
import { ElInput } from 'element-plus'
import { useSave } from '@/shared/composables/useSave'
import DeleteDialog from '@/shared/ui/DeleteDialog.vue'
import { ipAddress, type IpRow } from '../schema'
import { addIp, removeIps } from '../api'
export type Action = { kind: 'create'; existing: string[] } | { kind: 'delete' | 'batch'; rows: IpRow[] }
const props = defineProps<{ action: Action }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const { saving, save, error } = useSave()
const input = ref('')
const target = props.action
async function submit() {
  if (saving.value || target.kind !== 'create') return
  const ip = input.value.trim()
  if (!ipAddress.safeParse(ip).success) {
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
  <FormDialog
    v-else
    title="新增"
    :error="error"
    @close="emit('close')"
    :saving="saving"
    @submit="submit"
  >
    <tr>
      <td><label for="new-ip">IP</label></td>
      <td><ElInput id="new-ip" v-model="input" placeholder="请输入IP" :disabled="saving" /></td>
    </tr>
  </FormDialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElButton, ElDialog, ElTransfer, ElMessage } from 'element-plus'
import { useSave } from '@/shared/composables/useSave'
import { saveMembers, type GroupKey } from '../api'
import type { Membership } from '../schema'

const props = defineProps<{ group: GroupKey; members: Membership; writable: boolean }>()
const emit = defineEmits<{ saved: [Membership]; close: [] }>()
const selected = ref([...props.members.selected])
const data = computed(() =>
  props.members.people.map((person) => ({
    key: person.uuid,
    label: person.username + ' (' + person.id + ')',
    disabled: !props.writable || saving.value,
  })),
)
const { save, error, saving } = useSave()
async function submit() {
  if (!props.writable) return
  let updated: Awaited<ReturnType<typeof saveMembers>> | undefined
  const ok = await save(async () => {
    updated = await saveMembers(props.group, props.members, selected.value)
  }, '保存成功')
  if (ok && updated) {
    emit('saved', updated.members)
    if (updated.refreshError) ElMessage.warning('成员已保存，未能重新核对名单：' + updated.refreshError)
  }
}
</script>
<template>
  <ElDialog
    :model-value="true"
    align-center
    draggable
    width="600px"
    class="form-dialog member-dialog"
    title="帐号权限管理"
    :close-on-click-modal="false"
    :show-close="!saving"
    :close-on-press-escape="!saving"
    @close="emit('close')"
  >
    <ElTransfer v-model="selected" :data="data" :titles="['尚无权限', '已拥有权限']" />
    <p class="form-error" role="alert" v-if="error">{{ error }}</p>
    <div class="submit-line" v-if="writable">
      <ElButton type="primary" class="pr6-button" :loading="saving" @click="submit">送出</ElButton>
    </div>
  </ElDialog>
</template>

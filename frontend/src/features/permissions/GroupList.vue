<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { ElButton, ElCard, ElDialog, ElInput, ElTooltip } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faPenToSquare, faTrashCan, faEye, faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import { usePagedList } from '@/shared/usePagedList'
import { useSave } from '@/shared/useSave'
import ListPager from '@/shared/ui/ListPager.vue'
import LoadError from '@/shared/ui/LoadError.vue'
import DeleteDialog from '@/shared/ui/DeleteDialog.vue'
import { getGroups, createGroup, deleteGroup } from './api'
import type { Group } from './rules'

defineProps<{ writable: boolean }>()
const router = useRouter()
const { rows, total, page, size, refresh, loading, error } = usePagedList(getGroups)
const creating = ref(false)
const name = ref('')
const deleting = shallowRef<Group | null>(null)
const { save, saving, error: createError } = useSave()
function start() {
  name.value = ''
  createError.value = ''
  creating.value = true
}
async function submit() {
  if (!name.value.trim()) {
    createError.value = '请输入群组名称'
    return
  }
  if (await save(() => createGroup(name.value), '新增成功')) {
    creating.value = false
    await refresh(1)
  }
}
function remove() {
  if (!deleting.value) throw new Error('No deletion target')
  return deleteGroup(deleting.value.id)
}
function open({ name, uuid }: Group) {
  void router.push({ path: '/page_setup_content', query: { uuid, name } })
}
function deleted() {
  deleting.value = null
  void refresh()
}
</script>
<template>
  <h2>权限管理</h2>
  <ElCard>
    <div class="tools" v-if="writable">
      <ElButton class="pr6-button add" :disabled="loading" @click="start">新增</ElButton>
      <ElTooltip content="请设置管理员可以浏览的权限" placement="top">
        <FontAwesomeIcon :icon="faCircleInfo" tabindex="0" aria-label="权限说明" />
      </ElTooltip>
    </div>
    <LoadError v-if="error" :message="error" @retry="refresh()" />
    <template v-else>
      <table class="page-table groups" :aria-busy="loading">
        <thead>
          <tr>
            <th>群组名称</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading || !rows.length">
            <td colspan="2">{{ loading ? '资料读取中…' : '查无资料' }}</td>
          </tr>
          <tr v-else v-for="group in rows" :key="group.uuid">
            <td>{{ group.name }}</td>
            <td class="actions">
              <button
                :aria-label="(writable ? '修改 ' : '查看 ') + group.name"
                :title="writable ? '修改' : '查看'"
                @click="open(group)"
              >
                <FontAwesomeIcon :icon="writable ? faPenToSquare : faEye" />
              </button>
              <button
                v-if="writable"
                title="删除"
                :aria-label="'删除 ' + group.name"
                @click="deleting = group"
              >
                <FontAwesomeIcon :icon="faTrashCan" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <ListPager :size="size" :total="total" :page="page" :loading="loading" @change="refresh" />
    </template>
  </ElCard>
  <ElDialog
    v-if="writable"
    v-model="creating"
    class="form-dialog"
    title="新增"
    align-center
    draggable
    width="600px"
    destroy-on-close
    :close-on-click-modal="false"
    :show-close="!saving"
    :close-on-press-escape="!saving"
  >
    <form @submit.prevent="submit">
      <table class="form-table">
        <tbody>
          <tr>
            <td><label for="group-name">群组名称</label></td>
            <td>
              <ElInput v-model="name" id="group-name" :disabled="saving" placeholder="请输入群组名称" />
            </td>
          </tr>
        </tbody>
      </table>
      <p class="form-error" role="alert" v-if="createError">{{ createError }}</p>
      <div class="submit-line">
        <ElButton class="pr6-button" type="primary" native-type="submit" :loading="saving">
          送出
        </ElButton>
      </div>
    </form>
  </ElDialog>
  <DeleteDialog
    v-if="writable && deleting"
    :target="'群组「' + deleting.name + '」'"
    :remove="remove"
    @close="deleting = null"
    @deleted="deleted"
  />
</template>

import { computed, onMounted, onScopeDispose, ref, shallowRef } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useSave } from '@/shared/useSave'
import { errorText } from '@/shared/api/client'
import { type GroupKey, groupInfo, savePermissions } from './api'
import { type Membership, type PermissionTree, type Level, changeLevel } from './rules'

export function usePermissionEditor(target: GroupKey) {
  const group = shallowRef(target)
  const members = shallowRef<Membership | null>(null)
  const tree = shallowRef<PermissionTree>([])
  const tab = ref(0)
  const error = ref('')
  const loading = ref(false)
  const baseline = ref('')
  const { saving, save, error: saveError } = useSave()
  const dirty = computed(() => !!baseline.value && JSON.stringify(tree.value) !== baseline.value)
  const controller = new AbortController()

  async function load() {
    if (loading.value) return
    if (!target.uuid) {
      error.value = '缺少群组编号，请从权限管理重新进入'
      return
    }
    loading.value = true
    error.value = ''
    try {
      const data = await groupInfo(target, controller.signal)
      if (controller.signal.aborted) return
      group.value = { uuid: target.uuid, name: data.name }
      tree.value = data.tree
      members.value = data.members
      baseline.value = JSON.stringify(data.tree)
    } catch (e) {
      if (!controller.signal.aborted) error.value = errorText(e)
    } finally {
      loading.value = false
    }
  }

  function setLevel(section: number, level: Level, child?: number) {
    if (saving.value) return
    tree.value = tree.value.map((system, i) =>
      i !== tab.value
        ? system
        : {
            ...system,
            children: system.children.map((row, j) =>
              j === section ? changeLevel(row, level, child) : row,
            ),
          },
    )
    saveError.value = ''
  }

  async function submit() {
    if (!dirty.value) return
    const snapshot = tree.value
    if (await save(() => savePermissions(target.uuid, snapshot), '保存成功'))
      baseline.value = JSON.stringify(snapshot)
  }

  async function confirmLeave() {
    if (saving.value) return false
    if (!dirty.value) return true
    try {
      await ElMessageBox.confirm('权限变更尚未保存，确定离开吗？', '提示', {
        confirmButtonText: '离开',
        cancelButtonText: '取消',
      })
      return true
    } catch {
      return false
    }
  }
  function beforeUnload(event: BeforeUnloadEvent) {
    if (dirty.value) {
      event.preventDefault()
      event.returnValue = true
    }
  }
  onBeforeRouteLeave(confirmLeave)
  onBeforeRouteUpdate(confirmLeave)
  onMounted(() => {
    void load()
    window.addEventListener('beforeunload', beforeUnload)
  })
  onScopeDispose(() => {
    controller.abort()
    window.removeEventListener('beforeunload', beforeUnload)
  })
  return { group, load, loading, error, members, tree, tab, setLevel, submit, saveError, saving, dirty }
}

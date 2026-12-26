import { computed, ref, watch, type Ref } from 'vue'
import { pageSize } from '../api/page'
// 舊 API 回傳完整陣列時才在前端切頁。
export function useLocalPage<T>(rows: Readonly<Ref<readonly T[] | undefined>>) {
  const page = ref(1)
  const total = computed(() => rows.value?.length ?? 0)
  watch(total, (count) => {
    page.value = Math.min(page.value, Math.max(1, Math.ceil(count / pageSize)))
  })
  const visible = computed(
    () => rows.value?.slice((page.value - 1) * pageSize, page.value * pageSize) ?? [],
  )
  return { page, total, visible }
}

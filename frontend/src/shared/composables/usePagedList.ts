import { onMounted, onScopeDispose, ref, shallowRef } from 'vue'
import { type Page, pageSize } from '../api/page'
import { errorText } from '../api/client'

export function usePagedList<T>(
  load: (page: number, signal: AbortSignal, size: number) => Promise<Page<T>>,
  initialSize = pageSize,
) {
  const size = ref(initialSize)
  const rows = shallowRef<T[]>([])
  const page = ref(1)
  const total = ref(0)
  const loading = ref(false)
  const error = ref('')
  let controller: AbortController | undefined
  async function refresh(next = page.value, nextSize = size.value) {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    error.value = ''
    loading.value = true
    try {
      const result = await load(next, signal, nextSize)
      if (signal.aborted) return
      const last = Math.max(1, Math.ceil(result.total / nextSize))
      // 刪除當頁最後一筆後回到仍有資料的頁碼。
      if (next > last) return await refresh(last, nextSize)
      size.value = nextSize
      page.value = next
      rows.value = result.rows
      total.value = result.total
    } catch (e) {
      if (!signal.aborted) error.value = errorText(e)
    } finally {
      if (!signal.aborted) loading.value = false
    }
  }
  onMounted(() => refresh())
  onScopeDispose(() => controller?.abort())
  return { rows, page, size, total, loading, error, refresh }
}

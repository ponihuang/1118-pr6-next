import { onMounted, onScopeDispose, ref, shallowRef } from 'vue'
import { errorText } from '../api/client'

// 單一讀取來源，背景刷新失敗時保留上次成功資料，畫面自行標示。
export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const data = shallowRef<T>()
  const loading = ref(false)
  const error = ref('')
  let controller: AbortController | undefined
  let disposed = false
  async function refresh() {
    if (disposed) return
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    loading.value = true
    error.value = ''
    try {
      const result = await load(signal)
      if (!signal.aborted) data.value = result
    } catch (e) {
      if (!signal.aborted) error.value = errorText(e)
    } finally {
      if (!signal.aborted) loading.value = false
    }
  }
  onMounted(refresh)
  onScopeDispose(() => {
    disposed = true
    controller?.abort()
  })
  return { data, loading, error, refresh }
}

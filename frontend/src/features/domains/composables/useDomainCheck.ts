import { onScopeDispose, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ApiError, errorText } from '@/shared/api/client'
import { service } from '../api'
import type { DomainCheck } from '../model'

const pollInterval = 1000
const maxPolls = 120

export function useDomainCheck(refresh: () => Promise<void>) {
  const running = ref(false)
  const task = ref<DomainCheck>()
  const checkError = ref('')
  const controller = new AbortController()
  const { signal } = controller
  let timer: ReturnType<typeof setTimeout> | undefined
  let polls = 0

  async function next() {
    try {
      const result = task.value
        ? await service.progress(task.value.id, signal)
        : await service.check(signal)
      if (signal.aborted) return
      if (result.status === 'succeeded' || result.status === 'failed') {
        task.value = undefined
        if (result.status === 'succeeded') {
          ElMessage.success('检测完成')
          await refresh()
        } else {
          checkError.value = '域名检测失败，请重新检测'
        }
      } else {
        task.value = result
        if (++polls <= maxPolls) {
          timer = setTimeout(next, pollInterval)
          return
        }
        checkError.value = '检测仍在进行，已暂停自动查询'
      }
    } catch (e) {
      if (signal.aborted) return
      // 一般讀取失敗時保留任務編號，只有已不存在的任務才允許重新排程。
      if (e instanceof ApiError && (e.status === 404 || e.status === 410)) task.value = undefined
      checkError.value = errorText(e)
    }
    running.value = false
  }
  function check() {
    if (running.value || signal.aborted) return
    polls = 0
    running.value = true
    checkError.value = ''
    void next()
  }
  onScopeDispose(() => {
    clearTimeout(timer)
    controller.abort()
  })
  return { running, task, checkError, check }
}

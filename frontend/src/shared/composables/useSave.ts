import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { errorText } from '../api/client'

export function useSave() {
  const saving = ref(false)
  const error = ref('')
  async function save(action: () => Promise<void>, success: string) {
    if (saving.value) return false
    saving.value = true
    error.value = ''
    try {
      await action()
      ElMessage.success(success)
      return true
    } catch (e) {
      error.value = errorText(e)
      return false
    } finally {
      saving.value = false
    }
  }
  return { save, saving, error }
}

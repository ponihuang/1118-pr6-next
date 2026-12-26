import { ElMessageBox } from 'element-plus'

export async function confirmAction(message: string, title: string, confirmButtonText = '确定') {
  try {
    await ElMessageBox.confirm(message, title, { confirmButtonText, cancelButtonText: '取消' })
    return true
  } catch {
    return false
  }
}

<script setup lang="ts">
import { onMounted, onScopeDispose, ref, inject } from 'vue'
import { ElDialog } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faQrcode } from '@fortawesome/free-solid-svg-icons'
import { errorText } from '@/shared/api/client'
import { getOwnQr } from '../api'
import { bindingService } from '../binding'
import type { Account } from '../model'
const props = defineProps<{ account: Account; page: number; size: number }>()
const emit = defineEmits<{ close: [] }>()
const service = inject(bindingService, null)
const source = ref('')
const error = ref('')
const controller = new AbortController()
onMounted(async () => {
  if (service?.masked) return
  try {
    const result = await getOwnQr(props.account, props.page, controller.signal, props.size)
    if (!controller.signal.aborted) source.value = result
  } catch (e) {
    if (!controller.signal.aborted) error.value = errorText(e)
  }
})
onScopeDispose(() => {
  controller.abort()
  source.value = ''
})
</script>
<template>
  <ElDialog :model-value="true" title="绑定OTP" width="232px" @close="emit('close')">
    <div v-if="service?.masked" class="masked">
      <FontAwesomeIcon :icon="faQrcode" />
      <p>预览已隐藏二维码</p>
    </div>
    <img
      v-else-if="source"
      :src="source"
      alt="本人绑定二维码"
      style="width: 100%"
      referrerpolicy="no-referrer"
      @error="error = '无法读取二维码'"
    />
    <p v-else-if="!error">读取中…</p>
    <p v-if="error" role="alert" class="form-error">{{ error }}</p>
  </ElDialog>
</template>
<style scoped>
p {
  margin: 10px 0;
}
.masked {
  text-align: center;
  margin: 18px auto;
  color: #555;
}
.masked svg {
  font-size: 96px;
  opacity: 0.35;
}
</style>

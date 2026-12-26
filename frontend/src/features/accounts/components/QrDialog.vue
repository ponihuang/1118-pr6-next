<script setup lang="ts">
import { computed, inject, onScopeDispose, ref } from 'vue'
import { ElButton, ElDialog, ElInput, ElMessage } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faQrcode } from '@fortawesome/free-solid-svg-icons'
import { ApiError, errorText } from '@/shared/api/client'
import FormDialog from '@/shared/ui/FormDialog.vue'
import { beginEnrollment, confirmEnrollment, getOwnQr } from '../api'
import { bindingService } from '../binding'
import type { Account } from '../model'
import { otpCode } from '../schema'

const props = defineProps<{ account: Account }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const service = inject(bindingService, null)
const title = computed(() => (props.account.otpBound ? '重新绑定OTP' : '绑定OTP'))
const password = ref('')
const currentOtp = ref('')
const otp = ref('')
const pending = ref<{ id: string; image: string; expiresAt: number }>()
const saving = ref(false)
const error = ref('')
const controller = new AbortController()
let timer: number | undefined

function reset(message = '') {
  window.clearTimeout(timer)
  pending.value = undefined
  password.value = currentOtp.value = otp.value = ''
  error.value = message
}
function expire() {
  reset('二维码已过期，请重新验证身份')
}
async function submit() {
  if (saving.value || service?.masked) return
  const { signal } = controller
  const active = pending.value
  error.value = ''
  saving.value = true
  try {
    if (!active) {
      if (!password.value || (props.account.otpBound && !otpCode.safeParse(currentOtp.value).success)) {
        error.value = props.account.otpBound ? '请输入密码和六位原验证码' : '请输入当前密码'
        return
      }
      const result = await beginEnrollment(
        password.value,
        props.account.otpBound ? currentOtp.value : undefined,
        signal,
      )
      password.value = currentOtp.value = ''
      if (signal.aborted) return
      const image = await getOwnQr(result.id, signal)
      if (signal.aborted) return
      const expiresAt = Date.parse(result.expiresAt)
      const remaining = expiresAt - Date.now()
      if (remaining <= 0) return expire()
      pending.value = { id: result.id, image, expiresAt }
      timer = window.setTimeout(expire, remaining)
      return
    }
    if (active.expiresAt <= Date.now()) return expire()
    if (!otpCode.safeParse(otp.value).success) {
      error.value = '请输入六位新验证码'
      return
    }
    await confirmEnrollment(active.id, otp.value, signal)
    if (signal.aborted) return
    reset()
    ElMessage.success('绑定成功')
    emit('saved')
  } catch (e) {
    if (!signal.aborted) {
      password.value = currentOtp.value = otp.value = ''
      if (e instanceof ApiError && e.status === 410) return reset(e.message)
      error.value = errorText(e)
    }
  } finally {
    saving.value = false
  }
}
onScopeDispose(() => {
  controller.abort()
  reset()
})
</script>
<template>
  <ElDialog
    v-if="service?.masked"
    :model-value="true"
    :title="title"
    width="232px"
    @close="emit('close')"
  >
    <div class="masked">
      <FontAwesomeIcon :icon="faQrcode" />
      <p>预览已隐藏二维码</p>
    </div>
  </ElDialog>
  <FormDialog
    v-else
    :title="title"
    :saving="saving"
    :error="error"
    :submit-label="pending ? '确认绑定' : '获取二维码'"
    @close="emit('close')"
    @submit="submit"
  >
    <tr>
      <td>管理员帐号</td>
      <td>{{ account.username }}</td>
    </tr>
    <tr v-if="account.otpBound"><td colspan="2">确认绑定成功前，原验证器仍然有效。</td></tr>
    <template v-if="!pending">
      <tr>
        <td>当前密码</td>
        <td>
          <ElInput
            aria-label="当前密码"
            v-model="password"
            :disabled="saving"
            type="password"
            autocomplete="current-password"
          />
        </td>
      </tr>
      <tr v-if="account.otpBound">
        <td>原验证码</td>
        <td>
          <ElInput
            aria-label="原验证码"
            v-model="currentOtp"
            :disabled="saving"
            maxlength="6"
            inputmode="numeric"
            autocomplete="off"
          />
        </td>
      </tr>
    </template>
    <template v-else>
      <tr>
        <td>验证器扫码</td>
        <td>
          <img
            :src="pending.image"
            alt="本人绑定二维码"
            referrerpolicy="no-referrer"
            @error="reset('无法读取二维码，请重新验证身份')"
          />
          <ElButton :disabled="saving" link type="primary" @click="reset()">重新获取</ElButton>
        </td>
      </tr>
      <tr>
        <td>新验证码</td>
        <td>
          <ElInput
            aria-label="新验证码"
            v-model="otp"
            :disabled="saving"
            maxlength="6"
            inputmode="numeric"
            autocomplete="one-time-code"
          />
        </td>
      </tr>
    </template>
  </FormDialog>
</template>
<style scoped>
img {
  display: block;
  width: 190px;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
}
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

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElInput, ElButton } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faUser, faLocationDot, faLock, faG } from '@fortawesome/free-solid-svg-icons'
import { useResource } from '@/shared/composables/useResource'
import { errorText } from '@/shared/api/client'
import { sourceIp, signIn } from './api'
import LoadError from '@/shared/ui/LoadError.vue'
const { data: ip, loading, error: ipError, refresh } = useResource(sourceIp)
const router = useRouter()
const username = ref(''),
  password = ref(''),
  otp = ref(''),
  error = ref('')
const busy = ref(false)
async function submit() {
  if (busy.value || !ip.value || ipError.value) return
  if (!username.value.trim() || !password.value) {
    error.value = '请输入帐号和密码'
    return
  }
  busy.value = true
  error.value = ''
  try {
    const forced = await signIn(username.value.trim(), password.value, otp.value.trim(), ip.value)
    password.value = ''
    await router.replace(forced ? '/change_password' : '/')
  } catch (e) {
    error.value = errorText(e)
  } finally {
    otp.value = ''
    busy.value = false
  }
}
</script>
<template>
  <main class="login-page">
    <form @submit.prevent="submit">
      <h1>PR6 管理后台</h1>
      <ElInput
        readonly
        :model-value="ip"
        aria-label="来源 IP"
        :placeholder="loading ? '读取来源 IP…' : '来源 IP'"
      >
        <template #prefix><FontAwesomeIcon :icon="faLocationDot" /></template>
      </ElInput>
      <ElInput
        v-model="username"
        :disabled="busy"
        aria-label="帐号"
        placeholder="帐号"
        autocomplete="username"
        autofocus
      >
        <template #prefix><FontAwesomeIcon :icon="faUser" /></template>
      </ElInput>
      <ElInput
        v-model="password"
        :disabled="busy"
        type="password"
        aria-label="密码"
        placeholder="密码"
        autocomplete="current-password"
      >
        <template #prefix><FontAwesomeIcon :icon="faLock" /></template>
      </ElInput>
      <ElInput
        v-model="otp"
        :disabled="busy"
        aria-label="OTP"
        placeholder="OTP"
        inputmode="numeric"
        autocomplete="one-time-code"
      >
        <template #prefix><FontAwesomeIcon :icon="faG" /></template>
      </ElInput>
      <LoadError v-if="ipError" :message="ipError" @retry="refresh" />
      <p v-else-if="error" role="alert">{{ error }}</p>
      <ElButton
        class="pr6-button"
        type="primary"
        native-type="submit"
        :disabled="loading || !ip || !!ipError"
        :loading="busy"
      >
        登入
      </ElButton>
    </form>
  </main>
</template>
<style scoped lang="scss">
.login-page {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 16px;
}
form {
  display: grid;
  gap: 18px;
  padding: 32px min(8vw, 40px);
  width: min(480px, 100%);
  min-width: 0;
  box-shadow: 0 0 15px rgb(0 0 0 / 30%);
  border-radius: 4px;
}
h1 {
  font-size: 26px;
  text-align: center;
  font-weight: 400;
  margin: 16px 0 -2px;
}
:deep(.el-input__wrapper) {
  height: 42px;
  background: rgb(0 0 0 / 35%);
  box-shadow: none;
}
:deep(.el-input__wrapper:hover) {
  box-shadow: inset 0 0 0 1px var(--el-color-primary);
}
:deep(.el-input__inner) {
  color: white;
}
button.pr6-button {
  justify-self: center;
  width: 80px;
  margin: 8px 0;
  background: transparent;
  border-color: var(--el-border-color);
}
button.pr6-button:not(:disabled):hover {
  margin: 6px 0;
  height: 36px;
  width: 90px;
  font-size: 16px;
}
[role='alert'] {
  color: #ffd4c7;
  line-height: 1.5;
}
</style>

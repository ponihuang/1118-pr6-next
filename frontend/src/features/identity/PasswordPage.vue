<script setup lang="ts">
import AppPage from '@/shared/ui/AppPage.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElCard, ElInput, ElButton, ElTooltip } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import { useSave } from '@/shared/composables/useSave'
import { changePassword, changeSuperPassword } from './api'
const props = defineProps<{ writable: boolean; superMode?: boolean; forced?: boolean }>()
const { saving, save, error } = useSave()
const router = useRouter()
const current = ref(''),
  prior = ref(''),
  next = ref(''),
  confirmation = ref('')
async function submit() {
  if (!props.writable || saving.value) return
  if (!current.value || !next.value || !(props.superMode ? prior.value : confirmation.value)) {
    error.value = '请填写所有密码字段'
    return
  }
  if (!props.superMode && next.value !== confirmation.value) {
    error.value = '新密码与确认新密码不符'
    return
  }
  const ok = await save(
    () =>
      props.superMode
        ? changeSuperPassword(current.value, prior.value, next.value)
        : changePassword(current.value, next.value),
    '修改成功',
  )
  if (ok) {
    current.value = prior.value = next.value = confirmation.value = ''
    if (props.forced) await router.replace('/')
  }
}
</script>
<template>
  <AppPage>
    <ElCard>
      <p class="notice" role="status" v-if="forced">请先修改密码，完成后才能使用其他功能。</p>
      <form class="page-form" @submit.prevent="submit">
        <fieldset :disabled="saving || !writable">
          <label>
            <span>{{ superMode ? '管理者密码' : '旧密码' }}</span>
            <ElInput
              v-model="current"
              type="password"
              autocomplete="current-password"
              :placeholder="superMode ? '请输入管理者密码' : '请输入旧密码'"
            />
          </label>
          <label v-if="superMode">
            <span>超级密码</span>
            <ElInput v-model="prior" type="password" autocomplete="off" placeholder="请输入超级密码" />
          </label>
          <label>
            <span>{{ superMode ? '新超级密码' : '新密码' }}</span>
            <div class="new-password">
              <ElInput
                v-model="next"
                type="password"
                autocomplete="new-password"
                :placeholder="superMode ? '请输入新超级密码' : '请输入新密码'"
              />
              <ElTooltip
                v-if="!superMode"
                content="新密码至少六码且不能含有特殊字元或空格，至少需要包含一个英文和数字"
                placement="top"
              >
                <FontAwesomeIcon :icon="faCircleInfo" tabindex="0" aria-label="密码规则" />
              </ElTooltip>
            </div>
          </label>
          <label v-if="!superMode">
            <span>确认新密码</span>
            <ElInput
              v-model="confirmation"
              type="password"
              autocomplete="new-password"
              placeholder="请输入确认新密码"
            />
          </label>
          <p v-if="error" role="alert" class="form-error">{{ error }}</p>
          <div class="form-actions" v-if="writable">
            <ElButton type="primary" native-type="submit" class="pr6-button" :loading="saving">
              保存
            </ElButton>
          </div>
        </fieldset>
      </form>
    </ElCard>
  </AppPage>
</template>
<style scoped>
.new-password {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import { ElDialog, ElButton, ElInput, ElSelect, ElOption } from 'element-plus'
import { useSave } from '@/shared/useSave'
import { createAccount, updateAccount } from './api'
import type { Account, CreateAccount } from './model'

const props = defineProps<{ account: Account | null; operatorLevel: string }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const { error, saving, save } = useSave()
const current = props.account
const allowAdmin = ['99', '999', '9999'].includes(props.operatorLevel)
const username = ref('')
const password = ref('')
const name = ref(current?.name ?? '')
const level = ref<CreateAccount['level']>(allowAdmin ? '99' : '0')
const active = ref(current?.active ?? null)
const otp = ref(current?.otp ?? null)
const robot = ref(current ? current.robot : false)
async function submit() {
  if (saving.value) return
  if (!name.value.trim() || (!current && (!username.value.trim() || !password.value.trim()))) {
    error.value = '请填写所有必填字段'
    return
  }
  const isRobot = robot.value
  if (isRobot === null) {
    error.value = '帐号状态异常，请刷新后重试'
    return
  }
  if (current) {
    const enabled = active.value
    const verify = otp.value
    if (enabled === null || verify === null) {
      error.value = '帐号状态异常，请刷新后重试'
      return
    }
    const input = { id: current.id, name: name.value, active: enabled, otp: verify, robot: isRobot }
    if (await save(() => updateAccount(input), '修改成功')) emit('saved')
  } else {
    if (!allowAdmin && level.value === '99') {
      error.value = '不能分配此等级'
      return
    }
    const input = {
      username: username.value,
      password: password.value,
      name: name.value,
      level: level.value,
      robot: isRobot,
    }
    if (await save(() => createAccount(input), '新增成功')) {
      password.value = ''
      emit('saved')
    }
  }
}
</script>

<template>
  <ElDialog
    class="form-dialog"
    :model-value="true"
    :title="current ? '修改' : '新增'"
    width="600px"
    draggable
    align-center
    :close-on-click-modal="false"
    :show-close="!saving"
    :close-on-press-escape="!saving"
    @close="emit('close')"
  >
    <form @submit.prevent="submit">
      <table class="form-table">
        <tbody>
          <tr v-if="!current">
            <td><label for="username">管理员帐号</label></td>
            <td>
              <ElInput
                id="username"
                v-model="username"
                :disabled="saving"
                placeholder="请输入管理员帐号"
                autocomplete="off"
              />
            </td>
          </tr>
          <tr v-if="!current">
            <td><label for="password">管理员密码</label></td>
            <td>
              <ElInput
                id="password"
                v-model="password"
                type="password"
                autocomplete="new-password"
                placeholder="请输入管理员密码"
                :disabled="saving"
              />
            </td>
          </tr>
          <tr>
            <td><label for="nickname">管理员昵称</label></td>
            <td>
              <ElInput id="nickname" v-model="name" placeholder="请输入管理员昵称" :disabled="saving" />
            </td>
          </tr>
          <tr v-if="!current">
            <td>权限</td>
            <td>
              <ElSelect aria-label="权限" v-model="level" :disabled="saving">
                <ElOption v-if="allowAdmin" label="一般管理员" value="99" />
                <ElOption label="子帐号" value="0" />
              </ElSelect>
            </td>
          </tr>
          <template v-if="current">
            <tr>
              <td>启用状态</td>
              <td>
                <ElSelect aria-label="启用状态" v-model="active" :disabled="saving">
                  <ElOption label="停用" :value="false" />
                  <ElOption label="启用" :value="true" />
                </ElSelect>
              </td>
            </tr>
            <tr>
              <td>OTP启用状态</td>
              <td>
                <ElSelect aria-label="OTP启用状态" v-model="otp" :disabled="saving">
                  <ElOption label="停用" :value="false" />
                  <ElOption label="启用" :value="true" />
                </ElSelect>
              </td>
            </tr>
          </template>
          <tr>
            <td>机器人帐号</td>
            <td>
              <ElSelect aria-label="机器人帐号" v-model="robot" :disabled="saving">
                <ElOption label="否" :value="false" />
                <ElOption label="是" :value="true" />
              </ElSelect>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="error" role="alert" class="form-error">{{ error }}</p>
      <div class="submit-line">
        <ElButton native-type="submit" type="primary" class="pr6-button" :loading="saving">
          送出
        </ElButton>
      </div>
    </form>
  </ElDialog>
</template>

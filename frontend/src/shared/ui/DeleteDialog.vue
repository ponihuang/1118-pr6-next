<script setup lang="ts">
import { ref } from 'vue'
import { ElDialog, ElButton, ElIcon, ElInput } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'
import { useSave } from '../composables/useSave'

const props = defineProps<{ target: string; count?: number; remove: () => Promise<void> }>()
const emit = defineEmits<{ close: []; deleted: [] }>()
const { save, error, saving } = useSave()
const confirmation = ref('')
async function submit() {
  if (saving.value || (props.count !== undefined && confirmation.value !== 'Delete')) return
  if (await save(props.remove, '删除成功')) emit('deleted')
}
</script>
<template>
  <ElDialog
    title="提示"
    :model-value="true"
    width="400px"
    align-center
    draggable
    :show-close="!saving"
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    @close="emit('close')"
  >
    <form @submit.prevent="submit">
      <div class="confirm-text" :title="target">
        <ElIcon><WarningFilled /></ElIcon>
        <span v-if="count === undefined">是否删除 ?</span>
        <div v-else>
          <label for="confirm-delete">
            将删除
            <b>{{ count }}笔数据</b>
            ，请输入关键字 Delete，才能执行批次删除。
          </label>
          <ElInput id="confirm-delete" v-model="confirmation" :disabled="saving" autocomplete="off" />
        </div>
      </div>
      <p v-if="error" role="alert" class="form-error">{{ error }}</p>
      <div class="submit-line">
        <ElButton
          class="pr6-button"
          type="primary"
          native-type="submit"
          :aria-description="target"
          :disabled="count !== undefined && confirmation !== 'Delete'"
          :loading="saving"
        >
          送出
        </ElButton>
      </div>
    </form>
  </ElDialog>
</template>
<style scoped>
.confirm-text {
  display: flex;
  align-items: center;
  min-height: 40px;
  line-height: 1.5;
}
.el-icon {
  flex: none;
  margin-right: 10px;
  font-size: 24px;
  color: #e6a23c;
}
b {
  color: red;
}
.el-input {
  margin-bottom: 18px;
}
.submit-line {
  margin-top: 8px;
  padding: 0;
}
</style>

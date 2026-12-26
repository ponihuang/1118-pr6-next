<script setup lang="ts">
import { ElButton, ElDialog } from 'element-plus'

defineProps<{ title: string; saving: boolean; error: string; submitLabel?: string; fixed?: boolean }>()
const emit = defineEmits<{ submit: []; close: [] }>()
</script>

<template>
  <ElDialog
    class="form-dialog"
    :model-value="true"
    :title="title"
    width="600px"
    align-center
    :draggable="!fixed"
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    :show-close="!saving"
    @close="emit('close')"
  >
    <form @submit.prevent="!saving && emit('submit')">
      <table class="form-table">
        <tbody><slot /></tbody>
      </table>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="submit-line">
        <ElButton native-type="submit" type="primary" class="pr6-button" :loading="saving">
          {{ submitLabel ?? '送出' }}
        </ElButton>
      </div>
    </form>
  </ElDialog>
</template>

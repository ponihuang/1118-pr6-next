<script setup lang="ts">
import { ElButton, type ButtonProps } from 'element-plus'
defineProps<{
  writable: boolean
  disabled?: boolean
  loading?: boolean
  type?: ButtonProps['type']
}>()
</script>

<template>
  <ElButton
    v-if="writable"
    class="pr6-button"
    :disabled="disabled || loading"
    :loading="loading"
    :type="type"
  >
    <slot />
  </ElButton>
</template>

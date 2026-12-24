<script setup lang="ts">
import { ElButton } from 'element-plus'
defineProps<{ message: string }>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <div role="alert" class="load-error">
    {{ message }}
    <ElButton @click="$emit('retry')">重试</ElButton>
  </div>
</template>

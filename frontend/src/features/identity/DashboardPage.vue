<script setup lang="ts">
import { ElCard } from 'element-plus'
import { useResource } from '@/shared/useResource'
import LoadError from '@/shared/ui/LoadError.vue'
import { dashboard } from './api'
defineProps<{ writable: boolean }>()
const { data, loading, error, refresh } = useResource(dashboard)
</script>
<template>
  <h2>首页</h2>
  <ElCard :aria-busy="loading">
    <p>您好，欢迎使用。</p>
    <p>请直接选择左侧选单，开始功能。</p>
    <LoadError v-if="error" :message="error" @retry="refresh" />
    <p v-else-if="data" role="alert">{{ data }}</p>
  </ElCard>
</template>
<style scoped>
p[role='alert'] {
  background: #e85656;
  width: min(320px, 100%);
  text-align: center;
  border-radius: 5px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

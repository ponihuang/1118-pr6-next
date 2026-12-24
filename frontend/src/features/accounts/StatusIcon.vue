<script setup lang="ts">
import { CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue'
import { ElIcon } from 'element-plus'
defineProps<{ value: boolean | null; kind?: 'robot' }>()
</script>
<template>
  <span v-if="value === null" title="状态未知">—</span>
  <ElIcon
    v-else
    class="status-icon"
    :class="{ positive: value }"
    role="img"
    :aria-label="kind === 'robot' ? (value ? '是' : '否') : value ? '启用' : '停用'"
  >
    <CircleCheckFilled v-if="value" />
    <CircleCloseFilled v-else />
  </ElIcon>
</template>
<style scoped>
.status-icon {
  font-size: 30px;
  color: var(--el-color-danger);
}
.status-icon svg {
  margin: 0 3px;
}
.positive {
  color: var(--el-color-success);
}
</style>

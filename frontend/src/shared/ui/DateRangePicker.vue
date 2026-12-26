<script setup lang="ts">
import { ElDatePicker } from 'element-plus'
defineProps<{ label: string; mobile: boolean }>()
const dates = defineModel<[string, string] | null>({ required: true })
</script>
<template>
  <div class="search-group date-group">
    <span>{{ label }}</span>
    <ElDatePicker
      v-model="dates"
      type="daterange"
      :single-panel="mobile"
      range-separator="到"
      start-placeholder="请输入开始日期"
      end-placeholder="请输入结束日期"
      format="YYYY-MM-DD"
      value-format="YYYY-MM-DD"
      popper-class="date-range-panel"
    />
  </div>
</template>
<style scoped lang="scss">
.date-group {
  max-width: 100%;
  flex-wrap: wrap;
  :deep(.el-date-editor) {
    width: 360px;
    max-width: 100%;
    background-color: rgb(0 0 0 / 20%);
    box-shadow: none;
    &:hover,
    &.is-active {
      box-shadow: 0 0 0 1px var(--el-color-primary) inset;
    }
    i,
    .el-range-input,
    .el-range-separator {
      color: white;
    }
    .el-range-input::placeholder {
      color: #cecece;
    }
  }
}
@media (max-width: 760px) {
  :global(.date-range-panel .el-date-range-picker.single-panel) {
    width: min(94vw, 322px);
    max-height: 80dvh;
    overflow: auto;
  }
  :global(.date-range-panel .single-panel .el-picker-panel__body) {
    min-width: 0;
  }
  :global(.date-range-panel .single-panel .el-picker-panel__content) {
    width: auto;
    margin: 10px;
  }
}
</style>

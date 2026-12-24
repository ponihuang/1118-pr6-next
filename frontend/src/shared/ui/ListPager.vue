<script setup lang="ts">
import { ElPagination } from 'element-plus'
import { pageSize } from '../api/page'
defineProps<{ page: number; total: number; loading: boolean; size?: number }>()
defineEmits<{ change: [page: number, size?: number] }>()
</script>
<template>
  <ElPagination
    v-if="total || size"
    background
    :layout="size ? 'total, sizes, prev, pager, next, jumper' : 'total, prev, pager, next, jumper'"
    :page-sizes="[10, 25, 100, 500, 1000]"
    :page-size="size ?? pageSize"
    :total="total"
    :current-page="page"
    :disabled="loading"
    :pager-count="size ? 7 : 5"
    @size-change="$emit('change', 1, $event)"
    @current-change="$emit('change', $event)"
  />
</template>

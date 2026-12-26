<script setup lang="ts">
defineProps<{
  headers: readonly string[]
  loading: boolean
  empty: boolean
  keepRows?: boolean
  emptyText?: string
}>()
</script>
<template>
  <table class="page-table" :aria-busy="loading">
    <thead>
      <tr>
        <th v-for="label in headers" :key="label" scope="col">{{ label }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="empty || (loading && !keepRows)">
        <td :colspan="headers.length">{{ loading ? '资料读取中…' : emptyText || '查无资料' }}</td>
      </tr>
      <slot v-else />
    </tbody>
  </table>
</template>

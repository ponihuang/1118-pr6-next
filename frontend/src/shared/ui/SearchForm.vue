<script setup lang="ts">
import { ElButton } from 'element-plus'
defineProps<{ loading: boolean }>()
const emit = defineEmits<{ search: [] }>()
</script>
<template>
  <form class="search-box legacy-tools" @submit.prevent="!loading && emit('search')">
    <slot />
    <ElButton color="#a6a6a6" native-type="submit" class="pr6-button" :disabled="loading">搜寻</ElButton>
  </form>
</template>

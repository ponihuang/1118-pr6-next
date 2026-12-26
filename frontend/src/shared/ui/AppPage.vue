<script setup lang="ts">
import { useRoute } from 'vue-router'
defineProps<{ hint?: string }>()
const route = useRoute()
</script>

<template>
  <h2 :title="hint">{{ route.meta.title }}</h2>
  <slot />
</template>

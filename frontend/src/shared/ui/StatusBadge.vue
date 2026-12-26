<script setup lang="ts">
defineProps<{
  tone: 'ok' | 'bad' | 'neutral' | 'add' | 'edit' | 'delete'
  variant?: 'label' | 'badge'
}>()
</script>
<template>
  <span :class="[variant === 'label' ? 'status-label' : 'status-badge', tone]"><slot /></span>
</template>
<style scoped lang="scss">
.status-badge {
  border-radius: 4px;
  padding: 3.5px 4px 4px;
  white-space: nowrap;
  &.ok {
    background: #209e91;
  }
  &.bad,
  &.delete {
    background: #e85656;
  }
  &.add {
    background: #2dacd1;
  }
  &.edit {
    background: #90b900;
  }
}
.status-label {
  display: inline-block;
  padding: 4px 9px;
  border-radius: 3px;
  font-size: 13px;
  background: #365464;
  color: #fff;
  &.ok {
    background: #167866;
  }
  &.bad {
    background: #ae4246;
  }
}
</style>

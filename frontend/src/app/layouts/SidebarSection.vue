<script setup lang="ts">
import { useId } from 'vue'
import { ElCollapseTransition, ElPopover } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { faChevronDown } from '@fortawesome/free-solid-svg-icons'

defineProps<{ label: string; icon: IconDefinition; compact: boolean; expanded: boolean }>()
defineEmits<{ toggle: [] }>()
const panelId = useId()
</script>
<template>
  <ElPopover
    v-if="compact"
    placement="right-start"
    :trigger="['hover', 'focus']"
    :width="184"
    :show-arrow="false"
    :offset="0"
    :hide-after="150"
    popper-class="sidebar-flyout"
  >
    <template #reference>
      <button class="menu-title" :aria-label="label">
        <FontAwesomeIcon :icon="icon" />
      </button>
    </template>
    <slot />
  </ElPopover>
  <template v-else>
    <button
      class="menu-title"
      :aria-expanded="expanded"
      :aria-controls="panelId"
      @click="$emit('toggle')"
    >
      <FontAwesomeIcon :icon="icon" />
      {{ label }}
      <FontAwesomeIcon class="menu-arrow" :icon="faChevronDown" />
    </button>
    <ElCollapseTransition>
      <div v-show="expanded" :id="panelId" class="menu-items" :inert="!expanded">
        <slot />
      </div>
    </ElCollapseTransition>
  </template>
</template>

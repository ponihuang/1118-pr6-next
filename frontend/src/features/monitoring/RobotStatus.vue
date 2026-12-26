<script setup lang="ts">
import StatusBadge from '@/shared/ui/StatusBadge.vue'
import AppTable from '@/shared/ui/AppTable.vue'
import AppPage from '@/shared/ui/AppPage.vue'
import { ref, watch, onScopeDispose } from 'vue'
import { ElCard, ElOption, ElSelect } from 'element-plus'
import { useResource } from '@/shared/composables/useResource'
import LoadError from '@/shared/ui/LoadError.vue'
import { robots } from './api'
defineProps<{ writable: boolean }>()
const { data, error, loading, refresh } = useResource(robots)
const interval = ref(15)
let timer: number | undefined
watch(
  interval,
  (seconds) => {
    window.clearInterval(timer)
    if (seconds)
      timer = window.setInterval(() => {
        if (!loading.value) void refresh()
      }, seconds * 1000)
  },
  { immediate: true },
)
onScopeDispose(() => window.clearInterval(timer))
</script>
<template>
  <AppPage>
    <ElCard>
      <div class="search-box legacy-tools">
        <div class="search-group push-end">
          更新频率
          <ElSelect v-model="interval" aria-label="更新频率">
            <ElOption
              v-for="n in [0, 15, 30, 60, 120]"
              :key="n"
              :value="n"
              :label="n ? n + '秒更新' : '停止更新'"
            />
          </ElSelect>
        </div>
      </div>
      <LoadError v-if="error" :message="'资料未更新，' + error" @retry="refresh" />
      <AppTable
        :headers="['管理员帐号', '昵称', '连线状态']"
        :empty="!data?.length"
        :loading="loading"
        keep-rows
        :empty-text="error ? '资料未更新' : '查无资料'"
      >
        <tr v-for="row in data" :key="row.username">
          <td>{{ row.username }}</td>
          <td>{{ row.name }}</td>
          <td>
            <StatusBadge :tone="row.status === '1' ? 'ok' : 'bad'">
              {{ row.status === '1' ? '连线中' : '离线' }}
            </StatusBadge>
          </td>
        </tr>
      </AppTable>
    </ElCard>
  </AppPage>
</template>

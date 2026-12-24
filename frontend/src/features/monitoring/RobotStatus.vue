<script setup lang="ts">
import { ref, watch, onScopeDispose } from 'vue'
import { ElCard, ElOption, ElSelect } from 'element-plus'
import { useResource } from '@/shared/useResource'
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
  <h2>机器人状态</h2>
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
    <table class="page-table" :aria-busy="loading">
      <thead>
        <tr>
          <th>管理员帐号</th>
          <th>昵称</th>
          <th>连线状态</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!data?.length">
          <td colspan="3">{{ loading ? '资料读取中…' : error ? '资料未更新' : '查无资料' }}</td>
        </tr>
        <tr v-for="row in data" :key="row.username">
          <td>{{ row.username }}</td>
          <td>{{ row.name }}</td>
          <td>
            <span class="robot-status" :class="row.status === '1' ? 'ok' : 'bad'">
              {{ row.status === '1' ? '连线中' : '离线' }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </ElCard>
</template>
<style scoped>
.robot-status {
  border-radius: 4px;
  padding: 3.5px 4px 4px;
  white-space: nowrap;
}
.ok {
  background: #209e91;
}
.bad {
  background: #e85656;
}
</style>

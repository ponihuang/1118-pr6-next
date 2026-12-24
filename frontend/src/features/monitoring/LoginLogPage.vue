<script setup lang="ts">
import { ElCard } from 'element-plus'
import { usePagedList } from '@/shared/usePagedList'
import LoadError from '@/shared/ui/LoadError.vue'
import ListPager from '@/shared/ui/ListPager.vue'
import { logPage } from './api'

defineProps<{ writable: boolean }>()
const { rows, page, size, total, loading, error, refresh } = usePagedList(logPage, 10)
</script>

<template>
  <h2>登入日志</h2>
  <ElCard>
    <LoadError v-if="error" :message="error" @retry="refresh()" />
    <template v-else>
      <div class="table-wrap">
        <table class="page-table login-log" :aria-busy="loading">
          <thead>
            <tr>
              <th>管理员帐号</th>
              <th>上次登录IP</th>
              <th>上次登录时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading || !rows.length">
              <td colspan="3">{{ loading ? '资料读取中…' : '查无资料' }}</td>
            </tr>
            <tr v-else v-for="(row, i) in rows" :key="i">
              <td>{{ row.create_name }}</td>
              <td>{{ row.client_ip }}</td>
              <td>{{ row.create_date }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ListPager :page="page" :size="size" :total="total" :loading="loading" @change="refresh" />
    </template>
  </ElCard>
</template>

<style scoped>
.login-log {
  margin-top: 10px;
  min-width: 410px;
}
</style>

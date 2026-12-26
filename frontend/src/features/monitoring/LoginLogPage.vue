<script setup lang="ts">
import AppTable from '@/shared/ui/AppTable.vue'
import AppPage from '@/shared/ui/AppPage.vue'
import { ElCard } from 'element-plus'
import { usePagedList } from '@/shared/composables/usePagedList'
import LoadError from '@/shared/ui/LoadError.vue'
import ListPager from '@/shared/ui/ListPager.vue'
import { logPage } from './api'

defineProps<{ writable: boolean }>()
const { rows, page, size, total, loading, error, refresh } = usePagedList(logPage, 10)
</script>

<template>
  <AppPage>
    <ElCard>
      <LoadError v-if="error" :message="error" @retry="refresh()" />
      <template v-else>
        <div class="table-wrap">
          <AppTable
            class="login-log"
            :headers="['管理员帐号', '上次登录IP', '上次登录时间']"
            :empty="!rows.length"
            :loading="loading"
          >
            <tr v-for="(row, i) in rows" :key="i">
              <td>{{ row.create_name }}</td>
              <td>{{ row.client_ip }}</td>
              <td>{{ row.create_date }}</td>
            </tr>
          </AppTable>
        </div>
        <ListPager :page="page" :size="size" :total="total" :loading="loading" @change="refresh" />
      </template>
    </ElCard>
  </AppPage>
</template>

<style scoped>
.login-log {
  margin-top: 10px;
  min-width: 410px;
}
</style>

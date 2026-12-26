<script setup lang="ts">
import AppTable from '@/shared/ui/AppTable.vue'
import AppPage from '@/shared/ui/AppPage.vue'
import SearchForm from '@/shared/ui/SearchForm.vue'
import DateRangePicker from '@/shared/ui/DateRangePicker.vue'
import StatusBadge from '@/shared/ui/StatusBadge.vue'
import { ref } from 'vue'
import { ElCard, ElInput, ElSelect, ElOption } from 'element-plus'
import { usePagedList } from '@/shared/composables/usePagedList'
import LoadError from '@/shared/ui/LoadError.vue'
import ListPager from '@/shared/ui/ListPager.vue'
import { actions, operationParams, operationPage, type OperationFilters } from './operationLog'

defineProps<{ pages: readonly { key: string; label: string }[]; writable: boolean; mobile: boolean }>()
const fields = ref<OperationFilters>({ dates: null, operator: '', ip: '', menu: '', action: '' })
const applied = ref(operationParams(fields.value))
const { rows, loading, error, total, page, size, refresh } = usePagedList((next, signal, count) =>
  operationPage(applied.value, next, signal, count),
)

function search() {
  applied.value = operationParams(fields.value)
  void refresh(1)
}
</script>
<template>
  <AppPage>
    <ElCard>
      <SearchForm :loading="loading" @search="search">
        <DateRangePicker v-model="fields.dates" label="操作时间" :mobile="mobile" />
        <label>
          操作人
          <ElInput aria-label="操作人" v-model="fields.operator" placeholder="请输入操作人" clearable />
        </label>
        <label>
          操作IP
          <ElInput aria-label="操作IP" v-model="fields.ip" placeholder="请输入操作IP" clearable />
        </label>
        <div class="search-group">
          功能页面
          <ElSelect aria-label="功能页面" v-model="fields.menu" :empty-values="[null, undefined]">
            <ElOption label="全部" value="" />
            <ElOption v-for="item in pages" :key="item.key" :value="item.key" :label="item.label" />
          </ElSelect>
        </div>
        <div class="search-group">
          动作
          <ElSelect aria-label="动作" v-model="fields.action" :empty-values="[null, undefined]">
            <ElOption label="全部" value="" />
            <ElOption v-for="(item, id) in actions" :key="id" :value="id" :label="item.label" />
          </ElSelect>
        </div>
      </SearchForm>
      <LoadError v-if="error" :message="error" @retry="refresh()" />
      <template v-else>
        <div class="table-wrap">
          <AppTable
            class="logs"
            :headers="['系统编号', '操作时间', '操作人', '操作IP', '功能页面', '动作', '动作描述']"
            :empty="!rows.length"
            :loading="loading"
          >
            <tr v-for="row in rows" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.create_date }}</td>
              <td>{{ row.create_name }}</td>
              <td>{{ row.ip || '-' }}</td>
              <td>{{ row.menu }}</td>
              <td>
                <StatusBadge :tone="actions[row.action].style">
                  {{ actions[row.action].label }}
                </StatusBadge>
              </td>
              <td class="remark">
                <template v-if="row.remark.length">
                  {{ actions[row.action].label }} ({{ row.remark[0]?.label }}：{{
                    row.remark[0]?.before
                  }})
                  <template v-for="(item, i) in row.remark.slice(1)" :key="i">
                    <template v-if="row.action === '2' && item.kind !== '0'">
                      ，将
                      <span>{{ item.label }}</span>
                      从
                      <b>{{ item.before }}</b>
                      修改为
                      <b>{{ item.after }}</b>
                    </template>
                    <template v-else>
                      ，
                      <span>{{ item.label }}</span>
                      <b>{{ item.before }}</b>
                    </template>
                  </template>
                  。
                </template>
                <template v-else>-</template>
              </td>
            </tr>
          </AppTable>
        </div>
        <ListPager
          v-if="total"
          :total="total"
          :loading="loading"
          :page="page"
          :size="size"
          @change="refresh"
        />
      </template>
    </ElCard>
  </AppPage>
</template>
<style scoped lang="scss">
.search-box :deep(.el-input) {
  width: 180px;
}
.logs {
  min-width: 825px;
  :deep(th:first-child) {
    width: 80px;
  }
  :deep(th:nth-child(2)),
  :deep(th:nth-child(3)),
  :deep(th:nth-child(5)) {
    min-width: 80px;
  }
  :deep(th:nth-child(4)) {
    min-width: 135px;
  }
  :deep(th:nth-child(6)) {
    min-width: 60px;
  }
  td:nth-child(2) {
    white-space: nowrap;
  }
  .remark {
    min-width: 230px;
    text-align: left;
    word-break: break-all;
    line-height: 1.7;
    span {
      display: inline-block;
      padding: 0 5px;
      margin: 3px 5px;
      border: 1px solid white;
      border-radius: 6px;
    }
    b {
      color: #dfb81c;
      font-weight: normal;
    }
  }
}
</style>

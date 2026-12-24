<script setup lang="ts">
import { ref } from 'vue'
import { ElCard, ElInput, ElButton, ElDatePicker, ElSelect, ElOption } from 'element-plus'
import { usePagedList } from '@/shared/usePagedList'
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
  <h2>操作日志</h2>
  <ElCard>
    <form class="search-box legacy-tools" @submit.prevent="search">
      <div class="search-group date-group">
        <span>操作时间</span>
        <ElDatePicker
          v-model="fields.dates"
          type="daterange"
          :single-panel="mobile"
          range-separator="到"
          start-placeholder="请输入开始日期"
          end-placeholder="请输入结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          popper-class="operation-date-panel"
        />
      </div>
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
      <ElButton color="#a6a6a6" native-type="submit" class="pr6-button" :disabled="loading">
        搜寻
      </ElButton>
    </form>
    <LoadError v-if="error" :message="error" @retry="refresh()" />
    <template v-else>
      <div class="table-wrap">
        <table class="page-table logs" :aria-busy="loading">
          <thead>
            <tr>
              <th>系统编号</th>
              <th>操作时间</th>
              <th>操作人</th>
              <th>操作IP</th>
              <th>功能页面</th>
              <th>动作</th>
              <th>动作描述</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading || !rows.length">
              <td colspan="7">{{ loading ? '资料读取中…' : '查无资料' }}</td>
            </tr>
            <tr v-else v-for="row in rows" :key="row.id">
              <td>{{ row.id }}</td>
              <td>{{ row.create_date }}</td>
              <td>{{ row.create_name }}</td>
              <td>{{ row.ip || '-' }}</td>
              <td>{{ row.menu }}</td>
              <td>
                <span class="action" :class="actions[row.action].style">
                  {{ actions[row.action].label }}
                </span>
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
          </tbody>
        </table>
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
</template>
<style scoped lang="scss">
.search-box :deep(.el-input) {
  width: 180px;
}
.date-group {
  max-width: 100%;
  flex-wrap: wrap;
  :deep(.el-date-editor) {
    width: 360px;
    max-width: 100%;
    background-color: rgb(0 0 0 / 20%);
    box-shadow: none;
    &:hover,
    &.is-active {
      box-shadow: 0 0 0 1px var(--el-color-primary) inset;
    }
    i,
    .el-range-input,
    .el-range-separator {
      color: white;
    }
    .el-range-input::placeholder {
      color: #cecece;
    }
  }
}
.logs {
  min-width: 825px;
  th:first-child {
    width: 80px;
  }
  th:nth-child(2),
  th:nth-child(3),
  th:nth-child(5) {
    min-width: 80px;
  }
  th:nth-child(4) {
    min-width: 135px;
  }
  th:nth-child(6) {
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
.action {
  padding: 3.5px 4px 4px;
  border-radius: 4px;
  white-space: nowrap;
  &.add {
    background: #2dacd1;
  }
  &.edit {
    background: #90b900;
  }
  &.delete {
    background: #e85656;
  }
}
@media (max-width: 760px) {
  :global(.operation-date-panel .el-date-range-picker.single-panel) {
    width: min(94vw, 322px);
    max-height: 80dvh;
    overflow: auto;
  }
  :global(.operation-date-panel .single-panel .el-picker-panel__body) {
    min-width: 0;
  }
  :global(.operation-date-panel .single-panel .el-picker-panel__content) {
    width: auto;
    margin: 10px;
  }
}
</style>

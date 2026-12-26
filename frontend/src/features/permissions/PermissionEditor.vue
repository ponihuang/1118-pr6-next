<script setup lang="ts">
import AppPage from '@/shared/ui/AppPage.vue'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElButton, ElCard, ElTabs, ElTabPane, ElTooltip, ElMessage } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import LoadError from '@/shared/ui/LoadError.vue'
import MemberDialog from './components/MemberDialog.vue'
import { usePermissionEditor } from './composables/usePermissionEditor'
import { levelLabels } from './model'
import { choices, type Membership } from './schema'
defineProps<{ writable: boolean }>()
const { uuid, name } = useRoute().query
const { group, load, loading, error, members, tree, tab, setLevel, submit, saveError, saving, dirty } =
  usePermissionEditor({
    uuid: typeof uuid === 'string' ? uuid.trim() : '',
    name: typeof name === 'string' ? name : '',
  })
const showMembers = ref(false)
function membersSaved(updated: Membership) {
  members.value = updated
  showMembers.value = false
}
</script>

<template>
  <AppPage :hint="group.name">
    <ElCard class="tab-card">
      <LoadError v-if="error" :message="error" @retry="load" />
      <p v-else-if="loading || !tree.length" class="empty">{{ loading ? '资料读取中…' : '查无资料' }}</p>
      <ElTabs v-else class="page-tab" v-model="tab" type="border-card" tab-position="left">
        <ElTabPane
          v-for="(system, systemIndex) in tree"
          :key="systemIndex"
          :name="systemIndex"
          :label="system.label"
        >
          <template v-if="tab === systemIndex">
            <div class="tools">
              <ElButton
                class="pr6-button add"
                :disabled="saving || !members"
                @click="showMembers = true"
              >
                帐号管理
              </ElButton>
              <ElTooltip content="请设置管理员可以浏览的权限" placement="top">
                <FontAwesomeIcon :icon="faCircleInfo" />
              </ElTooltip>
              <span v-if="!members">无法读取成员名单</span>
            </div>
            <table class="page-table auth-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th v-for="choice in choices" :key="choice">{{ levelLabels[choice] }}</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="(parent, i) in system.children" :key="i">
                  <tr
                    v-for="(row, j) in [parent, ...(parent.children || [])]"
                    :key="j"
                    :class="{ parent: j === 0 }"
                  >
                    <td :title="row.level === '' ? '混合' : undefined">
                      {{ j ? '└ ' : '' }}{{ row.label }}
                    </td>
                    <td v-for="choice in choices" :key="choice">
                      <label class="option">
                        <input
                          type="radio"
                          :name="i + '-' + j"
                          :value="choice"
                          :checked="row.level === choice"
                          :aria-label="row.label + ' ' + levelLabels[choice]"
                          :disabled="saving || !writable"
                          @change="setLevel(i, choice, j ? j - 1 : undefined)"
                        />
                      </label>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
            <p role="alert" v-if="saveError" class="form-error">{{ saveError }}</p>
            <div class="submit-line" v-if="writable">
              <span v-if="dirty && saveError" role="status">尚未保存</span>
              <ElButton
                type="primary"
                class="pr6-button"
                :loading="saving"
                @click="dirty ? submit() : ElMessage.info('权限未变更')"
              >
                送出
              </ElButton>
            </div>
          </template>
        </ElTabPane>
      </ElTabs>
    </ElCard>
    <MemberDialog
      v-if="showMembers && members"
      :writable="writable"
      :group="group"
      :members="members"
      @close="showMembers = false"
      @saved="membersSaved"
    />
  </AppPage>
</template>

<style scoped lang="scss">
.empty {
  padding: 20px;
}
.auth-table,
.submit-line {
  width: min(400px, 100%);
}
.auth-table {
  th {
    width: 20.59%;
  }
  th:first-child {
    width: 38.23%;
  }
  td {
    padding: 0;
  }
  td:first-child {
    text-align: left;
    padding-left: 15px;
  }
  .parent {
    background: rgb(0 0 0 / 25%);
  }
  .parent td:first-child {
    padding-left: 10px;
  }
}
.option {
  display: grid;
  place-items: center;
  min-height: 32px;
  cursor: pointer;
}
input[type='radio'] {
  margin: 0;
  appearance: none;
  width: 14px;
  height: 14px;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 50%;
  cursor: pointer;
}
input:checked {
  border: 5px solid var(--el-color-primary);
}
input:disabled {
  cursor: default;
}
.submit-line span {
  font-size: 14px;
  margin-right: 15px;
}
</style>

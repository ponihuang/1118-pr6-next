<script setup lang="ts">
import AppTable from '@/shared/ui/AppTable.vue'
import AppPage from '@/shared/ui/AppPage.vue'
import { bindingService } from './binding'
import { inject, shallowRef } from 'vue'
import { ElButton, ElCard } from 'element-plus'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faPenToSquare, faTrashCan, faG } from '@fortawesome/free-solid-svg-icons'
import { roleLabel } from '@/shared/roles'
import { usePagedList } from '@/shared/composables/usePagedList'
import ListPager from '@/shared/ui/ListPager.vue'
import LoadError from '@/shared/ui/LoadError.vue'
import DeleteDialog from '@/shared/ui/DeleteDialog.vue'
import AccountDialog from './components/AccountDialog.vue'
import StatusIcon from './components/StatusIcon.vue'
import QrDialog from './components/QrDialog.vue'
import { getAccounts, deleteAccount } from './api'
import { canEdit, type Account } from './model'

defineProps<{ writable: boolean; operatorLevel: string; username: string }>()
const binding = inject(bindingService, null)
const { page, size, rows, total, loading, error, refresh } = usePagedList(getAccounts)
type Modal = { kind: 'form'; account: Account | null } | { kind: 'delete' | 'qr'; account: Account }
const modal = shallowRef<Modal | null>(null)
function completed() {
  const create = modal.value?.kind === 'form' && !modal.value.account
  modal.value = null
  void refresh(create ? 1 : page.value)
}
function remove() {
  if (modal.value?.kind !== 'delete') throw new Error('No deletion target')
  return deleteAccount(modal.value.account.id)
}
</script>
<template>
  <AppPage>
    <ElCard>
      <div class="tools" v-if="writable">
        <ElButton
          class="pr6-button add"
          :disabled="loading"
          @click="modal = { kind: 'form', account: null }"
        >
          新增
        </ElButton>
      </div>
      <LoadError v-if="error" :message="error" @retry="refresh()" />
      <template v-else>
        <div class="table-wrap" :aria-busy="loading">
          <AppTable
            class="accounts"
            :headers="[
              '管理员帐号',
              '管理员昵称',
              '权限',
              '上次登录IP',
              '上次登录时间',
              '上次更新时间',
              '启用状态',
              'OTP启用状态',
              '机器人帐号',
              '操作',
            ]"
            :empty="!rows.length"
            :loading="loading"
          >
            <tr v-for="item in rows" :key="item.id">
              <td>{{ item.username }}</td>
              <td>{{ item.name }}</td>
              <td :title="roleLabel(item.level)">
                {{ item.level === '99' || item.level === '0' ? roleLabel(item.level) : '' }}
              </td>
              <td>{{ item.lastIP }}</td>
              <td>{{ item.lastLogin }}</td>
              <td>{{ item.updated }}</td>
              <td><StatusIcon :value="item.active" /></td>
              <td><StatusIcon :value="item.otp" /></td>
              <td><StatusIcon :value="item.robot" kind="robot" /></td>
              <td class="actions">
                <template v-if="writable">
                  <button
                    :aria-label="'修改 ' + item.username"
                    :disabled="!canEdit(item)"
                    :title="canEdit(item) ? '修改' : '状态未知，无法修改'"
                    @click="modal = { kind: 'form', account: item }"
                  >
                    <FontAwesomeIcon :icon="faPenToSquare" />
                  </button>
                  <button
                    :aria-label="'删除 ' + item.username"
                    title="删除"
                    @click="modal = { kind: 'delete', account: item }"
                  >
                    <FontAwesomeIcon :icon="faTrashCan" />
                  </button>
                  <button
                    v-if="item.username === username && !binding?.isBound(item.username)"
                    aria-label="绑定OTP"
                    title="绑定OTP"
                    @click="modal = { kind: 'qr', account: item }"
                  >
                    <FontAwesomeIcon :icon="faG" />
                  </button>
                </template>
                <span v-else>唯读</span>
              </td>
            </tr>
          </AppTable>
        </div>
        <ListPager :size="size" :page="page" :total="total" :loading="loading" @change="refresh" />
      </template>
    </ElCard>
    <template v-if="writable">
      <AccountDialog
        v-if="modal?.kind === 'form'"
        :account="modal.account"
        :operator-level="operatorLevel"
        @close="modal = null"
        @saved="completed"
      />
      <DeleteDialog
        v-if="modal?.kind === 'delete'"
        :target="'帐号「' + modal.account.username + '」（' + modal.account.name + '）'"
        :remove="remove"
        @close="modal = null"
        @deleted="completed"
      />
      <QrDialog
        v-if="modal?.kind === 'qr'"
        :account="modal.account"
        :page="page"
        :size="size"
        @close="modal = null"
      />
    </template>
  </AppPage>
</template>

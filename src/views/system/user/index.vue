<!-- 用户管理页面（对齐后端 UserController /user/list） -->
<template>
  <div class="user-page art-full-height">
    <!-- 搜索栏 -->
    <UserSearch v-model="searchForm" @search="handleSearch" @reset="resetSearchParams"></UserSearch>

    <ElCard class="art-table-card">
      <!-- 表格头部 -->
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'tenant:user:add'" @click="showDialog('add')" v-ripple
              >新增用户</ElButton
            >
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @selection-change="handleSelectionChange"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>

      <!-- 用户弹窗 -->
      <UserDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :user-data="currentUserData"
        @submit="handleDialogSubmit"
      />

      <!-- 分配角色弹窗 -->
      <UserRoleDialog v-model="roleDialog" :user-data="currentUserForRole" @success="refreshData" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import ArtButtonMore from '@/components/core/forms/art-button-more/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { fetchGetUserList, fetchDeleteUser } from '@/api/system-manage'
  import UserSearch from './modules/user-search.vue'
  import UserDialog from './modules/user-dialog.vue'
  import UserRoleDialog from './modules/user-role-dialog.vue'
  import { ElTag, ElMessageBox } from 'element-plus'
  import { DialogType } from '@/types'

  defineOptions({ name: 'User' })

  type UserListItem = Api.SystemManage.UserListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const currentUserData = ref<Partial<UserListItem>>({})

  // 分配角色弹窗
  const roleDialog = ref(false)
  const currentUserForRole = ref<{ id: number | string; username?: string } | undefined>(undefined)

  // 选中行
  const selectedRows = ref<UserListItem[]>([])

  // 搜索表单（对齐后端 UserCriteria 字段）
  const searchForm = ref({
    username: undefined as string | undefined,
    realName: undefined as string | undefined,
    phone: undefined as string | undefined,
    email: undefined as string | undefined,
    status: undefined as number | undefined
  })

  // 用户状态配置（对齐后端 User.status: 0=正常 1=禁用）
  const USER_STATUS_CONFIG = {
    0: { type: 'success' as const, text: '正常' },
    1: { type: 'warning' as const, text: '禁用' }
  } as const

  const getUserStatusConfig = (status: number) => {
    return (
      USER_STATUS_CONFIG[status as keyof typeof USER_STATUS_CONFIG] || {
        type: 'info' as const,
        text: '未知'
      }
    )
  }

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    replaceSearchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshCreate,
    refreshUpdate,
    refreshRemove,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchGetUserList,
      apiParams: {
        pageNum: 1,
        pageSize: 20
      },
      columnsFactory: () => [
        { type: 'selection' },
        { type: 'index', width: 60, label: '序号' },
        {
          prop: 'userInfo',
          label: '用户',
          width: 280,
          formatter: (row: UserListItem) => {
            return h('div', { class: 'user flex-c' }, [
              h('div', { class: 'ml-2' }, [
                h('p', { class: 'user-name font-medium' }, row.realName || row.username),
                h('p', { class: 'email text-xs text-gray-400' }, row.email || '')
              ])
            ])
          }
        },
        {
          prop: 'username',
          label: '登录名',
          minWidth: 120,
          formatter: (row: UserListItem) => row.username
        },
        {
          prop: 'phone',
          label: '手机号',
          formatter: (row: UserListItem) => row.phone || '-'
        },
        {
          prop: 'status',
          label: '状态',
          width: 80,
          formatter: (row: UserListItem) => {
            const config = getUserStatusConfig(row.status)
            return h(ElTag, { type: config.type }, () => config.text)
          }
        },
        {
          prop: 'createTime',
          label: '创建日期',
          width: 180,
          sortable: true
        },
        {
          prop: 'operation',
          label: '操作',
          width: 100,
          fixed: 'right',
          formatter: (row: UserListItem) =>
            h('div', [
              h(ArtButtonMore, {
                list: [
                  {
                    key: 'role',
                    label: '分配角色',
                    icon: 'ri:user-settings-line',
                    auth: 'tenant:user:role'
                  },
                  {
                    key: 'edit',
                    label: '编辑',
                    icon: 'ri:pencil-line',
                    auth: 'tenant:user:edit'
                  },
                  {
                    key: 'delete',
                    label: '删除',
                    icon: 'ri:delete-bin-5-line',
                    color: '#f56c6c',
                    auth: 'tenant:user:del'
                  }
                ],
                onClick: (item: ButtonMoreItem) => handleOperation(item, row)
              })
            ])
        }
      ]
    }
  })

  const handleSearch = (params: Api.SystemManage.UserSearchParams) => {
    replaceSearchParams(params)
    getData()
  }

  const showDialog = (type: DialogType, row?: UserListItem): void => {
    dialogType.value = type
    currentUserData.value = row || {}
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  const deleteUser = (row: UserListItem): void => {
    ElMessageBox.confirm(`确定要删除用户"${row.realName || row.username}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        await fetchDeleteUser(row.id)
        ElMessage.success('删除成功')
        refreshRemove()
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
  }

  // 操作列下拉分发：分配角色 / 编辑 / 删除
  const handleOperation = (item: ButtonMoreItem, row: UserListItem): void => {
    switch (item.key) {
      case 'role':
        showRoleDialog(row)
        break
      case 'edit':
        showDialog('edit', row)
        break
      case 'delete':
        deleteUser(row)
        break
    }
  }

  const showRoleDialog = (row: UserListItem): void => {
    currentUserForRole.value = { id: row.id, username: row.username }
    roleDialog.value = true
  }

  const handleDialogSubmit = async () => {
    dialogVisible.value = false
    currentUserData.value = {}
    // 新增→回到第一页，编辑→保持当前页
    if (dialogType.value === 'add') {
      refreshCreate()
    } else {
      refreshUpdate()
    }
  }

  const handleSelectionChange = (selection: UserListItem[]): void => {
    selectedRows.value = selection
  }
</script>

<!-- 菜单管理页面（对齐后端 MenuController /menu/tree） -->
<template>
  <div class="menu-page art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      v-model="formFilters"
      :items="formItems"
      :showExpand="false"
      @reset="handleReset"
      @search="handleSearch"
    />

    <ElCard class="art-table-card">
      <!-- 表格头部 -->
      <ArtTableHeader
        :showZebra="false"
        :loading="loading"
        v-model:columns="columnChecks"
        @refresh="handleRefresh"
      >
        <template #left>
          <ElButton v-auth="'tenant:menu:add'" @click="handleAddMenu" v-ripple> 添加菜单 </ElButton>
          <ElButton @click="toggleExpand" v-ripple>
            {{ isExpanded ? '收起' : '展开' }}
          </ElButton>
        </template>
      </ArtTableHeader>

      <ArtTable
        ref="tableRef"
        rowKey="id"
        :loading="loading"
        :columns="columns"
        :data="filteredTableData"
        :stripe="false"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        :default-expand-all="false"
      />

      <!-- 菜单弹窗 -->
      <MenuDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :editData="editData"
        :lockType="lockMenuType"
        @submit="handleSubmit"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import MenuDialog from './modules/menu-dialog.vue'
  import {
    fetchGetMenuTree,
    fetchCreateMenu,
    fetchUpdateMenu,
    fetchDeleteMenu
  } from '@/api/system-manage'
  import { ElTag, ElMessageBox } from 'element-plus'

  defineOptions({ name: 'Menus' })

  type MenuTreeNode = Api.SystemManage.MenuTreeNode

  // 状态管理
  const loading = ref(false)
  const isExpanded = ref(false)
  const tableRef = ref()

  // 弹窗相关
  const dialogVisible = ref(false)
  const dialogType = ref<'menu' | 'button'>('menu')
  const editData = ref<MenuTreeNode | null>(null)
  const lockMenuType = ref(false)

  // 搜索相关
  const initialSearchState = {
    name: '',
    code: ''
  }

  const formFilters = reactive({ ...initialSearchState })
  const appliedFilters = reactive({ ...initialSearchState })

  const formItems = computed(() => [
    {
      label: '菜单名称',
      key: 'name',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: '菜单编码',
      key: 'code',
      type: 'input',
      props: { clearable: true }
    }
  ])

  // 菜单类型配置（对齐后端 MenuTreeVO.menuType）
  const MENU_TYPE_CONFIG = {
    0: { type: 'info' as const, text: '目录' },
    1: { type: 'primary' as const, text: '菜单' },
    2: { type: 'danger' as const, text: '按钮' }
  } as const

  const getMenuTypeConfig = (menuType: number) => {
    return (
      MENU_TYPE_CONFIG[menuType as keyof typeof MENU_TYPE_CONFIG] || {
        type: 'info' as const,
        text: '未知'
      }
    )
  }

  // 可见性配置（对齐后端 MenuTreeVO.visible）
  const VISIBLE_CONFIG = {
    0: { type: 'warning' as const, text: '隐藏' },
    1: { type: 'success' as const, text: '显示' }
  } as const

  onMounted(() => {
    getMenuList()
  })

  /**
   * 获取菜单树数据
   */
  const getMenuList = async (): Promise<void> => {
    loading.value = true
    try {
      const list = await fetchGetMenuTree()
      tableData.value = list
    } catch (error) {
      console.error('获取菜单失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 表格列配置（对齐 MenuTreeNode 字段）
  const { columnChecks, columns } = useTableColumns(() => [
    {
      prop: 'menuName',
      label: '菜单名称',
      minWidth: 120
    },
    {
      prop: 'menuType',
      label: '菜单类型',
      width: 80,
      formatter: (row: MenuTreeNode) => {
        const config = getMenuTypeConfig(row.menuType)
        return h(ElTag, { type: config.type }, () => config.text)
      }
    },
    {
      prop: 'menuCode',
      label: '菜单编码',
      minWidth: 100
    },
    {
      prop: 'path',
      label: '路由',
      formatter: (row: MenuTreeNode) => (row.menuType === 2 ? row.permission || '' : row.path || '')
    },
    {
      prop: 'component',
      label: '组件',
      formatter: (row: MenuTreeNode) => row.component || '-'
    },
    {
      prop: 'visible',
      label: '可见',
      width: 80,
      formatter: (row: MenuTreeNode) => {
        const config = VISIBLE_CONFIG[row.visible as keyof typeof VISIBLE_CONFIG] || {
          type: 'info' as const,
          text: '-'
        }
        return h(ElTag, { type: config.type }, () => config.text)
      }
    },
    {
      prop: 'sort',
      label: '排序',
      width: 60
    },
    {
      prop: 'operation',
      label: '操作',
      width: 180,
      align: 'right',
      formatter: (row: MenuTreeNode) => {
        if (row.menuType === 2) {
          // 按钮类型：只有编辑和删除
          return h('div', { style: 'text-align: right' }, [
            h(ArtButtonTable, {
              type: 'edit',
              auth: 'tenant:menu:edit',
              onClick: () => handleEditButton(row)
            }),
            h(ArtButtonTable, {
              type: 'delete',
              auth: 'tenant:menu:delete',
              onClick: () => handleDelete(row)
            })
          ])
        }

        // 目录/菜单类型：新增子菜单 + 编辑 + 删除
        return h('div', { style: 'text-align: right' }, [
          h(ArtButtonTable, {
            type: 'add',
            auth: 'tenant:menu:add',
            onClick: () => handleAddChild(row),
            title: '新增子菜单'
          }),
          h(ArtButtonTable, {
            type: 'edit',
            auth: 'tenant:menu:edit',
            onClick: () => handleEditMenu(row)
          }),
          h(ArtButtonTable, {
            type: 'delete',
            auth: 'tenant:menu:delete',
            onClick: () => handleDelete(row)
          })
        ])
      }
    }
  ])

  // 数据相关
  const tableData = ref<MenuTreeNode[]>([])

  const handleReset = (): void => {
    Object.assign(formFilters, { ...initialSearchState })
    Object.assign(appliedFilters, { ...initialSearchState })
    getMenuList()
  }

  const handleSearch = (): void => {
    Object.assign(appliedFilters, { ...formFilters })
    getMenuList()
  }

  const handleRefresh = (): void => {
    getMenuList()
  }

  // 搜索菜单树
  const searchMenuTree = (items: MenuTreeNode[]): MenuTreeNode[] => {
    const results: MenuTreeNode[] = []
    const searchName = appliedFilters.name?.toLowerCase().trim() || ''
    const searchCode = appliedFilters.code?.toLowerCase().trim() || ''

    for (const item of items) {
      const nameMatch = !searchName || item.menuName.toLowerCase().includes(searchName)
      const codeMatch = !searchCode || item.menuCode.toLowerCase().includes(searchCode)

      if (item.children?.length) {
        const matchedChildren = searchMenuTree(item.children)
        if (matchedChildren.length > 0) {
          results.push({ ...item, children: matchedChildren })
          continue
        }
      }

      if (nameMatch && codeMatch) {
        results.push(item)
      }
    }

    return results
  }

  const filteredTableData = computed(() => searchMenuTree(tableData.value))

  /**
   * 添加顶级菜单
   */
  const handleAddMenu = (): void => {
    dialogType.value = 'menu'
    editData.value = null
    lockMenuType.value = false
    dialogVisible.value = true
  }

  /**
   * 添加子菜单（指定 parentId）
   */
  const handleAddChild = (row: MenuTreeNode): void => {
    dialogType.value = 'menu'
    editData.value = { ...row, _addChild: true } as any
    lockMenuType.value = false
    dialogVisible.value = true
  }

  const handleEditMenu = (row: MenuTreeNode): void => {
    dialogType.value = 'menu'
    editData.value = row
    lockMenuType.value = true
    dialogVisible.value = true
  }

  const handleEditButton = (row: MenuTreeNode): void => {
    dialogType.value = 'button'
    editData.value = row
    lockMenuType.value = true
    dialogVisible.value = true
  }

  /**
   * 提交表单数据（对齐后端 MenuCreateDTO / MenuUpdateDTO）
   */
  const handleSubmit = async (formData: any): Promise<void> => {
    try {
      if (editData.value?.id) {
        // 编辑模式
        await fetchUpdateMenu(editData.value.id, formData)
        ElMessage.success('更新成功')
      } else {
        // 新增模式
        const parentId = (editData.value as any)?._addChild ? editData.value!.id : 0
        await fetchCreateMenu({ ...formData, parentId })
        ElMessage.success('创建成功')
      }
      getMenuList()
    } catch (error) {
      console.error('保存菜单失败:', error)
      ElMessage.error('保存失败')
    }
  }

  const handleDelete = async (row: MenuTreeNode): Promise<void> => {
    try {
      await ElMessageBox.confirm(`确定要删除"${row.menuName}"吗？删除后无法恢复`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await fetchDeleteMenu(row.id)
      ElMessage.success('删除成功')
      getMenuList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除失败')
      }
    }
  }

  const toggleExpand = (): void => {
    isExpanded.value = !isExpanded.value
    nextTick(() => {
      if (tableRef.value?.elTableRef && filteredTableData.value) {
        const processRows = (rows: MenuTreeNode[]) => {
          rows.forEach((row) => {
            if (row.children?.length) {
              tableRef.value.elTableRef.toggleRowExpansion(row, isExpanded.value)
              processRows(row.children)
            }
          })
        }
        processRows(filteredTableData.value)
      }
    })
  }
</script>

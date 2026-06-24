<!-- 角色菜单权限对话框（对齐后端 /role/{id}/menus + /role/assignMenus） -->
<template>
  <ElDialog
    v-model="visible"
    title="菜单权限"
    width="520px"
    align-center
    class="el-dialog-border"
    @open="handleOpen"
    @close="handleClose"
  >
    <ElScrollbar height="70vh">
      <ElTree
        ref="treeRef"
        :data="menuTreeData"
        show-checkbox
        node-key="id"
        :default-expand-all="isExpandAll"
        :props="treeProps"
        @check="handleTreeCheck"
      >
        <template #default="{ data }">
          <div style="display: flex; align-items: center">
            <span>{{ getMenuTypeLabel(data) }} {{ data.menuName }}</span>
          </div>
        </template>
      </ElTree>
    </ElScrollbar>
    <template #footer>
      <ElButton @click="toggleExpandAll">{{ isExpandAll ? '全部收起' : '全部展开' }}</ElButton>
      <ElButton @click="toggleSelectAll" style="margin-left: 8px">
        {{ isSelectAll ? '取消全选' : '全部选择' }}
      </ElButton>
      <ElButton type="primary" @click="savePermission">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import {
    fetchGetMenuTree,
    fetchGetRoleMenuIds,
    fetchAssignMenusToRole
  } from '@/api/system-manage'

  type RoleListItem = Api.SystemManage.RoleListItem
  type MenuTreeNode = Api.SystemManage.MenuTreeNode

  interface Props {
    modelValue: boolean
    roleData?: RoleListItem
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    roleData: undefined
  })

  const emit = defineEmits<Emits>()

  const treeRef = ref()
  const isExpandAll = ref(true)
  const isSelectAll = ref(false)
  const menuTreeData = ref<MenuTreeNode[]>([])
  const checkedMenuIds = ref<(number | string)[]>([])

  // 菜单类型标签（对齐后端 MenuTreeVO.menuType）
  const MENU_TYPE_LABELS = {
    0: '📂',
    1: '📄',
    2: '🔑'
  }

  const getMenuTypeLabel = (data: MenuTreeNode) => {
    return MENU_TYPE_LABELS[data.menuType as keyof typeof MENU_TYPE_LABELS] || ''
  }

  const visible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })

  // 树组件配置（对齐 MenuTreeNode 字段）
  const treeProps = {
    children: 'children',
    label: 'menuName'
  }

  /**
   * 弹窗打开时：加载菜单树 + 当前角色已分配的菜单ID
   */
  const handleOpen = async () => {
    if (!props.roleData) return

    try {
      // 加载菜单树
      menuTreeData.value = await fetchGetMenuTree()

      // 加载当前角色已分配的菜单ID
      const menuIds = await fetchGetRoleMenuIds(props.roleData.id)
      checkedMenuIds.value = menuIds || []

      // 设置选中状态（仅勾选叶子节点的菜单，避免半选状态计算问题）
      nextTick(() => {
        if (treeRef.value) {
          const leafIds = getLeafMenuIds(menuTreeData.value, checkedMenuIds.value)
          treeRef.value.setCheckedKeys(leafIds)
        }
      })
    } catch (error) {
      console.error('加载权限数据失败:', error)
    }
  }

  /**
   * 获取菜单树的叶子节点ID（排除目录和按钮）
   */
  const getLeafMenuIds = (
    tree: MenuTreeNode[],
    checkedIds: (number | string)[]
  ): (number | string)[] => {
    const result: (number | string)[] = []
    const traverse = (nodes: MenuTreeNode[]) => {
      for (const node of nodes) {
        // 只有叶子菜单（menuType=1 且没有子菜单）才直接勾选
        if (
          checkedIds.includes(node.id) &&
          (!node.children || node.children.length === 0 || node.menuType === 2)
        ) {
          result.push(node.id)
        }
        if (node.children?.length) traverse(node.children)
      }
    }
    traverse(tree)
    return result
  }

  const handleClose = () => {
    visible.value = false
    treeRef.value?.setCheckedKeys([])
  }

  /**
   * 保存权限配置（对齐后端 /role/assignMenus）
   */
  const savePermission = async () => {
    if (!props.roleData) return

    try {
      // 获取全部选中节点（含半选父节点的子节点ID）
      // ⚠️ 不 .map(Number)：后端 menu id 是 string（Long→String 序列化），转 Number 会丢精度
      const checkedKeys = treeRef.value?.getCheckedKeys() || []
      const halfCheckedKeys = treeRef.value?.getHalfCheckedKeys() || []
      const allMenuIds = [...checkedKeys, ...halfCheckedKeys]

      await fetchAssignMenusToRole({
        roleId: props.roleData.id,
        menuIds: allMenuIds
      })

      ElMessage.success('权限保存成功')
      emit('success')
      handleClose()
    } catch (error) {
      console.error('保存权限失败:', error)
      ElMessage.error('权限保存失败')
    }
  }

  const toggleExpandAll = () => {
    const tree = treeRef.value
    if (!tree) return

    const nodes = tree.store.nodesMap
    Object.values(nodes).forEach((node: any) => {
      node.expanded = !isExpandAll.value
    })
    isExpandAll.value = !isExpandAll.value
  }

  const toggleSelectAll = () => {
    const tree = treeRef.value
    if (!tree) return

    if (!isSelectAll.value) {
      const allIds = getAllMenuIds(menuTreeData.value)
      tree.setCheckedKeys(allIds)
    } else {
      tree.setCheckedKeys([])
    }
    isSelectAll.value = !isSelectAll.value
  }

  const getAllMenuIds = (nodes: MenuTreeNode[]): (number | string)[] => {
    const ids: (number | string)[] = []
    const traverse = (list: MenuTreeNode[]) => {
      list.forEach((node) => {
        ids.push(node.id)
        if (node.children?.length) traverse(node.children)
      })
    }
    traverse(nodes)
    return ids
  }

  const handleTreeCheck = () => {
    const tree = treeRef.value
    if (!tree) return

    const checkedKeys = tree.getCheckedKeys()
    const allIds = getAllMenuIds(menuTreeData.value)
    isSelectAll.value = checkedKeys.length === allIds.length && allIds.length > 0
  }
</script>

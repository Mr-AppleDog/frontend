<!-- 用户分配角色对话框（对齐后端 用户接口 按 realm 分流：平台 /v1/platform/users、租户 /v1/users） -->
<template>
  <ElDialog
    v-model="visible"
    title="分配角色"
    width="640px"
    align-center
    class="el-dialog-border"
    @open="handleOpen"
    @close="handleClose"
  >
    <ElTransfer
      v-model="selectedRoleIds"
      :data="transferData"
      :titles="['未分配', '已分配']"
      :props="{ key: 'id', label: 'roleName' }"
      filterable
      filter-placeholder="搜索角色"
    />
    <template #footer>
      <ElButton @click="visible = false">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { fetchGetRoleList, fetchGetUserRoles, fetchAssignRolesToUser } from '@/api/system-manage'

  type RoleListItem = Api.SystemManage.RoleListItem

  interface Props {
    modelValue: boolean
    userData?: { id: number | string; username?: string }
  }
  interface Emits {
    (e: 'update:modelValue', v: boolean): void
    (e: 'success'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    userData: undefined
  })
  const emit = defineEmits<Emits>()

  const visible = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', v)
  })

  // ElTransfer 的 data：全部可选角色（id 作 key）
  const transferData = ref<RoleListItem[]>([])
  // 右栏选中（已分配）的 roleId 列表（后端 Long→String，id 实际为 string）
  const selectedRoleIds = ref<(number | string)[]>([])
  const saving = ref(false)

  const handleOpen = async () => {
    if (!props.userData?.id) return
    try {
      // 并行加载全部角色 + 该用户已有角色
      // ⚠️ hotfix07：按当前登录者 realm 分流取角色（fetchGetRoleList）——
      //   平台超管登录→平台角色（/v1/platform/roles），给平台用户(sys_user)分配平台角色(sys_user_role)；
      //   租户登录→租户角色（/v1/roles），给租户用户(tenant_user)分配租户角色(tenant_user_role)。
      //   用户列表已按 realm 分流（userBase），此处分流取对应域角色，一致不串域。
      const [allRoles, userRoleIds] = await Promise.all([
        fetchGetRoleList(),
        fetchGetUserRoles(props.userData.id)
      ])
      transferData.value = allRoles || []
      selectedRoleIds.value = userRoleIds || []
    } catch (e) {
      console.error('加载角色数据失败:', e)
    }
  }

  const handleSave = async () => {
    if (!props.userData?.id) return
    saving.value = true
    try {
      // 全量覆盖：把右栏（selectedRoleIds）整组提交
      await fetchAssignRolesToUser(props.userData.id, [...selectedRoleIds.value])
      ElMessage.success('分配成功')
      emit('success')
      visible.value = false
    } catch (e) {
      console.error('分配角色失败:', e)
    } finally {
      saving.value = false
    }
  }

  const handleClose = () => {
    selectedRoleIds.value = []
    transferData.value = []
  }
</script>

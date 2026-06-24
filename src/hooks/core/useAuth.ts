/**
 * useAuth - 权限验证管理
 *
 * 提供统一的权限验证功能，支持前端和后端两种权限模式。
 * 用于控制页面按钮、操作等功能的显示和访问权限。
 *
 * ## 主要功能
 *
 * 1. 权限检查 - 检查用户是否拥有指定的权限标识
 * 2. 双模式支持 - 自动适配前端模式和后端模式的权限验证
 * 3. 前端模式 - 从用户信息中获取按钮权限列表（如 ['add', 'edit']）
 * 4. 后端模式 - 从用户 permissions 列表检查权限码（如 ['tenant:user:add']）
 *
 * ## 使用示例
 *
 * ```typescript
 * const { hasAuth } = useAuth()
 *
 * // 后端模式：检查后端权限码
 * if (hasAuth('tenant:user:add')) {
 *   // 显示新增按钮
 * }
 *
 * // 在模板中使用
 * <el-button v-if="hasAuth('tenant:user:edit')">编辑</el-button>
 * <el-button v-if="hasAuth('tenant:user:delete')">删除</el-button>
 * ```
 *
 * @module useAuth
 * @author Art Design Pro Team
 */

import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/store/modules/user'
import { useAppMode } from '@/hooks/core/useAppMode'

type AuthItem = { title: string; authMark: string }

export const useAuth = () => {
  const route = useRoute()
  const { isFrontendMode } = useAppMode()
  const userStore = useUserStore()
  const { info } = storeToRefs(userStore)

  // 前端按钮权限（例如：['add', 'edit']）—— 前端模式使用
  const frontendAuthList: string[] = (info.value as any)?.buttons ?? []

  // 后端权限码列表（例如：['tenant:user:add', 'tenant:user:edit']）—— 后端模式使用
  const backendPermissions: string[] = info.value?.permissions ?? []

  // 后端路由 meta 配置的权限列表（来自菜单树按钮节点的 authList）
  const backendAuthList: AuthItem[] = Array.isArray(route.meta.authList)
    ? (route.meta.authList as AuthItem[])
    : []

  /**
   * 检查是否拥有某权限标识（前后端模式通用）
   * @param auth 权限标识（前端模式: 'add'，后端模式: 'tenant:user:add'）
   * @returns 是否有权限
   */
  const hasAuth = (auth: string): boolean => {
    // 前端模式：从 buttons 列表检查
    if (isFrontendMode.value) {
      return frontendAuthList.includes(auth)
    }

    // 后端模式：优先检查 permissions 列表（覆盖所有权限码）
    // 其次检查路由 meta.authList（当前页面特有的按钮权限）
    return (
      backendPermissions.includes(auth) || backendAuthList.some((item) => item?.authMark === auth)
    )
  }

  return {
    hasAuth
  }
}

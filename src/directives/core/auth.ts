/**
 * v-auth 权限指令
 *
 * 适用于后端权限控制模式，基于权限标识控制 DOM 元素的显示和隐藏。
 * 如果用户没有对应权限，元素将从 DOM 中移除。
 *
 * ## 工作模式
 *
 * - 后端模式（VITE_ACCESS_MODE=backend）：
 *   从 userStore.permissions 列表中检查 `tenant:user:add` 等后端权限码
 *
 * - 前端模式（VITE_ACCESS_MODE=frontend）：
 *   从路由 meta.authList 中检查 authMark
 *
 * ## 使用示例
 *
 * ```vue
 * <!-- 后端模式：使用后端权限码格式 -->
 * <el-button v-auth="'tenant:user:add'">新增</el-button>
 * <el-button v-auth="'tenant:user:edit'">编辑</el-button>
 * <el-button v-auth="'tenant:user:delete'">删除</el-button>
 * ```
 *
 * ## 注意事项
 *
 * - 该指令会直接移除 DOM 元素，而不是使用 v-if 隐藏
 * - 后端模式下权限来源于 UserInfoVO.permissions
 *
 * @module directives/auth
 * @author Art Design Pro Team
 */

import { router } from '@/router'
import { App, Directive, DirectiveBinding } from 'vue'
import { useUserStore } from '@/store/modules/user'
import { useAppMode } from '@/hooks/core/useAppMode'

export type AuthDirective = Directive<HTMLElement, string>

function checkAuthPermission(el: HTMLElement, binding: DirectiveBinding<string>): void {
  const { isBackendMode } = useAppMode()
  const userStore = useUserStore()

  let hasPermission = false

  if (isBackendMode.value) {
    // 后端模式：从 permissions 列表检查权限码（如 tenant:user:add）
    const permissions = userStore.info?.permissions || []
    hasPermission = permissions.includes(binding.value)
  } else {
    // 前端模式：从路由 meta.authList 检查 authMark
    const authList = (router.currentRoute.value.meta.authList as Array<{ authMark: string }>) || []
    hasPermission = authList.some((item) => item.authMark === binding.value)
  }

  // 如果没有权限，移除元素
  if (!hasPermission) {
    removeElement(el)
  }
}

function removeElement(el: HTMLElement): void {
  if (el.parentNode) {
    el.parentNode.removeChild(el)
  }
}

const authDirective: AuthDirective = {
  mounted: checkAuthPermission,
  updated: checkAuthPermission
}

export function setupAuthDirective(app: App): void {
  app.directive('auth', authDirective)
}

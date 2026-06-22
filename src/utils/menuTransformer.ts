/**
 * 菜单树转换器
 *
 * 将后端 MenuTreeVO 结构转换为前端 AppRouteRecord 结构
 *
 * ## 核心映射
 *
 * MenuTreeVO.menuName      → RouteMeta.title
 * MenuTreeVO.icon          → RouteMeta.icon
 * MenuTreeVO.path          → AppRouteRecord.path
 * MenuTreeVO.component     → AppRouteRecord.component
 * MenuTreeVO.visible       → RouteMeta.isHide (0=隐藏→true, 1=可见→false)
 * MenuTreeVO.permission    → RouteMeta.authList[{ authMark }]
 * MenuTreeVO.menuType=0   → 目录（Layout 组件）
 * MenuTreeVO.menuType=1   → 菜单（真实组件路径）
 * MenuTreeVO.menuType=2   → 按钮（权限标识，不生成路由）
 * MenuTreeVO.sort          → 排序权重
 * MenuTreeVO.children      → 递归转换
 *
 * ## 按钮权限处理
 *
 * menuType=2 的节点不生成路由，但其 permission 字段
 * 会被收集到父级菜单的 authList 中，供 v-auth 指令使用。
 *
 * @module utils/menuTransformer
 */

import type { AppRouteRecord, RouteMeta } from '@/types/router'
import { RoutesAlias } from '@/router/routesAlias'

/** 菜单类型常量（对齐后端 MenuTreeVO.menuType） */
const MENU_TYPE_DIRECTORY = 0
const MENU_TYPE_PAGE = 1
const MENU_TYPE_BUTTON = 2

/** 可见性常量（对齐后端 MenuTreeVO.visible） */
const VISIBLE_HIDDEN = 0
const VISIBLE_SHOWN = 1

/**
 * 将后端菜单树转换为前端路由记录列表
 *
 * @param menuTree 后端 MenuTreeVO 数组
 * @returns 前端 AppRouteRecord 数组（按钮节点不生成路由，权限合并到父级 authList）
 */
export function transformMenuTree(menuTree: Api.SystemManage.MenuTreeNode[]): AppRouteRecord[] {
  if (!menuTree || !Array.isArray(menuTree)) return []

  // 先按 sort 排序原始数据，再转换
  const sorted = [...menuTree].sort((a, b) => (a.sort ?? 999) - (b.sort ?? 999))

  return sorted
    .filter((node) => node.menuType !== MENU_TYPE_BUTTON) // 按钮不生成路由
    .map((node) => transformNode(node))
}

/**
 * 转换单个菜单节点
 */
function transformNode(node: Api.SystemManage.MenuTreeNode): AppRouteRecord {
  const meta: RouteMeta = {
    title: node.menuName,
    icon: node.icon || '',
    isHide: node.visible === VISIBLE_HIDDEN,
    // 按钮权限从子节点中收集
    authList: collectButtonPermissions(node.children || []),
    roles: [] // 后端模式下角色过滤由后端控制
  }

  // 目录类型（menuType=0）
  if (node.menuType === MENU_TYPE_DIRECTORY) {
    const route: AppRouteRecord = {
      id: node.id,
      path: node.path || `/${node.menuCode}`,
      name: node.menuCode,
      meta,
      component: RoutesAlias.Layout,
      redirect: undefined,
      children: transformMenuTree(node.children || [])
    }

    // 推导默认跳转地址
    if (route.children && route.children.length > 0) {
      const firstVisible = route.children.find(
        (c) => !c.meta.isHide && c.component !== RoutesAlias.Layout
      )
      if (firstVisible) {
        route.redirect = firstVisible.path
      }
    }

    return route
  }

  // 菜单类型（menuType=1）
  if (node.menuType === MENU_TYPE_PAGE) {
    const route: AppRouteRecord = {
      id: node.id,
      path: node.path || node.menuCode,
      name: node.menuCode,
      meta,
      component: node.component || '',
      children: transformMenuTree(node.children || [])
    }

    // 如果有外链
    if (node.path?.startsWith('http://') || node.path?.startsWith('https://')) {
      meta.link = node.path
      meta.isIframe = false
    }

    return route
  }

  // 其他类型作为普通路由
  return {
    id: node.id,
    path: node.path || node.menuCode,
    name: node.menuCode,
    meta,
    component: node.component || ''
  }
}

/**
 * 从按钮类型子节点中收集权限标识
 *
 * menuType=2 的节点不生成路由，但其 permission 值
 * 被收集到父级菜单的 authList 中。
 *
 * @param children 子节点列表
 * @returns 权限列表 [{ title, authMark }]
 */
function collectButtonPermissions(
  children: Api.SystemManage.MenuTreeNode[]
): Array<{ title: string; authMark: string }> {
  return children
    .filter((child) => child.menuType === MENU_TYPE_BUTTON && child.permission)
    .map((child) => ({
      title: child.menuName,
      authMark: child.permission
    }))
}

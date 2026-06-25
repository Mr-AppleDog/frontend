import request from '@/utils/http'
import { useUserStore } from '@/store/modules/user'

// ===================== 用户管理 =====================
// ⚠️ API 规范：资源复数 users；写入统一 POST；更新 /update、删除 /delete 结尾
// ⚠️ id 类型 number | string：后端 Long 序列化为 String（hotfix05），前端 id 实际为 string，
//    用 number | string 兼容（拼路径/传 body 均可，后端 Jackson 反序列化 string→Long）
// ⚠️ 三 realm 分流（hotfix07）：平台超管（realm=PLATFORM）走 /v1/platform/users（PlatformUserController, 查 sys_user），
//   租户走 /v1/users（UserController, 查 tenant_user）。realm 来自 user store（登录时存入）。
//   按钮权限码仍用 tenant:user:*（后端菜单未分平台/租户两套 permission，平台超管 permissions 全是 tenant:* 码；
//   super_admin 走 @perm 通配放行平台接口，G 阶段再做权限码前缀分裂）—— 与角色管理一致

/**
 * 用户接口 base 路径 — 按当前用户 realm 分流
 * platform → /auth/v1/platform/users（平台用户，查 sys_user）
 * 其他（tenant/''）→ /auth/v1/users（租户用户，查 tenant_user）
 */
const userBase = () =>
  useUserStore().realm === 'PLATFORM' ? '/auth/v1/platform/users' : '/auth/v1/users'

/** 获取用户列表（GET {userBase}/list，分页参数 pageNum/pageSize） */
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: `${userBase()}/list`,
    params
  })
}

/** 创建用户（POST，按 realm 分流：平台→/v1/platform/users，租户→/v1/auth/register 自助注册接口） */
export function fetchCreateUser(data: {
  username: string
  password: string
  realName: string
  phone?: string
  email?: string
}) {
  // ⚠️ 租户端 create 仍走 /auth/v1/auth/register（建 tenant_user，现状能跑）；平台端走 /v1/platform/users（建 sys_user）
  //    未来 B/G 阶段可统一租户 create 到 POST /v1/users（本次不扩大范围）
  const url =
    useUserStore().realm === 'PLATFORM' ? '/auth/v1/platform/users' : '/auth/v1/auth/register'
  return request.post<{ msg: string }>({ url, data })
}

/** 更新用户（POST {userBase}/{id}/update，body） */
export function fetchUpdateUser(
  id: number | string,
  data: { realName?: string; phone?: string; email?: string; status?: number }
) {
  return request.post<{ msg: string }>({
    url: `${userBase()}/${id}/update`,
    data
  })
}

/** 删除用户（POST {userBase}/{id}/delete，无 body） */
export function fetchDeleteUser(id: number | string) {
  return request.post<{ msg: string }>({
    url: `${userBase()}/${id}/delete`
  })
}

/** 给用户分配角色（单角色，POST {userBase}/{userId}/roles/{roleId}，path 取两 id；目前前端未使用，保留分流） */
export function fetchAssignRoleToUser(data: { userId: number | string; roleId: number | string }) {
  return request.post<{ msg: string }>({
    url: `${userBase()}/${data.userId}/roles/${data.roleId}`
  })
}

/** 查询用户已分配的角色ID列表（GET {userBase}/{id}/roles） */
export function fetchGetUserRoles(userId: number | string) {
  return request.get<(number | string)[]>({
    url: `${userBase()}/${userId}/roles`
  })
}

/** 给用户分配角色（POST {userBase}/{id}/assign-roles，body 全量覆盖） */
export function fetchAssignRolesToUser(userId: number | string, roleIds: (number | string)[]) {
  return request.post<{ msg: string }>({
    url: `${userBase()}/${userId}/assign-roles`,
    data: { roleIds }
  })
}

// ===================== 角色管理 =====================
// ⚠️ 资源复数 roles；更新 /update、删除 /delete；分配菜单 /assign-menus（{id} 在 path）
// ⚠️ 三 realm 分流：平台超管（realm=PLATFORM）走 /v1/platform/roles（PlatformRoleController，查 sys_role），
//   租户走 /v1/roles（RoleController，查 tenant_role）。realm 来自 user store（登录时存入）。
//   按钮权限码仍用 tenant:role:*（后端菜单未分平台/租户两套 permission，平台超管 permissions 全是 tenant:* 码；
//   super_admin 走 @perm 通配放行平台接口，G 阶段再做权限码前缀分裂）

/**
 * 角色接口 base 路径 — 按当前用户 realm 分流
 * platform → /auth/v1/platform/roles（平台角色，super_admin 在此）
 * 其他（tenant/''）→ /auth/v1/roles（租户角色）
 */
const roleBase = () =>
  useUserStore().realm === 'PLATFORM' ? '/auth/v1/platform/roles' : '/auth/v1/roles'

/**
 * 获取角色列表（GET {roleBase}/list，返回全量无分页）
 * 按当前用户 realm 分流：平台超管→平台角色，租户→租户角色
 * ⚠️ useTable 用 apiFn 第一参数推导搜索参数类型（InferApiParams），故本函数须保持无参，
 *   加参会污染 TParams 推导导致 replaceSearchParams 类型报错
 */
export function fetchGetRoleList() {
  return request.get<Api.SystemManage.RoleList>({
    url: `${roleBase()}/list`
  })
}

/**
 * 获取租户角色列表（固定 /v1/roles/list，不分流）
 * 用于 user-role-dialog 给租户用户分配角色：用户管理页只显示租户用户，
 *   分配的必须是租户角色；若用 fetchGetRoleList，平台超管登录时会取平台角色(super_admin)
 *   塞进 tenant_user_role 造成数据错乱
 */
export function fetchGetTenantRoleList() {
  return request.get<Api.SystemManage.RoleList>({
    url: '/auth/v1/roles/list'
  })
}

/** 创建角色（POST {roleBase}） */
export function fetchCreateRole(data: { roleName: string; roleCode: string; remark?: string }) {
  return request.post<{ msg: string }>({
    url: roleBase(),
    data
  })
}

/** 更新角色（POST {roleBase}/{id}/update） */
export function fetchUpdateRole(
  id: number | string,
  data: { roleName?: string; roleCode?: string; status?: number; remark?: string }
) {
  return request.post<{ msg: string }>({
    url: `${roleBase()}/${id}/update`,
    data
  })
}

/** 删除角色（POST {roleBase}/{id}/delete） */
export function fetchDeleteRole(id: number | string) {
  return request.post<{ msg: string }>({
    url: `${roleBase()}/${id}/delete`
  })
}

/** 获取角色已分配的菜单ID列表（GET {roleBase}/{id}/menus） */
export function fetchGetRoleMenuIds(roleId: number | string) {
  return request.get<(number | string)[]>({
    url: `${roleBase()}/${roleId}/menus`
  })
}

/** 给角色分配菜单（POST {roleBase}/{id}/assign-menus，body 只 menuIds） */
export function fetchAssignMenusToRole(data: {
  roleId: number | string
  menuIds: (number | string)[]
}) {
  return request.post<{ msg: string }>({
    url: `${roleBase()}/${data.roleId}/assign-menus`,
    data: { menuIds: data.menuIds }
  })
}

// ===================== 菜单管理 =====================
// ⚠️ 资源复数 menus；更新 /update、删除 /delete

/** 获取菜单树（GET /v1/menus/tree） */
export function fetchGetMenuTree() {
  return request.get<Api.SystemManage.MenuTreeNode[]>({
    url: '/auth/v1/menus/tree'
  })
}

/** 获取菜单平铺列表（GET /v1/menus/list） */
export function fetchGetMenuList() {
  return request.get<Api.SystemManage.MenuTreeNode[]>({
    url: '/auth/v1/menus/list'
  })
}

/** 创建菜单（POST /v1/menus） */
export function fetchCreateMenu(data: {
  parentId: number | string
  menuName: string
  menuCode: string
  menuType: number
  path?: string
  component?: string
  icon?: string
  visible?: number
  permission?: string
}) {
  return request.post<{ msg: string }>({
    url: '/auth/v1/menus',
    data
  })
}

/** 更新菜单（POST /v1/menus/{id}/update） */
export function fetchUpdateMenu(
  id: number | string,
  data: {
    menuName?: string
    menuCode?: string
    menuType?: number
    path?: string
    component?: string
    icon?: string
    sort?: number
    visible?: number
    permission?: string
  }
) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/menus/${id}/update`,
    data
  })
}

/** 删除菜单（POST /v1/menus/{id}/delete） */
export function fetchDeleteMenu(id: number | string) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/menus/${id}/delete`
  })
}

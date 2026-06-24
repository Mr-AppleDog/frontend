import request from '@/utils/http'

// ===================== 用户管理 =====================
// ⚠️ API 规范：资源复数 users；写入统一 POST；更新 /update、删除 /delete 结尾
// ⚠️ id 类型 number | string：后端 Long 序列化为 String（hotfix05），前端 id 实际为 string，
//    用 number | string 兼容（拼路径/传 body 均可，后端 Jackson 反序列化 string→Long）

/** 获取用户列表（GET /v1/users/list，分页参数 pageNum/pageSize） */
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/auth/v1/users/list',
    params
  })
}

/** 创建用户（POST /v1/auth/register，body） */
export function fetchCreateUser(data: {
  username: string
  password: string
  realName: string
  phone?: string
  email?: string
}) {
  return request.post<{ msg: string }>({
    url: '/auth/v1/auth/register',
    data
  })
}

/** 更新用户（POST /v1/users/{id}/update，body） */
export function fetchUpdateUser(
  id: number | string,
  data: { realName?: string; phone?: string; email?: string; status?: number }
) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/users/${id}/update`,
    data
  })
}

/** 删除用户（POST /v1/users/{id}/delete，无 body） */
export function fetchDeleteUser(id: number | string) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/users/${id}/delete`
  })
}

/** 给用户分配角色（POST /v1/users/{userId}/roles/{roleId}，path 取两 id） */
export function fetchAssignRoleToUser(data: { userId: number | string; roleId: number | string }) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/users/${data.userId}/roles/${data.roleId}`
  })
}

/** 查询用户已分配的角色ID列表（GET /v1/users/{id}/roles） */
export function fetchGetUserRoles(userId: number | string) {
  return request.get<(number | string)[]>({
    url: `/auth/v1/users/${userId}/roles`
  })
}

/** 给用户分配角色（POST /v1/users/{id}/assign-roles，body 全量覆盖） */
export function fetchAssignRolesToUser(userId: number | string, roleIds: (number | string)[]) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/users/${userId}/assign-roles`,
    data: { roleIds }
  })
}

// ===================== 角色管理 =====================
// ⚠️ 资源复数 roles；更新 /update、删除 /delete；分配菜单 /assign-menus（{id} 在 path）

/** 获取角色列表（GET /v1/roles/list，返回全量无分页） */
export function fetchGetRoleList() {
  return request.get<Api.SystemManage.RoleList>({
    url: '/auth/v1/roles/list'
  })
}

/** 创建角色（POST /v1/roles） */
export function fetchCreateRole(data: { roleName: string; roleCode: string; remark?: string }) {
  return request.post<{ msg: string }>({
    url: '/auth/v1/roles',
    data
  })
}

/** 更新角色（POST /v1/roles/{id}/update） */
export function fetchUpdateRole(
  id: number | string,
  data: { roleName?: string; roleCode?: string; status?: number; remark?: string }
) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/roles/${id}/update`,
    data
  })
}

/** 删除角色（POST /v1/roles/{id}/delete） */
export function fetchDeleteRole(id: number | string) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/roles/${id}/delete`
  })
}

/** 获取角色已分配的菜单ID列表（GET /v1/roles/{id}/menus） */
export function fetchGetRoleMenuIds(roleId: number | string) {
  return request.get<(number | string)[]>({
    url: `/auth/v1/roles/${roleId}/menus`
  })
}

/** 给角色分配菜单（POST /v1/roles/{id}/assign-menus，body 只 menuIds） */
export function fetchAssignMenusToRole(data: {
  roleId: number | string
  menuIds: (number | string)[]
}) {
  return request.post<{ msg: string }>({
    url: `/auth/v1/roles/${data.roleId}/assign-menus`,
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

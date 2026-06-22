import request from '@/utils/http'

// ===================== 用户管理 =====================

/** 获取用户列表（对齐后端 UserController /user/list，分页参数 pageNum/pageSize） */
export function fetchGetUserList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/user/list',
    params
  })
}

/** 创建用户（对齐后端 RegisterDTO） */
export function fetchCreateUser(data: {
  username: string
  password: string
  realName: string
  phone?: string
  email?: string
}) {
  return request.post<{ msg: string }>({
    url: '/auth/register',
    params: data
  })
}

/** 更新用户（对齐后端 UserController /user/{id}） */
export function fetchUpdateUser(
  id: number,
  data: { realName?: string; phone?: string; email?: string; status?: number }
) {
  return request.put<{ msg: string }>({
    url: `/user/${id}`,
    params: data
  })
}

/** 删除用户 */
export function fetchDeleteUser(id: number) {
  return request.del<{ msg: string }>({
    url: `/user/${id}`
  })
}

/** 给用户分配角色（对齐后端 /role/assignUser） */
export function fetchAssignRoleToUser(data: { userId: number; roleId: number }) {
  return request.post<{ msg: string }>({
    url: '/role/assignUser',
    params: data
  })
}

// ===================== 角色管理 =====================

/** 获取角色列表（对齐后端 RoleController /role/list，返回全量无分页） */
export function fetchGetRoleList() {
  return request.get<Api.SystemManage.RoleList>({
    url: '/role/list'
  })
}

/** 创建角色（对齐后端 RoleCreateDTO） */
export function fetchCreateRole(data: { roleName: string; roleCode: string; remark?: string }) {
  return request.post<{ msg: string }>({
    url: '/role',
    params: data
  })
}

/** 更新角色 */
export function fetchUpdateRole(
  id: number,
  data: { roleName?: string; roleCode?: string; status?: number; remark?: string }
) {
  return request.put<{ msg: string }>({
    url: `/role/${id}`,
    params: data
  })
}

/** 删除角色 */
export function fetchDeleteRole(id: number) {
  return request.del<{ msg: string }>({
    url: `/role/${id}`
  })
}

/** 获取角色已分配的菜单ID列表 */
export function fetchGetRoleMenuIds(roleId: number) {
  return request.get<number[]>({
    url: `/role/${roleId}/menus`
  })
}

/** 给角色分配菜单（对齐后端 AssignMenuDTO） */
export function fetchAssignMenusToRole(data: { roleId: number; menuIds: number[] }) {
  return request.post<{ msg: string }>({
    url: '/role/assignMenus',
    params: data
  })
}

// ===================== 菜单管理 =====================

/** 获取菜单树（对齐后端 MenuController /menu/tree） */
export function fetchGetMenuTree() {
  return request.get<Api.SystemManage.MenuTreeNode[]>({
    url: '/menu/tree'
  })
}

/** 获取菜单平铺列表 */
export function fetchGetMenuList() {
  return request.get<Api.SystemManage.MenuTreeNode[]>({
    url: '/menu/list'
  })
}

/** 创建菜单（对齐后端 MenuCreateDTO） */
export function fetchCreateMenu(data: {
  parentId: number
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
    url: '/menu',
    params: data
  })
}

/** 更新菜单 */
export function fetchUpdateMenu(
  id: number,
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
  return request.put<{ msg: string }>({
    url: `/menu/${id}`,
    params: data
  })
}

/** 删除菜单 */
export function fetchDeleteMenu(id: number) {
  return request.del<{ msg: string }>({
    url: `/menu/${id}`
  })
}

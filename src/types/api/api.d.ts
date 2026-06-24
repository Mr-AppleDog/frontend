/**
 * API 接口类型定义模块
 *
 * 提供所有后端接口的类型定义
 *
 * ## 主要功能
 *
 * - 通用类型（分页参数、响应结构等）
 * - 认证类型（登录、用户信息等）
 * - 系统管理类型（用户、角色等）
 * - 全局命名空间声明
 *
 * ## 使用场景
 *
 * - API 请求参数类型约束
 * - API 响应数据类型定义
 * - 接口文档类型同步
 *
 * ## 注意事项
 *
 * - 在 .vue 文件使用需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 * - 使用全局命名空间，无需导入即可使用
 *
 * ## 使用方式
 *
 * ```typescript
 * const params: Api.Auth.LoginParams = { userName: 'admin', password: '123456' }
 * const response: Api.Auth.UserInfo = await fetchUserInfo()
 * ```
 *
 * @module types/api/api
 * @author Art Design Pro Team
 */

declare namespace Api {
  /** 通用类型 */
  namespace Common {
    /** 分页参数 */
    interface PaginationParams {
      /** 当前页码（后端参数名 pageNum） */
      pageNum: number
      /** 每页条数（后端参数名 pageSize） */
      pageSize: number
      /** 总条数（响应字段） */
      total: number
    }

    /** 通用搜索参数 */
    type CommonSearchParams = Pick<PaginationParams, 'pageNum' | 'pageSize'>

    /** 分页响应基础结构（对齐后端 PageResult） */
    interface PaginatedResponse<T = any> {
      list: T[]
      total: number
      page: number
      pageSize: number
    }

    /** 启用状态：0=正常 1=禁用 */
    type EnableStatus = 0 | 1
  }

  /** 认证类型 */
  namespace Auth {
    /** 登录参数（对齐后端 LoginDTO：字段名 username） */
    interface LoginParams {
      username: string
      password: string
    }

    /** 登录响应（对齐后端 LoginVO；userId/tenantId 为字符串 — 后端 Long→String 序列化，hotfix05） */
    interface LoginResponse {
      token: string
      userId: string
      userName: string
      tenantId: string
    }

    /** 用户信息（对齐后端 UserInfoVO；userId/tenantId 为字符串） */
    interface UserInfo {
      userId: string
      userName: string
      loginName: string
      tenantId: string
      roles: string[]
      permissions: string[]
      /** 用户邮箱（前端展示用，后端如有返回则自动填充） */
      email?: string
      /** 用户头像（前端展示用） */
      avatar?: string
    }
  }

  /** 系统管理类型 */
  namespace SystemManage {
    /** 用户列表（对齐后端 PageResult<User>） */
    type UserList = Api.Common.PaginatedResponse<UserListItem>

    /** 用户列表项（对齐后端 User 实体；id/tenantId 为字符串 — Long→String 序列化） */
    interface UserListItem {
      id: string
      tenantId: string
      username: string
      realName: string
      phone: string
      email: string
      status: number
      createByName: string
      createTime: string
      updateByName: string
      updateTime: string
    }

    /** 用户搜索参数 */
    type UserSearchParams = Partial<
      Pick<UserListItem, 'id' | 'username' | 'realName' | 'phone' | 'email' | 'status'> &
        Api.Common.CommonSearchParams
    >

    /** 角色列表（后端返回 List<Role>，无分页） */
    type RoleList = RoleListItem[]

    /** 角色列表项（对齐后端 Role 实体；id/tenantId 为字符串） */
    interface RoleListItem {
      id: string
      tenantId: string
      roleName: string
      roleCode: string
      status: number
      remark: string
      createByName: string
      createTime: string
    }

    /** 角色搜索参数 */
    type RoleSearchParams = Partial<
      Pick<RoleListItem, 'roleName' | 'roleCode' | 'status'> & Api.Common.CommonSearchParams
    >

    /** 菜单树节点（对齐后端 MenuTreeVO；id/parentId 为字符串） */
    interface MenuTreeNode {
      id: string
      parentId: string
      menuName: string
      menuCode: string
      menuType: number
      path: string
      component: string
      icon: string
      sort: number
      visible: number
      permission: string
      children: MenuTreeNode[]
    }
  }
}

import request from '@/utils/http'

/**
 * 登录（对齐后端 AuthController /auth/login）
 * @param params 登录参数 { username, password }
 * @returns 登录响应 { token, userId, userName, tenantId }
 */
export function fetchLogin(params: Api.Auth.LoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/auth/login',
    params
  })
}

/**
 * 获取用户信息（对齐后端 UserController /user/info）
 * @returns 用户信息 { userId, userName, loginName, tenantId, roles, permissions }
 */
export function fetchGetUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/user/info'
  })
}

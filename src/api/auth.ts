import request from '@/utils/http'

/**
 * 登录（对齐后端 POST /v1/auth/login）
 * @returns 登录响应 { token, userId, userName, tenantId }
 */
export function fetchLogin(params: Api.Auth.LoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/auth/v1/auth/login',
    params
  })
}

/**
 * 获取当前用户信息（对齐后端 GET /v1/users/me）
 * @returns 用户信息 { userId, userName, loginName, tenantId, roles, permissions }
 */
export function fetchGetUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/auth/v1/users/me'
  })
}

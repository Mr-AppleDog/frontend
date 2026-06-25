import request from '@/utils/http'

/**
 * 租户用户登录（对齐后端 POST /v1/auth/login，TenantLoginDTO）
 * @param params { tenantCode, username, password }
 * @returns { token, userId, userName, tenantId, realm }
 */
export function fetchTenantLogin(params: Api.Auth.TenantLoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/auth/v1/auth/login',
    params
  })
}

/**
 * 平台管理员登录（对齐后端 POST /v1/auth/platform/login，PlatformLoginDTO）
 * @param params { username, password }
 * @returns { token, userId, userName, tenantId, realm }
 */
export function fetchPlatformLogin(params: Api.Auth.PlatformLoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/auth/v1/auth/platform/login',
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

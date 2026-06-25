/**
 * 公共路由别名
 # 存放系统级公共路由路径，如布局容器、登录页等   
 */
export enum RoutesAlias {
  Layout = '/index/index', // 布局容器
  Login = '/auth/login', // 管理员（平台）登录页
  TenantLogin = '/auth/tenant-login' // 租户登录页（默认入口）
}

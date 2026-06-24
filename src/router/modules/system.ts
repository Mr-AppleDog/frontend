import { AppRouteRecord } from '@/types/router'

export const systemRoutes: AppRouteRecord = {
  path: '/system',
  name: 'System',
  component: '/index/index',
  meta: {
    title: 'menus.system.title',
    icon: 'ri:user-3-line',
    roles: ['super_admin']
  },
  children: [
    {
      path: 'user',
      name: 'User',
      component: '/system/user',
      meta: {
        title: 'menus.system.user',
        keepAlive: true,
        roles: ['super_admin'],
        authList: [
          { title: '新增', authMark: 'tenant:user:add' },
          { title: '编辑', authMark: 'tenant:user:edit' },
          { title: '删除', authMark: 'tenant:user:delete' }
        ]
      }
    },
    {
      path: 'role',
      name: 'Role',
      component: '/system/role',
      meta: {
        title: 'menus.system.role',
        keepAlive: true,
        roles: ['super_admin'],
        authList: [
          { title: '新增', authMark: 'tenant:role:add' },
          { title: '编辑', authMark: 'tenant:role:edit' },
          { title: '删除', authMark: 'tenant:role:delete' }
        ]
      }
    },
    {
      path: 'user-center',
      name: 'UserCenter',
      component: '/system/user-center',
      meta: {
        title: 'menus.system.userCenter',
        isHide: true,
        keepAlive: true,
        isHideTab: true
      }
    },
    {
      path: 'menu',
      name: 'Menus',
      component: '/system/menu',
      meta: {
        title: 'menus.system.menu',
        keepAlive: true,
        roles: ['super_admin'],
        authList: [
          { title: '新增', authMark: 'tenant:menu:add' },
          { title: '编辑', authMark: 'tenant:menu:edit' },
          { title: '删除', authMark: 'tenant:menu:delete' }
        ]
      }
    }
  ]
}

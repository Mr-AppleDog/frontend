import { AppRouteRecord } from '@/types/router'

export const systemRoutes: AppRouteRecord = {
  path: '/system',
  name: 'System',
  component: '/index/index',
  meta: {
    title: 'menus.system.title',
    icon: 'ri:user-3-line',
    roles: ['ADMIN']
  },
  children: [
    {
      path: 'user',
      name: 'User',
      component: '/system/user',
      meta: {
        title: 'menus.system.user',
        keepAlive: true,
        roles: ['ADMIN'],
        authList: [
          { title: '新增', authMark: 'sys:user:add' },
          { title: '编辑', authMark: 'sys:user:edit' },
          { title: '删除', authMark: 'sys:user:delete' }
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
        roles: ['ADMIN'],
        authList: [
          { title: '新增', authMark: 'sys:role:add' },
          { title: '编辑', authMark: 'sys:role:edit' },
          { title: '删除', authMark: 'sys:role:delete' }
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
        roles: ['ADMIN'],
        authList: [
          { title: '新增', authMark: 'sys:menu:add' },
          { title: '编辑', authMark: 'sys:menu:edit' },
          { title: '删除', authMark: 'sys:menu:delete' }
        ]
      }
    }
  ]
}

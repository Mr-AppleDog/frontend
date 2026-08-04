# 昆仑（Kunlun）前端

昆仑校园 SaaS 平台前端，基于 [art-design-pro](https://github.com/Daymychen/art-design-pro) 模板二次开发。

## 技术栈

- Vue 3.5
- Vite 7
- TypeScript 5.6
- Element Plus 2.11
- Pinia 3（持久化 `pinia-plugin-persistedstate`）
- Vue Router 4.5
- TailwindCSS 4
- ECharts 6
- Vue I18n 9（zh / en）
- Axios、Husky + Commitizen + lint-staged

## 环境要求

- Node ≥ 20.19.0
- pnpm ≥ 8.8.0

## 快速开始

```bash
pnpm install
pnpm dev       # 本地开发，自动打开浏览器
pnpm build     # vue-tsc 类型检查 + 打包
pnpm serve     # 预览构建产物
pnpm lint      # ESLint 检查
pnpm fix       # ESLint 自动修复
```

## 工程结构

```
src/
├── api/           接口封装（按模块：auth / system-manage …）
├── views/         页面
├── components/    通用组件
├── router/        路由
├── store/         Pinia 状态
├── locales/       i18n（zh / en）
├── hooks/         组合式函数
├── directives/    自定义指令（v-auth 权限等）
├── utils/         工具
├── plugins/       插件
├── config/        全局配置
├── enums/         枚举
├── types/         类型
├── assets/        静态资源
└── mock/          mock
```

## 接口与代理

开发环境统一经**网关 `8010`**，按模块前缀路由：

- `/auth/**` → 网关 → 认证服务 8081
- `/base/**` → 网关 → SaaS 核心服务 8082

相关环境变量见 `.env.development`（`VITE_GATEWAY_URL` 等）。前端接口路径已带 `/v1` 版本前缀，网关 `StripPrefix=1` 剥模块前缀后下游收 `/v1/...`。

## 后端

后端仓库：[Mr-AppleDog/backend](https://github.com/Mr-AppleDog/backend)。

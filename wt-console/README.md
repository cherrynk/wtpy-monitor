# WonderTrader 实盘监控台

基于 React 18 + TypeScript + Vite 的实盘监控前端，用于展示策略运行状态与交易数据，支持暗黑模式与 WebSocket 实时更新。

## 技术栈

- **React 18** + **TypeScript**
- **Vite** 构建
- **Zustand** 状态管理（登录、主题、监控数据）
- **ECharts** 图表
- **React Router** 路由
- **Axios** REST 请求
- **WebSocket** 预留实时推送

## 目录结构

```
src/
├── api/           # REST 客户端与接口（client.ts, endpoints.ts）
├── components/    # 布局、图表、通用组件
│   ├── Layout/   # Sidebar, MainLayout
│   └── Charts/   # ECharts 封装
├── hooks/        # useWebSocket, useThemeEffect
├── pages/        # Login, Monitor, Placeholder
├── store/        # authStore, themeStore, monitorStore
├── styles/       # variables.css, global.css
├── types/        # API 类型定义
└── utils/        # ws 工具（预留）
```

## 环境变量（可选）

在项目根目录创建 `.env` 或 `.env.local`：

- `VITE_API_BASE_URL`：后端 REST 基地址，默认 `http://106.75.241.22:8099`
- `VITE_WS_URL`：WebSocket 基地址，默认 `ws://106.75.241.22:8099/ws`

## 开发与构建

```bash
# 安装依赖
npm install

# 开发
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview
```

## 默认账号

- 用户名：`superman`
- 密码：`Helloworld!`

登录请求会向后端 `POST /mgr/login` 发送 `loginid` 与 MD5 加密后的 `passwd`。

## 后端接口预留

- **REST**：`src/api/endpoints.ts` 中已预留登录、通道持仓等，可按实际 WonderTrader 接口扩展。
- **WebSocket**：`src/utils/ws.ts`、`src/hooks/useWebSocket.ts` 预留连接与重连，用于行情/成交/持仓推送。

## 暗黑模式

顶部栏右侧提供主题切换按钮，偏好会持久化到本地存储。

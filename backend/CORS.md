# 后端 CORS 说明（直连时用）

前端已改为**开发环境走 Vite 代理**，不再直连后端，从而避免 CORS。

若你需要**直连后端**（例如生产前后端分离部署），请在后端做以下任一方式。

## 1. 使用 Starlette 自带 CORSMiddleware（推荐）

在 WtMonSvr 里挂 CORS 时注意：

- **CORSMiddleware 必须最先挂**（`app.add_middleware(CORSMiddleware, ...)` 写在 GZip、Session 等之前），这样 OPTIONS 和普通请求都会带上 CORS 头。
- **allow_origins** 必须包含浏览器请求里的 **Origin 一字不差**（协议+域名+端口，无末尾斜杠），例如：
  - 页面是 `http://localhost:5173` → 列表里要有 `http://localhost:5173`
  - 页面是 `http://192.168.200.5:5173` → 要有 `http://192.168.200.5:5173`
- 带 Cookie 时不能写 `allow_origins=["*"]`，必须写具体来源；且需 `allow_credentials=True`。

示例：

```python
from starlette.middleware.cors import CORSMiddleware

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://192.168.200.5:5173",
    "http://192.168.200.59:5173",
    "http://106.75.241.22:8099",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# 再挂 GZip、Session 等
```

## 2. 自定义 CORS 中间件（可选）

若自带中间件仍有问题，可用下面自定义中间件，在**最先挂**（最先 add_middleware）：

```python
import os
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

def _cors_origins():
    s = os.environ.get(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://192.168.200.5:5173,http://192.168.200.59:5173,http://106.75.241.22:8099",
    )
    return [x.strip() for x in s.split(",") if x.strip()]

class CustomCORSMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        origin = request.headers.get("origin", "")
        allowed = _cors_origins()
        if request.method == "OPTIONS":
            resp = Response(status_code=204)
        else:
            resp = await call_next(request)
        if origin and origin in allowed:
            resp.headers["Access-Control-Allow-Origin"] = origin
            resp.headers["Access-Control-Allow-Credentials"] = "true"
            resp.headers["Access-Control-Expose-Headers"] = "*"
            if request.method == "OPTIONS":
                resp.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
                resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, Accept"
                resp.headers["Access-Control-Max-Age"] = "86400"
        return resp
```

## 3. 如何确认当前页的 Origin

浏览器开发者工具 → Network → 选中报 CORS 的那条请求 → Request Headers 里看 **Origin**，把该值加入后端 `allow_origins` 并重启后端。

## 4. 前端直连时的配置

直连时在 `.env` 或构建环境里设置：

- `VITE_API_BASE_URL=http://后端地址:端口`（例如 `http://106.75.241.22:8099`）
- `VITE_WS_URL=ws://后端地址:端口/ws`

并确保该页面的 Origin 已加入后端 CORS 白名单。

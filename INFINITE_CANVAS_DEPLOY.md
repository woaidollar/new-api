# NewAPI 与 Infinite Canvas 联合部署

默认 Dockerfile 会构建 NewAPI 和 Infinite Canvas 纯 Web 版，并将画布静态资源嵌入 NewAPI 服务。源码位于 `infinite-canvas/`。

正式服务器可按 [GHCR 部署说明](deploy/GHCR_DEPLOY.md)拉取 GitHub 已构建的镜像，省去服务器上的编译。以下命令适用于本地构建。

## 一键构建

在 NewAPI 仓库根目录执行

```sh
docker compose up -d --build
```

访问 `https://你的域名/infinite-canvas/`。NewAPI 原有的 `/canvas` 页面保持独立。使用现有自定义 Compose 文件时，在对应项目目录执行 `docker compose -f 你的文件.yml up -d --build`，并确保应用服务使用本仓库的 Dockerfile 构建。保留原有数据库配置及卷。

宝塔 Nginx 站点应将此路径转发到 NewAPI，保留路径前缀。例如 NewAPI 监听 3000 时

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

若已有覆盖整个站点的反向代理，无需新增画布代理。检查 Nginx 配置后重载。

## 画布使用

在画布设置中填入 NewAPI 的兼容接口地址（通常为 `https://你的域名/v1`）和用户自己的 API Key。作品和渠道配置保存在浏览器中。当前画布未集成 NewAPI 登录或跨设备作品同步，调用费用由所填 Key 对应账户承担。

Infinite Canvas 来自 basketikun/infinite-canvas，保留其许可证和作者信息。

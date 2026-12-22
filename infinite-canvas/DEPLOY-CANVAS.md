# Infinite Canvas 二级目录部署

本分支基于 basketikun/infinite-canvas 的纯 Web 版，保留原作者信息和许可证。默认容器构建的访问前缀为 `/infinite-canvas/`。

## 本地验证

需要 Docker 和 Docker Compose。

```sh
docker compose -f compose.canvas.yml -p infinite-canvas-subpath up -d --build
```

打开 http://127.0.0.1:17372/infinite-canvas/ 。可通过 `CANVAS_PORT` 修改宿主机端口。停止服务可运行 `docker compose -f compose.canvas.yml -p infinite-canvas-subpath down`。

## 宝塔部署

在独立目录克隆本仓库，进入目录后执行上面的 Compose 命令。然后在站点的 Nginx 配置中加入以下内容，保留已有 NewAPI 的 location 配置。

```nginx
location = /infinite-canvas {
    return 301 /infinite-canvas/;
}

location /infinite-canvas/ {
    proxy_pass http://127.0.0.1:17372;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

检查 Nginx 配置语法并重载后，访问 `https://你的域名/infinite-canvas/`。代理地址末尾不要添加路径，容器需要收到完整的 `/infinite-canvas/` 前缀。

## 接入 NewAPI

在画布设置中添加模型渠道，填写 NewAPI 的 OpenAI 兼容地址和用户自己的 API Key。通常地址为 `https://你的域名/v1`，具体以 NewAPI 的接口配置为准。若接口与网页不同源，需在 API 服务端允许网页来源。

纯 Web 版的作品、渠道配置和密钥保存在各用户浏览器中。当前版本未集成 NewAPI 登录、余额展示或账号同步，调用费用由所填 API Key 对应的 NewAPI 账户承担。请勿把管理员密钥写入源码或公开配置。

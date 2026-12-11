# 5 分钟快速开始

本指南从本机 Docker 启动 New API，并完成第一次模型请求。生产环境部署请继续阅读[宝塔 / Docker 部署](/installation/BT)。

## 启动服务

确保 Docker 已安装，然后在终端运行：

` ` `bash
mkdir -p new-api-data
docker run --name new-api -d --restart unless-stopped -p 127.0.0.1:3000:3000 -e TZ=Asia/Shanghai -v "$(pwd)/new-api-data:/data" calciumion/new-api:latest
` ` `

此命令仅将服务绑定到本机，适合本地试用。数据目录挂载到 `/data`，用于保留本地数据库和配置。正式环境应设置并持久保存随机 `SESSION_SECRET`；详见[配置、备份与更新](/guide/operations)。

打开 `http://localhost:3000`，按初始化页面创建管理员账户。查看启动日志：

` ` `bash
docker logs -f new-api
` ` `

## 添加模型渠道

1. 在管理界面新增渠道，选择上游服务类型，并填写你有权使用的上游 API 凭证。
2. 为渠道配置可用模型和模型映射，运行渠道测试确认上游可达。
3. 将渠道加入一个分组，并确认模型价格与分组倍率符合预期。
4. 创建用户和 API Key，令 API Key 可访问相同分组及模型。

渠道是上游服务配置；客户端只使用 New API 签发的 API Key，不直接使用上游密钥。

## 发起第一次请求

将示例中的 API Key 和模型 ID 替换为控制台中的实际值：

` ` `bash
curl --fail-with-body http://localhost:3000/v1/chat/completions -H 'Authorization: Bearer YOUR_NEW_API_KEY' -H 'Content-Type: application/json' -d '{"model":"YOUR_ENABLED_MODEL","messages":[{"role":"user","content":"你好"}]}'
` ` `

OpenAI Responses 客户端可使用同一主机的 `/v1/responses`。其他协议、路径和兼容范围见[接口与请求示例](/guide/api-reference)。

## 常见问题

- **无法连接上游：** 检查渠道状态、上游凭证、模型映射和服务器出站网络。
- **模型不可用：** 检查 API Key 的分组权限以及渠道是否提供该模型。
- **请求提示额度不足：** 检查用户余额或订阅额度、分组倍率和模型定价。
- **需要局域网访问：** 将端口映射改为 `3000:3000`，并按网络环境配置防火墙；对公网提供服务时应配置 HTTPS 反向代理。

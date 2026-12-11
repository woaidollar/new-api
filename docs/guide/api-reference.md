# 接口与请求示例

New API 提供多种模型协议的兼容入口。具体可用接口取决于渠道类型、模型能力和上游支持情况。

## OpenAI 兼容接口

| 用途 | 方法与路径 |
| --- | --- |
| 查询可用模型 | `GET /v1/models` |
| Chat Completions | `POST /v1/chat/completions` |
| Responses | `POST /v1/responses` |
| Embeddings | `POST /v1/embeddings` |
| 图片生成 | `POST /v1/images/generations` |
| 音频生成 | `POST /v1/audio/speech` |
| 音频转写 | `POST /v1/audio/transcriptions` |

请求使用 New API 创建的 API Key：

` ` `bash
curl http://localhost:3000/v1/chat/completions -H 'Authorization: Bearer YOUR_NEW_API_KEY' -H 'Content-Type: application/json' -d '{"model":"YOUR_ENABLED_MODEL","messages":[{"role":"user","content":"Hello"}]}'
` ` `

流式请求可按接口规范设置 `stream: true`。客户端的 Base URL 通常为 `https://你的域名/v1`，本地调试时为 `http://localhost:3000/v1`。

## 其他协议

| 协议 | 常见路径 |
| --- | --- |
| Anthropic Messages | `POST /v1/messages` |
| Gemini | `POST /v1beta/models/{model}:generateContent` |
| Rerank | `POST /v1/rerank` |
| 视频或异步任务 | 由已安装的任务插件提供相应路径 |

协议转换能力取决于所选渠道、模型和请求字段；不同协议之间的工具、扩展字段及多模态能力不保证完全等价。

## OpenAPI 文件

- [API 定义（JSON）](/openapi/api.json)
- [中转接口定义（JSON）](/openapi/relay.json)

API Key 只能访问其权限范围内的模型。返回 `model_not_found` 时，请核对模型 ID、渠道模型映射和 API Key 分组。

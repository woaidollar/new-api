// Built-in interface messages. User-authored content is stored unchanged.
// Use en-US spelling and plain international English. Prefer direct instructions and avoid idioms.
export const canvasMessages: Record<string, readonly [string, string]> = {
  "编辑画布": ["Edit canvas", "編輯畫布"],
  "生成文本": ["Generate text", "生成文字"],
  "创建文本节点": ["Create text node", "建立文字節點"],
  "本机 Codex · 默认模型": ["Local Codex · Default model", "本機 Codex · 預設模型"],
  "向本机 Codex 发送消息": ["Message local Codex", "傳送訊息給本機 Codex"],
  "新建 Codex 对话": ["New Codex chat", "新增 Codex 對話"],
  "Codex 请求授权": ["Codex requests permission", "Codex 要求授權"],
  "处理中…": ["Working…", "處理中…"],
  "直接告诉 Codex 你想对这张画布做什么。": ["Tell Codex what to do on this canvas.", "直接告訴 Codex 你想在這張畫布上做什麼。"],
  "为当前画布新建 Codex 对话。": ["Start a Codex chat for this canvas.", "為目前的畫布建立 Codex 對話。"],
  "本机 Codex 模型": ["Local Codex model", "本機 Codex 模型"],
  "本机 Codex 历史": ["Local Codex history", "本機 Codex 紀錄"],
  "移除附件": ["Remove attachment", "移除附件"],
  "添加图片或文本文件": ["Attach images or text files", "新增圖片或文字檔"],
  "请分析附件。": ["Please analyze the attachments.", "請分析附件。"],
  "附件为空或格式不支持。": ["Empty or unsupported file.", "附件為空或格式不支援。"],
  "最多 6 个附件，图片共 18 MB，UTF-8 文本共 64 KB。": ["Up to 6 files, 18 MB of images and 64 KB of UTF-8 text in total.", "最多 6 個附件，圖片共 18 MB，UTF-8 文字共 64 KB。"],
  "无法读取 Codex 历史，请重新打开历史页。": ["Could not load Codex history. Reopen History to retry.", "無法讀取 Codex 紀錄，請重新開啟紀錄頁。"],
  "站内历史": ["Site history", "站內紀錄"],
  "在画布里使用 Codex 无需安装 MCP。仅从外部助手操作画布时，才需要执行对应命令并重启助手。": ["Codex in this canvas needs no manual MCP setup. To control the canvas from an external assistant, run its command and restart the assistant.", "在畫布中使用 Codex 無需安裝 MCP。從外部助手操作畫布時，請執行對應指令並重新啟動助手。"],
  "从外部助手操作画布（可选）": ["External assistants (optional)", "從外部助手操作畫布（選用）"],
  "本标签页暂存连接令牌，刷新后自动重连。断开连接会清除令牌。删除或提交生成任务前需要确认。": ["This tab keeps your token to reconnect after refresh. Disconnect to clear it. Deletions and generation require confirmation.", "此分頁暫存連線權杖，重新整理後自動連線。中斷連線會清除權杖。刪除或提交生成工作前需要確認。"],
  "打开画布后将自动连接。": ["Open a canvas to connect automatically.", "開啟畫布後會自動連線。"],
  "可先配对，再打开画布。": ["Pair first, then open a canvas.", "可先配對，再開啟畫布。"],
  "已配对": ["Paired", "已配對"],
  "Codex 请求失败，请重试。": ["Codex request failed. Try again.", "Codex 請求失敗，請再試一次。"],
  "正在连接 Codex…": ["Connecting to Codex…", "正在連線至 Codex…"],
  "Codex 未就绪": ["Codex not ready", "Codex 尚未就緒"],
  "Codex 已连接": ["Codex connected", "Codex 已連線"],
  "连接本地 Agent": ["Connect to a local Agent", "連線至本機 Agent"],
  "在终端运行命令，保持终端开启，再回到这里连接。": ["Run this command in a local terminal. Keep it open and return here to connect.", "在終端機執行指令，保持終端機開啟，再回到這裡連線。"],
  "复制命令": ["Copy command", "複製指令"],
  "命令已复制": ["Command copied", "已複製指令"],
  "请先打开一张画布。": ["Open a canvas first.", "請先開啟一張畫布。"],
  "将终端中的 Local URL 和 Connect token 两行一起粘贴到令牌框，或分别填写。浏览器询问时请允许访问本机。": ["Paste both terminal lines (Local URL and Connect token) into the token field, or enter them separately. Allow local network access if prompted.", "將終端機中的 Local URL 和 Connect token 兩行一起貼到權杖欄位，或分別填寫。瀏覽器詢問時，請允許存取本機網路。"],
  "本地地址": ["Local URL", "本機位址"],
  "连接令牌": ["Connection token", "連線權杖"],
  "隐藏令牌": ["Hide token", "隱藏權杖"],
  "显示令牌": ["Show token", "顯示權杖"],
  "连接后，助手可读取和编辑当前画布。删除和生成需要确认，离开画布会断开连接。": ["The assistant can read and edit this canvas. Deletion and generation require approval. Leaving the canvas disconnects the Agent.", "連線後，助手可讀取和編輯目前的畫布。刪除和生成前需經您確認，離開畫布即會中斷連線。"],
  "在 AI 助手中启用 MCP": ["Enable MCP in your AI assistant", "在 AI 助手中啟用 MCP"],
  "首次使用时，选择对应的命令注册画布工具，然后重启助手。已配置此 Agent 的用户可跳过。": ["Run the command for your assistant once to register the canvas tools, then restart the assistant. Skip this if already configured.", "首次使用時，請執行對應的指令以註冊畫布工具，再重新啟動助手。已設定此 Agent 即可略過。"],
  "允许本地 Agent 操作画布？": ["Allow the local Agent to make changes?", "允許本機 Agent 操作畫布嗎？"],
  "此次操作会删除节点或连线。": ["This will delete nodes or connections. ", "此操作將刪除節點或連線。"],
  "此次操作将提交生成任务，可能扣除账号余额。": ["This will start generation and may use your account balance.", "此操作將提交生成工作，可能會扣除帳戶餘額。"],
  "允许本次操作": ["Allow once", "允許這次操作"],
  "连接失败，请检查终端中的地址、令牌和浏览器本地网络权限。": ["Connection failed. Check the URL and token in your terminal and allow local network access in your browser.", "連線失敗。請檢查終端機中的位址、權杖及瀏覽器的本機網路存取權限。"],
  "端口上的服务不兼容。请关闭独立版画布，再运行上方的 Agent 命令。": ["Incompatible service on this port. Stop the standalone canvas and run the Agent command above.", "此連接埠的服務不相容。請關閉獨立版畫布，再執行上方的 Agent 指令。"],
  "连接令牌无效，请复制终端中的 Connect token。": ["Invalid token. Copy the Connect token from the terminal.", "連線權杖無效，請複製終端機中的 Connect token。"],
  "仅支持本机地址，例如 http://127.0.0.1:17371。": ["Use a loopback address such as http://127.0.0.1:17371.", "僅支援本機位址，例如 http://127.0.0.1:17371。"],
  "选择本站 API Key": ["Select an API key from your account", "選擇本站 API 金鑰"],
  "请在渠道设置中选择本站 API Key。": ["Select an API key from your account in Channel settings.", "請在渠道設定中選擇本站 API 金鑰。"],
  "选择本站 API Key 后会自动拉取模型列表。": ["Select an API key to load its models automatically.", "選擇本站 API 金鑰後會自動載入模型清單。"],
  "请从本站控制台打开画布并选择 API Key": ["Open the canvas in the dashboard to select an API key", "請從本站控制台開啟畫布並選擇 API 金鑰"],
  "密钥列表加载失败，请重试": ["Couldn’t load API keys. Try again.", "無法載入金鑰清單，請重試"],
  "正在加载密钥…": ["Loading API keys…", "正在載入金鑰…"],
  "暂无可用密钥，请先创建": ["No available API keys. Create one to get started.", "目前沒有可用的金鑰，請先建立"],
  "原密钥不可用，请重新选择": ["This API key is unavailable. Select another.", "原金鑰已無法使用，請重新選擇"],
  "创建新的 API Key": ["Create a new API key", "建立新的 API 金鑰"],
  "刷新密钥列表": ["Refresh API keys", "重新整理金鑰清單"],
  "创作数据仅保存在当前浏览器的 IndexedDB 本地数据库。清除当前浏览器缓存，将导致数据永久丢失。请定期下载备份。": [
    "Your creative data is stored only in this browser's local IndexedDB database. Clearing this browser's cache will permanently erase it. Download backups regularly.",
    "創作資料僅儲存在目前瀏覽器的 IndexedDB 本機資料庫。清除目前瀏覽器快取將導致資料永久遺失。請定期下載備份。"
  ],
  "隐私与数据保存": [
    "Privacy and data storage",
    "隱私與資料儲存"
  ],
  " · 共 {0} 条": [
    " · {0} total",
    " · 共 {0} 筆"
  ],
  "# 输入 Markdown": [
    "# Write Markdown here",
    "# 輸入 Markdown"
  ],
  "// 在这里编写脚本，return 返回生成结果。": [
    "// Write your script here. Use return to provide the result.",
    "// 在這裡撰寫腳本，並用 return 回傳生成結果。"
  ],
  "16 倍数对齐": [
    "Align to multiples of 16",
    "將尺寸調整為 16 的倍數"
  ],
  "360° 全景查看器": [
    "360° panorama viewer",
    "360° 全景檢視器"
  ],
  "3D 全景": [
    "3D panorama",
    "3D 全景"
  ],
  "3D 全景节点": [
    "3D panorama node",
    "3D 全景節點"
  ],
  "3D 导演台": [
    "3D Director Studio",
    "3D 導演台"
  ],
  "3D视口": [
    "3D viewport",
    "3D 檢視區"
  ],
  "3D视口原生坐标控件": [
    "Built-in 3D axis controls",
    "3D 檢視區內建座標控制項"
  ],
  "3D视口坐标切换按钮": [
    "Switch 3D viewport axes",
    "切換 3D 檢視區座標"
  ],
  "3D视口快捷工具": [
    "3D viewport shortcuts",
    "3D 檢視區快速工具"
  ],
  "95% 已完成调用的耗时不超过此值": [
    "95% of completed calls took this long or less.",
    "95% 的呼叫都能在這段時間內完成"
  ],
  "AI API 中转服务": [
    "AI API gateway",
    "AI API 轉接服務"
  ],
  "AI 多角度": [
    "AI camera angles",
    "AI 多角度"
  ],
  "AI 生成": [
    "AI generation",
    "AI 生成"
  ],
  "AI 视觉创作与 API 开放平台": [
    "AI visual creation platform and developer APIs",
    "AI 視覺創作與開放 API 平台"
  ],
  "Agent 内容": [
    "Agent content",
    "Agent 內容"
  ],
  "Agent 设置": [
    "Agent settings",
    "Agent 設定"
  ],
  "Agent配置": [
    "Agent settings",
    "Agent 設定"
  ],
  "GPT-Image 0.015 元/张的多模型 API": [
    "Multi-model API with GPT-Image at ¥0.015 per image",
    "GPT-Image 0.015 元/張的多模型 API"
  ],
  "H3 视频生成 API": [
    "H3 video generation API",
    "H3 影片生成 API"
  ],
  "HTML、Markdown 或 SVG": [
    "HTML, Markdown, or SVG",
    "HTML、Markdown 或 SVG"
  ],
  "JSON 格式": [
    "JSON format",
    "JSON 格式"
  ],
  "Key 分组": [
    "API key groups",
    "金鑰群組"
  ],
  "MiniMax H3 视频生成 API": [
    "MiniMax H3 video generation API",
    "MiniMax H3 影片生成 API"
  ],
  "P95 耗时": [
    "P95 latency",
    "第 95 百分位耗時（P95）"
  ],
  "Token 用量": [
    "Token usage",
    "Token 用量"
  ],
  "Token 输入 / 输出": [
    "Input / output tokens",
    "Token 輸入 / 輸出"
  ],
  "T型": [
    "T-pose",
    "T 字姿勢"
  ],
  "WebDAV 同步": [
    "WebDAV sync",
    "WebDAV 同步"
  ],
  "{0} 个": [
    "{0}",
    "{0} 個"
  ],
  "{0} 个节点": [
    "Nodes: {0}",
    "{0} 個節點"
  ],
  "{0} 全景图缩略图": [
    "{0} panorama thumbnail",
    "{0} 全景圖縮圖"
  ],
  "{0} 可见性": [
    "Toggle visibility for {0}",
    "顯示或隱藏「{0}」"
  ],
  "{0} 张": [
    "{0} images",
    "{0} 張"
  ],
  "{0} 成员预览": [
    "Preview members of {0}",
    "預覽「{0}」的成員"
  ],
  "{0} 拖动调整": [
    "Drag to adjust {0}",
    "拖曳以調整「{0}」"
  ],
  "{0} 操作": [
    "Actions for {0}",
    "{0} 操作"
  ],
  "{0} 查看大图": [
    "View {0} at full size",
    "檢視「{0}」的大圖"
  ],
  "{0} 的用途": [
    "What {0} is used for",
    "{0} 的用途"
  ],
  "{0} 缩略图": [
    "{0} thumbnail",
    "{0} 縮圖"
  ],
  "{0} 缩略图操作": [
    "Thumbnail actions for {0}",
    "{0} 縮圖操作"
  ],
  "{0} 选择调用方式": [
    "Choose a call method for {0}",
    "選擇「{0}」的呼叫方式"
  ],
  "{0} 锁定": [
    "Toggle lock for {0}",
    "鎖定或解鎖「{0}」"
  ],
  "{0}分组": [
    "{0} group",
    "{0}群組"
  ],
  "{0}图片": [
    "{0} image",
    "{0}圖片"
  ],
  "{0}截图": [
    "{0} snapshot",
    "{0}截圖"
  ],
  "{0}面板标签": [
    "{0} panel tab",
    "{0}面板分頁"
  ],
  "· 选择模型": [
    "· Choose a model",
    "· 選擇模型"
  ],
  "“{0}”及其中的全部生成记录将被永久删除，此操作无法撤销。": [
    "This permanently deletes “{0}” and its entire generation history. You can’t undo this action.",
    "「{0}」和其中所有的生成紀錄都會永久刪除，刪除後無法復原。"
  ],
  "“{0}”及其中的全部记录将被永久删除，此操作无法撤销。": [
    "This permanently deletes “{0}” and all its records. You can’t undo this action.",
    "「{0}」和其中所有的紀錄都會永久刪除，刪除後無法復原。"
  ],
  "上一个版本": [
    "Previous version",
    "上一個版本"
  ],
  "上一张": [
    "Previous image",
    "上一張"
  ],
  "上一级": [
    "Parent folder",
    "上一層"
  ],
  "上一页": [
    "Previous page",
    "上一頁"
  ],
  "上下文": [
    "Context",
    "上下文"
  ],
  "上下文、思考层级与自动压缩": [
    "Context, reasoning effort, and auto-compression",
    "上下文、推理程度與自動壓縮"
  ],
  "上下文上限": [
    "Context limit",
    "上下文上限"
  ],
  "上下文上限 {0} Token，达到 80% 自动压缩": [
    "Context limit: {0} tokens. Auto-compression starts at 80%.",
    "上下文上限為 {0} 個 Token，用到 80% 時會自動壓縮"
  ],
  "上下文与思考强度": [
    "Context and reasoning effort",
    "上下文與推理程度"
  ],
  "上传 2:1 等距柱状全景图，或在下方对话框描述场景生成": [
    "Upload a 2:1 equirectangular panorama or describe a scene below to generate one.",
    "請上傳長寬比為 2:1 的等距柱狀投影全景圖，或在下方輸入場景描述來生成全景圖"
  ],
  "上传全景图": [
    "Upload panorama",
    "上傳全景圖"
  ],
  "上传图片 / 视频 / 音频": [
    "Upload images, video, or audio",
    "上傳圖片 / 影片 / 音訊"
  ],
  "上传插件包": [
    "Upload plugin package",
    "上傳外掛套件"
  ],
  "上传服务地址": [
    "Upload service URL",
    "上傳服務網址"
  ],
  "上传资产": [
    "Upload assets",
    "上傳資產"
  ],
  "上次同步": [
    "Last sync",
    "上次同步"
  ],
  "上次拉取时间未保存，请重试。": [
    "Couldn’t save the last refresh time. Try again.",
    "無法儲存上次更新時間，請再試一次。"
  ],
  "上移{0}": [
    "Move {0} up",
    "將「{0}」上移"
  ],
  "下一个版本": [
    "Next version",
    "下一個版本"
  ],
  "下一张": [
    "Next image",
    "下一張"
  ],
  "下一页": [
    "Next page",
    "下一頁"
  ],
  "下移{0}": [
    "Move {0} down",
    "將「{0}」下移"
  ],
  "下载": [
    "Download",
    "下載"
  ],
  "下载图片": [
    "Download image",
    "下載圖片"
  ],
  "下载失败，请稍后重试": [
    "Download failed. Try again later.",
    "下載失敗，請稍後再試"
  ],
  "下载源设置": [
    "Download source settings",
    "下載來源設定"
  ],
  "下载视频": [
    "Download video",
    "下載影片"
  ],
  "下载音频": [
    "Download audio",
    "下載音訊"
  ],
  "不知道怎么写？复制说明发给你的 AI，让它帮你完成脚本。": [
    "For help writing a script, copy these instructions and send them to your AI assistant.",
    "不確定怎麼寫嗎？複製這段說明，貼給 AI 助手，請它幫你撰寫腳本。"
  ],
  "个": [
    "selected",
    "個"
  ],
  "个模型 · 待添加": [
    "models ·",
    "個模型 · 待新增"
  ],
  "个资产吗？删除后会从我的资产中移除。": [
    "selected assets from My assets?",
    "項資產嗎？刪除後，這些項目就會從「我的資產」移除。"
  ],
  "个镜头。": [
    "new shots.",
    "個鏡頭。"
  ],
  "中": [
    "Medium",
    "中"
  ],
  "中生成、连接和重组": [
    "to generate, connect, and rearrange",
    "裡生成、串連並重新組合"
  ],
  "临时切换选择 / 移动": [
    "Temporarily switch between Select and Move",
    "暫時切換選取／移動模式"
  ],
  "为需要多个步骤的任务建立或更新执行清单。第一次调用时列出全部步骤并全部标为 pending，开始某一步时改为 in_progress，完成后改为 completed；每次调用都提交完整的步骤列表，不要遗漏还没完成的步骤。步骤控制在 2–8 个，简单的一步请求不要调用。": [
    "Create or update a plan for a task that takes multiple steps. On the first call, list all steps and mark each one as pending. Change a step to in_progress when you start it and completed when you finish it. Send the full list on every call, including unfinished steps. Use 2–8 steps. Skip this tool for single-step requests.",
    "遇到需要多個步驟的任務時，請建立或更新執行清單。第一次呼叫時，列出所有步驟並標示為 pending。開始執行某個步驟時，將該步驟改為 in_progress，完成後再改為 completed。每次呼叫都要送出完整清單，包含尚未完成的步驟。請將任務分成 2 到 8 個步驟。只需一步就能完成的任務，請勿呼叫此工具。"
  ],
  "主导航": [
    "Main navigation",
    "主要導覽"
  ],
  "主页": [
    "Home",
    "首頁"
  ],
  "主题": [
    "Theme",
    "主題"
  ],
  "主题模式": [
    "Theme mode",
    "主題模式"
  ],
  "九宫格辅助线": [
    "Rule of thirds grid",
    "九宮格輔助線"
  ],
  "九宫格辅助线-横线": [
    "Horizontal grid lines",
    "九宮格水平輔助線"
  ],
  "九宫格辅助线-竖线": [
    "Vertical grid lines",
    "九宮格垂直輔助線"
  ],
  "交互": [
    "Interaction",
    "互動"
  ],
  "人": [
    " people",
    "人"
  ],
  "什么？": [
    " today?",
    "什麼？"
  ],
  "仅支持图片、视频或音频文件": [
    "Only image, video, and audio files are supported.",
    "僅支援圖片、影片或音訊檔案"
  ],
  "仅支持导入图片、视频或音频文件": [
    "You can only import image, video, and audio files.",
    "僅支援匯入圖片、影片或音訊檔案"
  ],
  "今天": [
    "Today",
    "今天"
  ],
  "从": [
    "Drag from ",
    "從"
  ],
  "从画布选择参考 · ESC 返回输入框": [
    "Choose a reference on the canvas. Press Esc to return to the prompt.",
    "從畫布選取參考素材，按 Esc 回到輸入框"
  ],
  "从画布选择参考节点": [
    "Select reference nodes on the canvas",
    "從畫布選取參考節點"
  ],
  "代理地址": [
    "Proxy address",
    "代理伺服器網址"
  ],
  "以下素材已丢失，已从场景中移除：{0}": [
    "Removed missing assets from the scene: {0}",
    "找不到下列素材，已從場景中移除：{0}"
  ],
  "任务 ID": [
    "Task ID",
    "任務 ID"
  ],
  "任务规划 {0}/{1}": [
    "Task plan ({0}/{1})",
    "任務規劃 {0}/{1}"
  ],
  "伸手": [
    "Reach out",
    "伸手"
  ],
  "位置": [
    "Position",
    "位置"
  ],
  "低": [
    "Low",
    "低"
  ],
  "低价图片、视频生成 API": [
    "Low-cost image and video generation API",
    "低價圖片、影片生成 API"
  ],
  "作者": [
    "Author",
    "作者"
  ],
  "使用{0}": [
    "Use {0}",
    "使用「{0}」"
  ],
  "使用任务 ID 查询视频生成状态": [
    "Check video generation status by task ID",
    "以任務 ID 查詢影片生成進度"
  ],
  "使用连接图片": [
    "Use connected image",
    "使用已連結的圖片"
  ],
  "使用默认文本模型生成 {0}": [
    "Generate {0} using the default text model",
    "使用預設的文字模型生成 {0}"
  ],
  "例如：个人账号、团队账号": [
    "For example, Personal or Team",
    "例如：個人帳號、團隊帳號"
  ],
  "例如：你是一位擅长电影感写实摄影的视觉导演。": [
    "For example, you are a visual director who specializes in realistic, cinematic photography.",
    "例如：你是擅長拍攝電影感寫實影像的視覺導演。"
  ],
  "例如：把选中区域改成金属材质，保持原图光影": [
    "Make the selected area look metallic while keeping the original lighting and shadows.",
    "例如：將選取範圍改為金屬材質，保留原圖的光影"
  ],
  "例如：自然、温暖、适合旁白。": [
    "For example, a warm, natural voice for narration.",
    "例如：語氣自然溫暖，適合用來配旁白。"
  ],
  "侧倾": [
    "Roll",
    "側傾"
  ],
  "侧栏布局在「设置 → 外观」中选择；隐藏入口后仍可通过原地址打开页面。": [
    "Choose a sidebar layout in Settings → Appearance. You can still open hidden pages using their original URLs.",
    "你可以在「設定 → 外觀」選擇側邊欄的版面配置。隱藏導覽項目後，仍可透過原本的網址開啟頁面。"
  ],
  "侧视": [
    "Side view",
    "側視"
  ],
  "保 存": [
    "Save",
    "儲存"
  ],
  "保存": [
    "Save",
    "儲存"
  ],
  "保存中…": [
    "Saving…",
    "儲存中…"
  ],
  "保存名称": [
    "Save name",
    "儲存名稱"
  ],
  "保存后，所有使用此脚本的模型都会生效。": [
    "When you save this script, the changes apply to all models that use it.",
    "儲存後，所有使用這份腳本的模型都會套用變更。"
  ],
  "保存场景": [
    "Save scene",
    "儲存場景"
  ],
  "保存设置": [
    "Save settings",
    "儲存設定"
  ],
  "信息": [
    "Info",
    "資訊"
  ],
  "信息视图": [
    "View info",
    "檢視資訊"
  ],
  "修改后的名称会显示在侧栏和对话历史中。": [
    "The new name will appear in the sidebar and conversation history.",
    "新名稱會顯示在側邊欄和對話紀錄中。"
  ],
  "修改画布": [
    "Edit canvas",
    "編輯畫布"
  ],
  "修改要求": [
    "Requested changes",
    "修改需求"
  ],
  "俯仰角度": [
    "Pitch",
    "俯仰角度"
  ],
  "俯视": [
    "Top view",
    "俯視"
  ],
  "倚靠": [
    "Lean against",
    "倚靠"
  ],
  "偏好设置": [
    "Preferences",
    "偏好設定"
  ],
  "停止": [
    "Stop",
    "停止"
  ],
  "停止回复": [
    "Stop generating",
    "停止回覆"
  ],
  "停止录制": [
    "Stop recording",
    "停止錄製"
  ],
  "停止生成": [
    "Stop generating",
    "停止生成"
  ],
  "停止生成？": [
    "Stop generating?",
    "停止生成？"
  ],
  "停止节点生成": [
    "Stop generating node content",
    "停止生成節點內容"
  ],
  "停止预览": [
    "Stop preview",
    "停止預覽"
  ],
  "先在「设置 → 外观」选择本插件的主题，再调整它的配色。": [
    "Select this plugin’s theme in Settings → Appearance before changing its colors.",
    "請先到「設定 → 外觀」選擇這個外掛提供的主題，再調整配色。"
  ],
  "先在终端运行下面的命令，并在使用画布期间保持运行：": [
    "Run this command in your terminal. Keep it running while you use the canvas.",
    "請先在終端機執行下方指令。使用畫布時，請讓程式持續執行。"
  ],
  "先解锁对象，再绘制轨迹。": [
    "Unlock the object before drawing its path.",
    "請先解除物件鎖定，再繪製移動軌跡。"
  ],
  "全屏": [
    "Full screen",
    "全螢幕"
  ],
  "全景图加载失败": [
    "Couldn’t load the panorama.",
    "全景圖載入失敗"
  ],
  "全景图未生成，请打开生成面板重试。": [
    "Couldn’t generate the panorama. Open the generation panel and try again.",
    "無法生成全景圖，請開啟生成面板再試一次。"
  ],
  "全景图未能保存，请重新选择。": [
    "Couldn’t save the panorama. Select it again.",
    "無法儲存全景圖，請重新選取。"
  ],
  "全景图缩略图卡片": [
    "Panorama thumbnail",
    "全景圖縮圖卡片"
  ],
  "全景图读取失败,请换 2:1 的 JPG/PNG 全景图": [
    "Couldn’t open this panorama. Use a 2:1 JPG or PNG image.",
    "無法讀取全景圖，請改用長寬比為 2:1 的 JPG 或 PNG 全景圖"
  ],
  "全景球": [
    "Panorama sphere",
    "全景球"
  ],
  "全景背景": [
    "Panorama background",
    "全景背景"
  ],
  "全景预览": [
    "Panorama preview",
    "全景預覽"
  ],
  "全模态 AI 推理平台": [
    "Multimodal AI inference platform",
    "全模態 AI 推論平台"
  ],
  "全能参考模式": [
    "Universal reference mode",
    "全能參考模式"
  ],
  "全能多模态 API": [
    "All-in-one multimodal API",
    "全能多模態 API"
  ],
  "全能多模态 API 服务商": [
    "Multimodal API provider",
    "全能多模態 API 服務商"
  ],
  "全选": [
    "Select all",
    "全選"
  ],
  "全选当前列表": [
    "Select all in this list",
    "全選清單中的項目"
  ],
  "全选节点": [
    "Select all nodes",
    "選取所有節點"
  ],
  "全部": [
    "All",
    "全部"
  ],
  "全部分类": [
    "All categories",
    "全部分類"
  ],
  "全部时间": [
    "All time",
    "不限時間"
  ],
  "全部模型": [
    "All models",
    "全部模型"
  ],
  "全部渠道": [
    "All channels",
    "所有模型服務"
  ],
  "全部状态": [
    "All statuses",
    "全部狀態"
  ],
  "全部画布": [
    "All canvases",
    "全部畫布"
  ],
  "全部立即拉取": [
    "Refresh all now",
    "立即更新所有來源"
  ],
  "全部类型": [
    "All types",
    "所有類型"
  ],
  "全部资产": [
    "All assets",
    "全部資產"
  ],
  "公开访问地址": [
    "Public URL",
    "公開網址"
  ],
  "公开访问地址必须允许模型服务读取文件。上传的参考素材需在存储服务中自行管理。": [
    "Your model provider must be able to read files at this URL. Manage uploaded references directly in your storage account.",
    "請確認模型服務能透過公開網址讀取檔案。上傳的參考素材須由你自行在儲存服務中管理。"
  ],
  "共": [
    "Total: ",
    "共"
  ],
  "共 {0} 条对话": [
    "Conversations: {0}",
    "共 {0} 段對話"
  ],
  "共 {{count}} 项": [
    "{{count}} total",
    "共 {{count}} 項"
  ],
  "关闭": [
    "Close",
    "關閉"
  ],
  "关闭导演台": [
    "Close Director Studio",
    "關閉導演台"
  ],
  "关闭小地图": [
    "Close minimap",
    "關閉小地圖"
  ],
  "关闭模型库": [
    "Close model library",
    "關閉模型庫"
  ],
  "关闭相机截图查看器": [
    "Close snapshot viewer",
    "關閉相機截圖檢視器"
  ],
  "其他": [
    "Other",
    "其他"
  ],
  "内容未生成，请重试。": [
    "Couldn’t generate content. Try again.",
    "無法生成內容，請再試一次。"
  ],
  "内容格式": [
    "Content format",
    "內容格式"
  ],
  "内容渲染": [
    "Content renderer",
    "內容算繪"
  ],
  "内置": [
    "Built-in",
    "內建"
  ],
  "决定创作页和画布新建节点的可选项与默认参数。点击标签添加或移除，至少保留一个；可在右侧选择默认值。": [
    "Choose which options appear on the Create page and in new canvas nodes. Click a tag to add or remove an option. Keep at least one option and select a default on the right.",
    "設定創作頁面和畫布新節點的可用選項與預設值。點選標籤即可新增或移除選項，至少要保留一項。你可以在右側指定預設值。"
  ],
  "冷灰蓝调与北境微光": [
    "Cool blue-gray and northern lights",
    "冷灰藍調與北境微光"
  ],
  "准备一次图片生成：只创建待确认的生成卡片，不会立即生成。prompt 写清楚要生成的内容；可以按需求给出 quality、ratio、scale、count 作为卡片默认值（例如九宫格表情包用 1:1、9 张），用户仍可在卡片里修改模型和参数。判断出要生成什么时直接调用，不要为可调细节先追问用户。": [
    "Prepare an image generation card for the user to review. Wait for confirmation before generating any images. Describe the image in prompt. You can suggest defaults for quality, ratio, scale, and count. For example, use 1:1 and 9 images for a 3 × 3 sticker set. The user can change the model and settings on the card. Call this tool as soon as you know what to generate, without asking about adjustable details.",
    "建立圖片生成卡片，等使用者確認後才生成圖片。請在 prompt 中說明畫面內容，並視需要設定 quality、ratio、scale、count 的預設值，例如九宮格貼圖可設為 1:1、9 張。使用者仍可在卡片中更換模型或調整參數。只要確定要生成什麼，就直接呼叫此工具，不必先詢問可自行調整的細節。"
  ],
  "准备一次视频生成：只创建待确认的生成卡片，不会立即生成。prompt 写清楚镜头、动作和氛围；可以按需求给出 ratio、resolution、seconds 等作为卡片默认值，用户仍可在卡片里修改模型和参数。": [
    "Prepare a video generation card for the user to review. Wait for confirmation before generating the video. Describe the camera work, action, and mood in prompt. You can suggest defaults for ratio, resolution, and seconds. The user can change the model and settings on the card.",
    "建立影片生成卡片，等使用者確認後才生成影片。請在 prompt 中描述鏡頭、動作與氛圍，並視需要設定 ratio、resolution、seconds 等預設值。使用者仍可在卡片中更換模型或調整參數。"
  ],
  "准备一次音频生成：只创建待确认的生成卡片，不会立即生成。prompt 写清楚内容、语气和用途；可以按需求给出 voice、format、speed 作为卡片默认值，用户仍可在卡片里修改模型和参数。": [
    "Prepare an audio generation card for the user to review. Wait for confirmation before generating audio. Describe the content, tone, and intended use in prompt. You can suggest defaults for voice, format, and speed. The user can change the model and settings on the card.",
    "建立音訊生成卡片，等使用者確認後才生成音訊。請在 prompt 中說明內容、語氣與用途，並視需要設定 voice、format、speed 的預設值。使用者仍可在卡片中更換模型或調整參數。"
  ],
  "准备中…": [
    "Preparing…",
    "準備中…"
  ],
  "减小字号": [
    "Decrease font size",
    "縮小字級"
  ],
  "几何体": [
    "Geometry",
    "幾何體"
  ],
  "几何模型": [
    "Geometric model",
    "幾何模型"
  ],
  "分类": [
    "Category",
    "分類"
  ],
  "分组名称": [
    "Group name",
    "群組名稱"
  ],
  "分组模型": [
    "Models in this group",
    "群組內的模型"
  ],
  "分辨率": [
    "Resolution",
    "解析度"
  ],
  "切分图片": [
    "Split image",
    "分割圖片"
  ],
  "切图": [
    "Split image",
    "分割圖片"
  ],
  "切换为列表": [
    "Switch to list view",
    "切換為清單檢視"
  ],
  "切换为等比缩放": [
    "Lock aspect ratio",
    "切換為等比縮放"
  ],
  "切换为缩略图": [
    "Switch to thumbnail view",
    "切換為縮圖檢視"
  ],
  "切换为自由比例": [
    "Unlock aspect ratio",
    "切換為自由比例"
  ],
  "切换主题": [
    "Switch theme",
    "切換主題"
  ],
  "切换到 X 反向视图": [
    "View from −X",
    "切換至 X 軸負向視圖"
  ],
  "切换到 X 正向视图": [
    "View from +X",
    "切換至 X 軸正向視圖"
  ],
  "切换到 Y 反向视图": [
    "View from −Y",
    "切換至 Y 軸負向視圖"
  ],
  "切换到 Y 正向视图": [
    "View from +Y",
    "切換至 Y 軸正向視圖"
  ],
  "切换到 Z 反向视图": [
    "View from −Z",
    "切換至 Z 軸負向視圖"
  ],
  "切换到 Z 正向视图": [
    "View from +Z",
    "切換至 Z 軸正向視圖"
  ],
  "切换机位": [
    "Switch cameras",
    "切換機位"
  ],
  "切片数量": [
    "Number of slices",
    "分割張數"
  ],
  "列出当前导演台场景中可用于镜头对焦的对象 ID 和名称。": [
    "List the IDs and names of objects the camera can focus on in the current Director Studio scene.",
    "列出導演台目前場景中可供鏡頭對焦的物件名稱與 ID。"
  ],
  "列数": [
    "Columns",
    "欄數"
  ],
  "列表格式": [
    "List format",
    "清單格式"
  ],
  "创作": [
    "Create",
    "創作"
  ],
  "创作对话": [
    "Creative conversations",
    "創作對話"
  ],
  "创作类型": [
    "Content type",
    "創作類型"
  ],
  "创作记录": [
    "Creation history",
    "創作紀錄"
  ],
  "创作记录暂时无法删除，请稍后重试。": [
    "Couldn’t delete the creation history. Try again later.",
    "暫時無法刪除創作紀錄，請稍後再試。"
  ],
  "创作页只能使用文本或图片资产。": [
    "You can only use text and image assets on the Create page.",
    "創作頁面只支援文字和圖片資產。"
  ],
  "创建副本": [
    "Make a copy",
    "建立副本"
  ],
  "创建反推提示词的文本节点": [
    "Create a text node with a prompt based on the image",
    "建立文字節點，從圖片反推提示詞"
  ],
  "创建节点": [
    "Create node",
    "建立節點"
  ],
  "创建：{0}": [
    "Created: {0}",
    "建立：{0}"
  ],
  "删 除": [
    "Delete",
    "刪除"
  ],
  "删除": [
    "Delete",
    "刪除"
  ],
  "删除{0}": [
    "Delete {0}",
    "刪除「{0}」"
  ],
  "删除中…": [
    "Deleting…",
    "刪除中…"
  ],
  "删除全景图": [
    "Delete panorama",
    "刪除全景圖"
  ],
  "删除全部": [
    "Delete all",
    "全部刪除"
  ],
  "删除分组": [
    "Delete group",
    "刪除群組"
  ],
  "删除分组 {0}": [
    "Delete group {0}",
    "刪除群組 {0}"
  ],
  "删除创作记录？": [
    "Delete creation history?",
    "刪除創作紀錄？"
  ],
  "删除对话？": [
    "Delete conversation?",
    "刪除對話？"
  ],
  "删除当前分组": [
    "Delete current group",
    "刪除此群組"
  ],
  "删除截图 {0}": [
    "Delete snapshot {0}",
    "刪除截圖 {0}"
  ],
  "删除文件夹": [
    "Delete folder",
    "刪除資料夾"
  ],
  "删除未完成，请重试": [
    "Couldn’t delete. Try again.",
    "刪除失敗，請再試一次"
  ],
  "删除未完成，请重试。": [
    "Couldn’t delete. Try again.",
    "刪除失敗，請再試一次。"
  ],
  "删除模型 {0}": [
    "Delete model {0}",
    "刪除模型 {0}"
  ],
  "删除渠道": [
    "Delete channel",
    "刪除模型服務"
  ],
  "删除渠道 {0}": [
    "Delete channel {0}",
    "刪除模型服務 {0}"
  ],
  "删除生成记录": [
    "Delete generation history",
    "刪除生成紀錄"
  ],
  "删除画布？": [
    "Delete canvas?",
    "刪除畫布？"
  ],
  "删除线": [
    "Delete line",
    "刪除線"
  ],
  "删除结果尚未保存，请重试。": [
    "Couldn’t save the deletion. Try again.",
    "無法儲存刪除後的變更，請再試一次。"
  ],
  "删除节点": [
    "Delete node",
    "刪除節點"
  ],
  "删除资产": [
    "Delete asset",
    "刪除資產"
  ],
  "删除这段对话？": [
    "Delete this conversation?",
    "刪除這段對話？"
  ],
  "删除选中": [
    "Delete selected",
    "刪除所選項目"
  ],
  "删除选中资产": [
    "Delete selected assets",
    "刪除所選資產"
  ],
  "到「插件安装」选择需要的插件，装好后可在这里启用、更新和设置。": [
    "Go to Install plugins to choose and install plugins. You can then enable, update, or configure them here.",
    "請前往「安裝外掛」選擇需要的外掛。安裝完成後，就能在這裡啟用、更新或調整設定。"
  ],
  "刷新统计": [
    "Refresh stats",
    "更新統計資料"
  ],
  "前举": [
    "Raise arms forward",
    "前舉"
  ],
  "前倾": [
    "Lean forward",
    "前傾"
  ],
  "前抬": [
    "Lift forward",
    "前抬"
  ],
  "剩余空间": [
    "Available space",
    "剩餘空間"
  ],
  "剪切板图片未能添加，请确认可以读取并保存文件。": [
    "Couldn’t add the image from your clipboard. Check that you can read and save files.",
    "無法加入剪貼簿中的圖片，請確認是否有權限讀取和儲存檔案。"
  ],
  "剪切板里的图片无法读取，请点击 + 添加图片": [
    "Couldn’t read the image from your clipboard. Click + to add an image.",
    "無法讀取剪貼簿中的圖片，請點選「＋」新增圖片"
  ],
  "加入参考": [
    "Add as reference",
    "加入參考素材"
  ],
  "加入我的资产": [
    "Add to My assets",
    "加入我的資產"
  ],
  "加入资产": [
    "Add to assets",
    "加入資產"
  ],
  "加载中": [
    "Loading…",
    "載入中"
  ],
  "加载中...": [
    "Loading…",
    "載入中…"
  ],
  "加载中…": [
    "Loading…",
    "載入中…"
  ],
  "加载图片预览": [
    "Loading image preview",
    "載入圖片預覽"
  ],
  "加载失败，点击重试": [
    "Loading failed. Click to try again.",
    "載入失敗，點一下重試"
  ],
  "助手模型设置": [
    "Assistant model settings",
    "助手模型設定"
  ],
  "包含提示词、消息文本、模型返回文本，以及图片、音频和视频调用实际发给模型服务的请求与返回（含服务地址），仅保存在本机插件存储。密钥会打码，图片等文件只保留类型和大小；提示词和返回文本最多保留 8000 字，并保留最近 12 条消息。": [
    "This plugin saves prompts, messages, and model responses only on this device. For image, audio, and video requests, it also saves the request, response, and service URL. It masks API keys and saves only the type and size of each file. It keeps up to 8,000 characters of prompt and response text and the 12 most recent messages.",
    "紀錄包含提示詞、訊息、模型回覆的文字，以及生成圖片、音訊和影片時實際送出的請求與收到的回應（含服務網址）。資料只會存放在本機的外掛儲存空間。金鑰會遮蔽，圖片等檔案只會記下類型與大小。提示詞和回覆文字最多保留 8,000 字，訊息只保留最近 12 則。"
  ],
  "十二方位截图": [
    "Capture 12 angles",
    "從 12 個方向擷取畫面"
  ],
  "单膝跪": [
    "Kneel on one knee",
    "單膝跪"
  ],
  "占用空间": [
    "Space used",
    "佔用空間"
  ],
  "卸载": [
    "Uninstall",
    "解除安裝"
  ],
  "卸载插件？": [
    "Uninstall plugin?",
    "解除安裝外掛？"
  ],
  "历史": [
    "History",
    "歷史紀錄"
  ],
  "原图": [
    "Original image",
    "原圖"
  ],
  "原图 {0} x {1}": [
    "Original: {0} × {1}",
    "原圖 {0} x {1}"
  ],
  "参数": [
    "Parameters",
    "參數"
  ],
  "参考内容": [
    "References",
    "參考內容"
  ],
  "参考图数量已达上限，请先移除参考图。": [
    "You’ve reached the reference image limit. Remove an image to add another.",
    "參考圖已達上限，請先移除部分圖片。"
  ],
  "参考图暂时无法带入创作页，请重试。": [
    "Couldn’t add the reference image to the Create page. Try again.",
    "暫時無法將參考圖帶入創作頁面，請再試一次。"
  ],
  "参考图片暂时无法添加，请检查原图后重试。": [
    "Couldn’t add the reference image. Check the original and try again.",
    "暫時無法加入參考圖，請檢查原圖後再試一次。"
  ],
  "参考图片未能添加，请确认可以读取并保存文件。": [
    "Couldn’t add the reference image. Check that you can read and save files.",
    "無法加入參考圖，請確認是否有權限讀取和儲存檔案。"
  ],
  "叉腰": [
    "Hands on hips",
    "叉腰"
  ],
  "双击修改画布名称": [
    "Double-click to rename the canvas",
    "按兩下即可變更畫布名稱"
  ],
  "双击修改节点名称": [
    "Double-click to rename the node",
    "按兩下即可變更節點名稱"
  ],
  "双击查看图片": [
    "Double-click to view the image",
    "按兩下即可檢視圖片"
  ],
  "双击编辑文字": [
    "Double-click to edit text",
    "按兩下即可編輯文字"
  ],
  "双击编辑笔记": [
    "Double-click to edit the note",
    "按兩下即可編輯筆記"
  ],
  "双膝跪": [
    "Kneel on both knees",
    "雙膝跪"
  ],
  "反推提示词": [
    "Extract prompt",
    "反推提示詞"
  ],
  "发送到画布": [
    "Send to canvas",
    "傳送到畫布"
  ],
  "发送到画布 {0}": [
    "Send to canvas {0}",
    "傳送到畫布 {0}"
  ],
  "发送消息": [
    "Send message",
    "傳送訊息"
  ],
  "取 消": [
    "Cancel",
    "取消"
  ],
  "取消": [
    "Cancel",
    "取消"
  ],
  "取消全选": [
    "Deselect all",
    "取消全選"
  ],
  "取消加载": [
    "Cancel loading",
    "取消載入"
  ],
  "取消发送": [
    "Cancel sending",
    "取消傳送"
  ],
  "取消当前列表": [
    "Deselect all in this list",
    "取消全選清單中的項目"
  ],
  "取消节点分组": [
    "Ungroup nodes",
    "取消節點群組"
  ],
  "取消选择": [
    "Deselect",
    "取消選擇"
  ],
  "取消选择并关闭浮层": [
    "Clear selection and close the panel",
    "取消選取並關閉浮動視窗"
  ],
  "取消重命名": [
    "Cancel rename",
    "取消重新命名"
  ],
  "另存为新画布": [
    "Save as new canvas",
    "另存為新畫布"
  ],
  "另存修改": [
    "Save changes as a copy",
    "另存變更"
  ],
  "右肘": [
    "Right elbow",
    "右肘"
  ],
  "右肩": [
    "Right shoulder",
    "右肩"
  ],
  "右膝": [
    "Right knee",
    "右膝"
  ],
  "右髋": [
    "Right hip",
    "右髖"
  ],
  "名称": [
    "Name",
    "名稱"
  ],
  "含密钥，请妥善保管": [
    "Includes API keys. Keep this file safe.",
    "內含金鑰，請妥善保管"
  ],
  "启动插件": [
    "Start plugin",
    "啟動外掛"
  ],
  "启用插件": [
    "Enable plugin",
    "啟用外掛"
  ],
  "启用来源": [
    "Enable source",
    "啟用來源"
  ],
  "告诉我你想做什么…": [
    "Tell me what you’d like to do…",
    "告訴我你想做什麼…"
  ],
  "四方位截图": [
    "Capture 4 angles",
    "從 4 個方向擷取畫面"
  ],
  "回到底部": [
    "Scroll to bottom",
    "回到底部"
  ],
  "回到最新消息": [
    "Jump to latest message",
    "回到最新訊息"
  ],
  "固定": [
    "Fixed",
    "固定"
  ],
  "图像设置": [
    "Image settings",
    "圖片設定"
  ],
  "图片": [
    "Image",
    "圖片"
  ],
  "图片、文字与图形": [
    "images, text, and shapes",
    "圖片、文字與圖形"
  ],
  "图片信息": [
    "Image info",
    "圖片資訊"
  ],
  "图片分辨率": [
    "Image resolution",
    "圖片解析度"
  ],
  "图片创作": [
    "Image creation",
    "圖片創作"
  ],
  "图片大小": [
    "Image size",
    "圖片大小"
  ],
  "图片宽高比": [
    "Image aspect ratio",
    "圖片長寬比"
  ],
  "图片尚未保存到我的资产，请重试。": [
    "Couldn’t save the image to My assets. Try again.",
    "無法將圖片儲存到「我的資產」，請再試一次。"
  ],
  "图片已生成": [
    "Image generated",
    "圖片已生成"
  ],
  "图片已达到 4K，无需放大": [
    "This image is already 4K. No upscaling needed.",
    "圖片解析度已達 4K，不需要再放大"
  ],
  "图片已达到当前目标像素，无需放大": [
    "This image already meets the target resolution.",
    "圖片已達指定的像素大小，不需要再放大"
  ],
  "图片张数": [
    "Image count",
    "圖片張數"
  ],
  "图片放大": [
    "Image upscaling",
    "圖片放大"
  ],
  "图片暂时无法下载，请重试。": [
    "Couldn’t download the image. Try again.",
    "暫時無法下載圖片，請再試一次。"
  ],
  "图片暂时无法读取，请重新添加。": [
    "Couldn’t read the image. Add it again.",
    "暫時無法讀取圖片，請重新加入。"
  ],
  "图片未添加，请重新选择镜头后重试。": [
    "Couldn’t add the image. Select the shot again and retry.",
    "無法加入圖片，請重新選取鏡頭後再試一次。"
  ],
  "图片添加失败，请检查图片与存储空间后重试。": [
    "Couldn’t add the image. Check the file and available storage, then try again.",
    "無法加入圖片，請檢查圖片和可用的儲存空間後再試一次。"
  ],
  "图片生成": [
    "Image generation",
    "圖片生成"
  ],
  "图片生成未完成。": [
    "Image generation didn’t finish.",
    "圖片尚未生成完畢。"
  ],
  "图片组": [
    "Image group",
    "圖片群組"
  ],
  "图片组已展开": [
    "Image group expanded",
    "已展開圖片群組"
  ],
  "图片组已收起": [
    "Image group collapsed",
    "已收合圖片群組"
  ],
  "图片节点": [
    "Image node",
    "圖片節點"
  ],
  "图片详情": [
    "Image details",
    "圖片詳細資訊"
  ],
  "图片质量": [
    "Image quality",
    "圖片品質"
  ],
  "圆柱体": [
    "Cylinder",
    "圓柱體"
  ],
  "圆锥": [
    "Cone",
    "圓錐"
  ],
  "在": [
    "Use",
    "在"
  ],
  "在 AI 助手中添加以下 MCP 配置，添加后重新加载 AI 助手，并保持当前画布打开。": [
    "Add the MCP configuration below to your AI assistant and reload the assistant. Keep this canvas open.",
    "請將下方的 MCP 設定加入 AI 助手，再重新載入 AI 助手。使用期間請保持這個畫布開啟。"
  ],
  "在侧栏显示调用统计": [
    "Show call stats in the sidebar",
    "在側邊欄顯示呼叫統計"
  ],
  "在地址路径中包含存储桶名称": [
    "Include bucket name in URL path",
    "在網址路徑中加入儲存桶名稱"
  ],
  "在当前导演台场景为指定对象添加环绕镜头。先读取镜头目标取得场景和对象 ID。": [
    "Add an orbit shot around the specified object in the current Director Studio scene. Read the camera targets first to get the scene and object IDs.",
    "在導演台目前的場景中，為指定物件新增環繞鏡頭。請先讀取鏡頭目標，取得場景與物件的 ID。"
  ],
  "在更大的输入框中编辑提示词，支持输入 @ 引用参考图。": [
    "Edit your prompt in a larger window. Type @ to reference an image.",
    "在較大的輸入框中編輯提示詞。輸入 @ 即可引用參考圖。"
  ],
  "在画布中导入、生成和旋转查看 360° 全景图": [
    "Import or generate 360° panoramas and look around on the canvas.",
    "在畫布上匯入或生成 360° 全景圖，並旋轉視角查看"
  ],
  "在画布中摆放角色、规划机位，将分镜截图添加到当前画布。": [
    "Position characters, set up cameras, and add storyboard snapshots to your canvas.",
    "在畫布上安排角色和機位，再將分鏡截圖加入這張畫布。"
  ],
  "在画布中编辑和预览 HTML、Markdown 与 SVG 内容": [
    "Edit and preview HTML, Markdown, and SVG on the canvas.",
    "在畫布中編輯和預覽 HTML、Markdown 與 SVG 內容"
  ],
  "在这里放插件的设置内容。": [
    "Add your plugin settings here.",
    "在這裡設定外掛。"
  ],
  "地面": [
    "Ground",
    "地面"
  ],
  "场景": [
    "Scene",
    "場景"
  ],
  "场景对象": [
    "Scene objects",
    "場景物件"
  ],
  "场景对象列表": [
    "Scene object list",
    "場景物件清單"
  ],
  "场景尚未保存，请点击保存重试。": [
    "Couldn’t save the scene. Click Save to try again.",
    "場景尚未儲存，請再按一次「儲存」。"
  ],
  "场景尚未准备好，请关闭镜头布局后重新打开。": [
    "The scene isn’t ready yet. Close and reopen Camera layout.",
    "場景還沒準備好，請關閉「鏡頭配置」後再開啟。"
  ],
  "场景属性": [
    "Scene properties",
    "場景屬性"
  ],
  "场景平移": [
    "Scene position",
    "場景平移"
  ],
  "场景旋转": [
    "Scene rotation",
    "場景旋轉"
  ],
  "场景缩放": [
    "Scene scale",
    "場景縮放"
  ],
  "场景读取失败，请关闭导演台后重试。": [
    "Couldn’t load the scene. Close Director Studio and try again.",
    "無法讀取場景，請關閉導演台後再試一次。"
  ],
  "坐姿": [
    "Sitting",
    "坐姿"
  ],
  "填写 API Key 后点击「拉取模型列表」，拉取到的模型会显示在这里；也可以直接输入模型名称添加。": [
    "Enter your API key and click “Fetch model list” to see available models. You can also enter a model name to add it manually.",
    "輸入 API 金鑰後，點選「取得模型清單」，可用的模型就會顯示在這裡。你也可以直接輸入模型名稱來新增模型。"
  ],
  "填写插件列表 index.json 的地址，安装和更新插件都按这个列表下载，一般无需修改。": [
    "Enter the URL of the plugin list (index.json) used for installations and updates. The default URL works for most users.",
    "請輸入外掛清單（index.json）的網址。安裝或更新外掛時，系統會根據這份清單下載檔案。通常不必更改這項設定。"
  ],
  "填写此分组的密钥": [
    "Enter the API key for this group",
    "輸入這個群組的金鑰"
  ],
  "增加模型": [
    "Add model",
    "新增模型"
  ],
  "增大字号": [
    "Increase font size",
    "放大字級"
  ],
  "声音": [
    "Sound",
    "聲音"
  ],
  "声音指令": [
    "Voice instructions",
    "語音指示"
  ],
  "备选文本已展开": [
    "Text alternatives expanded",
    "已展開其他文字版本"
  ],
  "备选文本已收起": [
    "Text alternatives collapsed",
    "已收合其他文字版本"
  ],
  "复制": [
    "Copy",
    "複製"
  ],
  "复制 / 粘贴节点或剪贴板内容": [
    "Copy or paste nodes and clipboard content",
    "複製或貼上節點及剪貼簿內容"
  ],
  "复制 JSON": [
    "Copy JSON",
    "複製 JSON"
  ],
  "复制、分组与历史": [
    "Copy, group, and view history",
    "複製、群組與歷史紀錄"
  ],
  "复制代理启动命令": [
    "Copy proxy startup command",
    "複製啟動代理伺服器的指令"
  ],
  "复制启动命令": [
    "Copy startup command",
    "複製啟動指令"
  ],
  "复制失败": [
    "Copy failed",
    "複製失敗"
  ],
  "复制失败，请手动复制。": [
    "Couldn’t copy automatically. Select the text and copy it manually.",
    "複製失敗，請手動複製。"
  ],
  "复制提示词": [
    "Copy prompt",
    "複製提示詞"
  ],
  "复制文本": [
    "Copy text",
    "複製文字"
  ],
  "复制生成该图片的提示词": [
    "Copy the prompt used to generate this image",
    "複製生成這張圖片時使用的提示詞"
  ],
  "复制节点": [
    "Copy node",
    "複製節點"
  ],
  "复制说明": [
    "Copy instructions",
    "複製說明"
  ],
  "复制配置说明": [
    "Copy setup instructions",
    "複製設定說明"
  ],
  "复古暖灰与琥珀色彩": [
    "Vintage warm gray and amber",
    "復古暖灰與琥珀色彩"
  ],
  "复用提示词": [
    "Reuse prompt",
    "重複使用提示詞"
  ],
  "外展": [
    "Abduction",
    "外展"
  ],
  "多格式渲染器": [
    "Multi-format renderer",
    "多格式算繪工具"
  ],
  "多角度": [
    "Multiple angles",
    "多角度"
  ],
  "天空颜色": [
    "Sky color",
    "天空顏色"
  ],
  "失败": [
    "Failed",
    "失敗"
  ],
  "头部": [
    "Head",
    "頭部"
  ],
  "姿势": [
    "Pose",
    "姿勢"
  ],
  "姿势调节": [
    "Adjust pose",
    "調整姿勢"
  ],
  "姿势预设": [
    "Pose presets",
    "預設姿勢"
  ],
  "存储区域": [
    "Storage region",
    "儲存區域"
  ],
  "存储桶名称": [
    "Bucket name",
    "儲存桶名稱"
  ],
  "存资产": [
    "Save to assets",
    "存到我的資產"
  ],
  "安装": [
    "Install",
    "安裝"
  ],
  "完成": [
    "Done",
    "完成"
  ],
  "定位到节点": [
    "Focus on node",
    "跳到節點"
  ],
  "定时拉取": [
    "Auto-refresh",
    "定期更新"
  ],
  "实际请求": [
    "Actual request",
    "實際請求"
  ],
  "宽高比": [
    "Aspect ratio",
    "長寬比"
  ],
  "密钥": [
    "API key",
    "金鑰"
  ],
  "对话历史": [
    "Conversation history",
    "對話紀錄"
  ],
  "对话名称": [
    "Conversation name",
    "對話名稱"
  ],
  "对话已删除": [
    "Conversation deleted",
    "對話已刪除"
  ],
  "对话已重命名": [
    "Conversation renamed",
    "對話已重新命名"
  ],
  "对话未能删除，请重试。": [
    "Couldn’t delete the conversation. Try again.",
    "無法刪除對話，請再試一次。"
  ],
  "对话未能重命名，请重试。": [
    "Couldn’t rename the conversation. Try again.",
    "無法重新命名對話，請再試一次。"
  ],
  "对象存储": [
    "Object storage",
    "物件儲存"
  ],
  "导入": [
    "Import",
    "匯入"
  ],
  "导入全景图": [
    "Import panorama",
    "匯入全景圖"
  ],
  "导入失败，请检查文件格式后重试。": [
    "Import failed. Check the file format and try again.",
    "匯入失敗，請檢查檔案格式後再試一次。"
  ],
  "导入失败，请选择包含完整文件的画布作品包。": [
    "Import failed. Choose a canvas archive that includes all project files.",
    "匯入失敗，請選擇包含所有檔案的畫布作品壓縮檔。"
  ],
  "导入失败，请选择有效的资产压缩包": [
    "Import failed. Choose a valid asset archive.",
    "匯入失敗，請選擇有效的資產壓縮檔"
  ],
  "导入媒体文件": [
    "Import media files",
    "匯入媒體檔案"
  ],
  "导入本地模型": [
    "Import local model",
    "從電腦匯入模型"
  ],
  "导入画布": [
    "Import canvas",
    "匯入畫布"
  ],
  "导入脚本包": [
    "Import script package",
    "匯入腳本套件"
  ],
  "导入资产": [
    "Import assets",
    "匯入資產"
  ],
  "导入配置": [
    "Import settings",
    "匯入設定"
  ],
  "导出": [
    "Export",
    "匯出"
  ],
  "导出{0}": [
    "Export {0}",
    "匯出「{0}」"
  ],
  "导出全部": [
    "Export all",
    "匯出全部"
  ],
  "导出到画布": [
    "Export to canvas",
    "匯出到畫布"
  ],
  "导出失败，请重试。": [
    "Export failed. Try again.",
    "匯出失敗，請再試一次。"
  ],
  "导出当前画布": [
    "Export current canvas",
    "匯出目前畫布"
  ],
  "导出筛选记录（": [
    "Export filtered records (",
    "匯出篩選後的紀錄（"
  ],
  "导出脚本": [
    "Export script",
    "匯出腳本"
  ],
  "导出资产": [
    "Export assets",
    "匯出資產"
  ],
  "导出选中": [
    "Export selected",
    "匯出所選項目"
  ],
  "导出配置": [
    "Export settings",
    "匯出設定"
  ],
  "导演视角": [
    "Director view",
    "導演視角"
  ],
  "导航": [
    "Navigation",
    "導覽"
  ],
  "导航入口": [
    "Navigation links",
    "導覽項目"
  ],
  "导航固定在左侧，窄屏自动改用顶部菜单": [
    "Navigation stays on the left and moves to the top on narrow screens.",
    "導覽列固定在左側，螢幕較窄時會自動改用頂端選單"
  ],
  "导航设置未能保存，请重试。": [
    "Couldn’t save navigation settings. Try again.",
    "無法儲存導覽設定，請再試一次。"
  ],
  "将删除 1 个画布，节点、连线和聊天记录也会一起移除。正在进行的聊天将停止。": [
    "Deleting this canvas also deletes its nodes, connections, and chat history. Any active chats will stop.",
    "刪除這張畫布時，所有節點、連線和聊天紀錄也會一併刪除，進行中的聊天會跟著停止。"
  ],
  "将删除 {0} 条对话及其中的全部记录，此操作无法撤销。": [
    "This permanently deletes {0} conversations and all their messages. You can’t undo this action.",
    "即將刪除 {0} 段對話和其中的所有紀錄。刪除後無法復原。"
  ],
  "将删除没有被画布、资产、生成记录、聊天和插件使用的图片与音视频。已删除内容的撤销记录可能无法再恢复其中的文件。": [
    "This deletes images, videos, and audio files that no canvas, asset, generation record, chat, or plugin uses. If you undo an earlier deletion, you may not be able to recover those files.",
    "系統會刪除畫布、資產、生成紀錄、聊天和外掛都沒用到的圖片、音訊和影片。清理後，即使復原先前刪除的內容，也可能找不回這些檔案。"
  ],
  "将新增": [
    "This will add",
    "將新增"
  ],
  "将选中节点打组": [
    "Group selected nodes",
    "將選取的節點組成群組"
  ],
  "尚": [
    " your ",
    "尚"
  ],
  "尚无已返回的用量": [
    "No usage data reported yet",
    "尚未收到用量資訊"
  ],
  "尚未定时拉取": [
    "No scheduled refresh yet",
    "尚未執行定期更新"
  ],
  "尚未拉取": [
    "Not refreshed yet",
    "尚未更新"
  ],
  "尺寸": [
    "Dimensions",
    "尺寸"
  ],
  "局部编辑": [
    "Edit selected area",
    "局部編輯"
  ],
  "局部编辑结果": [
    "Edited area",
    "局部編輯結果"
  ],
  "局部遮罩编辑": [
    "Edit masked area",
    "局部遮罩編輯"
  ],
  "居中聚焦": [
    "Center on selection",
    "將焦點移至畫面中央"
  ],
  "展开侧栏": [
    "Expand sidebar",
    "展開側邊欄"
  ],
  "展开面板": [
    "Expand panel",
    "展開面板"
  ],
  "属性": [
    "Properties",
    "屬性"
  ],
  "工作台原始亮色外观": [
    "Default light workspace theme",
    "工作區預設的淺色外觀"
  ],
  "工作台原始暗色外观": [
    "Default dark workspace theme",
    "工作區預設的深色外觀"
  ],
  "工作台配色": [
    "Workspace colors",
    "工作區配色"
  ],
  "左侧只预览方向，结果会基于原图重新生成": [
    "The preview on the left shows the angle only. The new image is generated from the original.",
    "左側僅供預覽角度，實際圖片會依原圖重新生成"
  ],
  "左右角度": [
    "Horizontal angle",
    "水平角度"
  ],
  "左肘": [
    "Left elbow",
    "左肘"
  ],
  "左肩": [
    "Left shoulder",
    "左肩"
  ],
  "左膝": [
    "Left knee",
    "左膝"
  ],
  "左髋": [
    "Left hip",
    "左髖"
  ],
  "已从剪切板添加图片": [
    "Image added from clipboard",
    "已從剪貼簿新增圖片"
  ],
  "已从剪切板添加文本": [
    "Text added from clipboard",
    "已從剪貼簿新增文字"
  ],
  "已使用": [
    "Used",
    "已使用"
  ],
  "已保存": [
    "Saved",
    "已儲存"
  ],
  "已保存，输入新密钥可替换": [
    "Saved. Enter a new key to replace it.",
    "已儲存。輸入新金鑰即可更換"
  ],
  "已切分为 {0} 个子节点": [
    "Split into {0} child nodes",
    "已分割成 {0} 個子節點"
  ],
  "已删除 {0} 个资产": [
    "Assets deleted: {0}",
    "已刪除 {0} 項資產"
  ],
  "已删除 {0} 条对话": [
    "Conversations deleted: {0}",
    "已刪除 {0} 段對話"
  ],
  "已加入参考图": [
    "Reference image added",
    "已加入參考圖"
  ],
  "已加入我的资产": [
    "Added to My assets",
    "已加入「我的資產」"
  ],
  "已复制": [
    "Copied",
    "已複製"
  ],
  "已复制提示词": [
    "Prompt copied",
    "已複製提示詞"
  ],
  "已安装": [
    "Installed",
    "已安裝"
  ],
  "已完成": [
    "Completed",
    "已完成"
  ],
  "已导入 {0} 个画布": [
    "Canvases imported: {0}",
    "已匯入 {0} 張畫布"
  ],
  "已导入 {0} 个脚本，请选择需要使用的调用方式": [
    "Scripts imported: {0}. Choose a call method to use.",
    "已匯入 {0} 份腳本，請選擇要使用的呼叫方式"
  ],
  "已导入 {0} 个资产": [
    "Assets imported: {0}",
    "已匯入 {0} 項資產"
  ],
  "已导出 {0} 个元素": [
    "Elements exported: {0}",
    "已匯出 {0} 個元素"
  ],
  "已思考": [
    "Thought for",
    "已思考"
  ],
  "已思考几秒": [
    "Thought for a few seconds",
    "已思考數秒"
  ],
  "已拉取 {0} 个模型": [
    "Models fetched: {0}",
    "已取得 {0} 個模型"
  ],
  "已拒绝": [
    "Declined",
    "已拒絕"
  ],
  "已拒绝这张生成卡片，等 Agent 调整后续操作。": [
    "Generation declined. Waiting for the agent to adjust the next steps.",
    "已拒絕這張生成卡片，正在等 Agent 調整接下來的步驟。"
  ],
  "已暂停记录新调用，可在插件配置中恢复。": [
    "Call logging is paused. You can resume it in the plugin settings.",
    "已暫停記錄新的呼叫。如要繼續記錄，請到外掛設定中重新啟用。"
  ],
  "已添加": [
    "Added",
    "已新增"
  ],
  "已添加 {0} 个资产": [
    "Assets added: {0}",
    "已新增 {0} 項資產"
  ],
  "已添加 {0} 个镜头，可在导演台中撤销。": [
    "Shots added: {0}. You can undo this in Director Studio.",
    "已新增 {0} 個鏡頭，可在導演台復原這項操作。"
  ],
  "已添加 {0} 张参考图，可在「我的资产 / 默认素材」查看": [
    "Reference images added: {0}. Find them in My assets → Default assets.",
    "已新增 {0} 張參考圖，可到「我的資產 → 預設素材」查看"
  ],
  "已添加 {0} 张图片到画布": [
    "Images added to the canvas: {0}",
    "已新增 {0} 張圖片到畫布"
  ],
  "已生成图片节点": [
    "Image node created",
    "已生成圖片節點"
  ],
  "已生成的内容会保留。": [
    "Anything already generated will be kept.",
    "已生成的內容會保留。"
  ],
  "已知 Token": [
    "Reported tokens",
    "已知的 Token 用量"
  ],
  "已移动": [
    "Moved",
    "已移動"
  ],
  "已经到底了": [
    "End of list",
    "已顯示所有項目"
  ],
  "已获取最新版本信息": [
    "Retrieved the latest version information",
    "已取得最新版本資訊"
  ],
  "已读取 {0} 张参考图": [
    "Reference images loaded: {0}",
    "已讀取 {0} 張參考圖"
  ],
  "已读取 {0} 张参考图，可在「我的资产 / 默认素材」查看": [
    "Reference images loaded: {0}. Find them in My assets → Default assets.",
    "已讀取 {0} 張參考圖，可到「我的資產 → 預設素材」查看"
  ],
  "已跳过 {0} 个不支持的文件": [
    "Unsupported files skipped: {0}",
    "已略過 {0} 個不支援的檔案"
  ],
  "已选": [
    "Selected",
    "已選"
  ],
  "已选 {0}": [
    "{0} selected",
    "已選 {0}"
  ],
  "已选中": [
    "Selected",
    "已選取"
  ],
  "布局方式": [
    "Layout",
    "配置方式"
  ],
  "平均约": [
    "Average size",
    "平均約"
  ],
  "平均耗时": [
    "Average latency",
    "平均所需時間"
  ],
  "广角": [
    "Wide angle",
    "廣角"
  ],
  "广角镜头": [
    "Wide-angle lens",
    "廣角鏡頭"
  ],
  "应用密码": [
    "App password",
    "應用程式密碼"
  ],
  "应用配色": [
    "Apply color scheme",
    "套用配色"
  ],
  "应用镜头布局": [
    "Apply camera layout",
    "套用鏡頭配置"
  ],
  "开关项": [
    "Options",
    "顯示與操作選項"
  ],
  "开关项设置": [
    "Display and interaction settings",
    "設定顯示與操作選項"
  ],
  "开启后侧栏会增加「调用统计」入口，也可以随时在此处的「调用统计」标签页查看。": [
    "Show Call stats in the sidebar. The Call stats tab is always available here.",
    "啟用後，側邊欄會多出「呼叫統計」選項。你也可以隨時切到這裡的「呼叫統計」分頁查看。"
  ],
  "开启后生成无背景的透明图像（仅部分模型可用）": [
    "Generate images with a transparent background. Only some models support this.",
    "生成背景透明的圖片（僅部分模型支援）"
  ],
  "开启后，新生成或导入的图片会额外生成缩略图以减轻画布渲染压力；关闭时直接渲染原图，仅影响之后新增的图片。": [
    "Use thumbnails to display new images faster on the canvas. Turn this off to show the original images. This setting applies only to images you generate or import after the change.",
    "啟用後，系統會為新生成或匯入的圖片建立縮圖，讓畫布顯示更流暢。停用後會直接顯示原圖。這項設定只影響之後新增的圖片。"
  ],
  "开启周期后，页面打开期间会按周期自动拉取所有启用的来源。": [
    "While this page is open, all enabled sources refresh automatically at the interval you choose.",
    "設定更新間隔後，只要頁面開著，系統就會定期更新所有已啟用的來源。"
  ],
  "开启：地址/存储桶/文件；关闭：存储桶.地址/文件。按存储服务要求选择。": [
    "When enabled, the format is URL/bucket/file. When disabled, it is bucket.URL/file. Choose the format your storage provider requires.",
    "啟用時使用「網址/儲存桶/檔案」，停用時使用「儲存桶.網址/檔案」。請依儲存服務的規定選擇。"
  ],
  "开始使用": [
    "Get started",
    "開始使用"
  ],
  "开始创作": [
    "Start creating",
    "開始創作"
  ],
  "开始时间": [
    "Start time",
    "開始時間"
  ],
  "开始生成": [
    "Start generating",
    "開始生成"
  ],
  "引用图片预览": [
    "Reference image preview",
    "引用圖片預覽"
  ],
  "引用该节点生成": [
    "Generate from this node",
    "以這個節點為參考來生成內容"
  ],
  "弯曲": [
    "Bend",
    "彎曲"
  ],
  "当前": [
    "Current",
    "目前"
  ],
  "当前使用": [
    "In use",
    "目前使用"
  ],
  "当前对话用量": [
    "Usage for this conversation",
    "這段對話的用量"
  ],
  "当前机位截图": [
    "Current camera snapshot",
    "目前機位截圖"
  ],
  "当前版本": [
    "Current version",
    "目前版本"
  ],
  "当前生成请求会被中断，已经生成完成的内容会保留。": [
    "Generation will stop. Anything already generated will be kept.",
    "系統會停止這次生成，並保留已生成的內容。"
  ],
  "当前视角截图": [
    "Snapshot of current view",
    "目前視角截圖"
  ],
  "当前还没有机位截图，可先从当前机位生成一张预览。": [
    "No snapshots yet. Capture a preview with the current camera.",
    "目前還沒有機位截圖。你可以先用這個機位擷取一張預覽圖。"
  ],
  "当前默认（至少保留一个可选项）": [
    "Default option. Keep at least one option enabled.",
    "目前的預設值（至少須保留一個選項）"
  ],
  "当前默认，点击移除": [
    "Default option. Click to remove.",
    "目前的預設值，點一下即可移除"
  ],
  "当前：交互中。点击切回「移动」——拖动可移动节点": [
    "Interact mode. Switch to Move to drag nodes.",
    "目前為互動模式。點一下切回移動模式，即可拖曳節點。"
  ],
  "当前：可移动。点击切到「交互」——可操作节点内容（如转动全景）": [
    "Move mode. Switch to Interact to use the node’s controls, such as rotating a panorama.",
    "目前為移動模式。點一下切換到互動模式，即可操作節點內容，例如旋轉全景圖。"
  ],
  "录制": [
    "Record",
    "錄製"
  ],
  "录制已添加到画布": [
    "Recording added to canvas",
    "已將錄製的影片加入畫布"
  ],
  "录制未开始，请确认视口已打开后重试。": [
    "Couldn’t start recording. Make sure the viewport is open and try again.",
    "無法開始錄製，請確認已開啟檢視區後再試一次。"
  ],
  "录制未能添加到画布，请重试。": [
    "Couldn’t add the recording to the canvas. Try again.",
    "無法將錄製的影片加入畫布，請再試一次。"
  ],
  "待确认": [
    "Awaiting confirmation",
    "等待確認"
  ],
  "快捷工具": [
    "Quick tools",
    "快速工具"
  ],
  "快捷键": [
    "Keyboard shortcuts",
    "快捷鍵"
  ],
  "思考": [
    "Reasoning",
    "思考"
  ],
  "思考层级": [
    "Reasoning effort",
    "推理程度"
  ],
  "思考强度": [
    "Reasoning effort",
    "推理程度"
  ],
  "恢复全部": [
    "Restore all",
    "全部還原"
  ],
  "恢复已隐藏的内置脚本": [
    "Show hidden built-in scripts",
    "重新顯示已隱藏的內建腳本"
  ],
  "恢复预设配色": [
    "Restore default colors",
    "還原預設配色"
  ],
  "恢复默认": [
    "Restore defaults",
    "還原預設值"
  ],
  "恢复默认导航": [
    "Restore default navigation",
    "還原預設導覽設定"
  ],
  "成功 ·": [
    "successful ·",
    "成功 ·"
  ],
  "成功率": [
    "Success rate",
    "成功率"
  ],
  "我的插件": [
    "My plugins",
    "我的外掛"
  ],
  "我的模型": [
    "My models",
    "我的模型"
  ],
  "我的画布": [
    "My canvases",
    "我的畫布"
  ],
  "我的资产": [
    "My assets",
    "我的資產"
  ],
  "截图": [
    "Snapshot",
    "截圖"
  ],
  "截图未完成，请重试。": [
    "Couldn’t take a snapshot. Try again.",
    "無法擷取畫面，請再試一次。"
  ],
  "所选元素未能完整导出，请确认元素和原文件仍可用后重试。": [
    "Some items couldn’t be exported. Make sure the items and their original files are still available, then try again.",
    "部分選取的元素無法匯出，請確認元素和原始檔案仍可使用後再試一次。"
  ],
  "手动坐标": [
    "Manual coordinates",
    "手動輸入座標"
  ],
  "手动配置": [
    "Manual configuration",
    "手動設定"
  ],
  "打开 {0}": [
    "Open {0}",
    "開啟 {0}"
  ],
  "打开存储文件夹": [
    "Open storage folder",
    "開啟儲存資料夾"
  ],
  "打开导演台": [
    "Open Director Studio",
    "開啟導演台"
  ],
  "打开导航菜单": [
    "Open navigation menu",
    "開啟導覽選單"
  ],
  "打开小地图": [
    "Open minimap",
    "開啟小地圖"
  ],
  "打开画布": [
    "Open canvas",
    "開啟畫布"
  ],
  "打开画布菜单": [
    "Open canvas menu",
    "開啟畫布選單"
  ],
  "打开节点面板": [
    "Open node panel",
    "開啟節點面板"
  ],
  "打组": [
    "Group",
    "建立群組"
  ],
  "扩展节点": [
    "Plugin nodes",
    "擴充節點"
  ],
  "扩展节点与工具": [
    "Plugin nodes and tools",
    "擴充節點與工具"
  ],
  "扭转": [
    "Twist",
    "扭轉"
  ],
  "批量移除": [
    "Remove selected",
    "批次移除"
  ],
  "批量选择": [
    "Select multiple",
    "批次選擇"
  ],
  "找不到提示词，无法重试": [
    "Can’t retry because the prompt is missing.",
    "找不到提示詞，無法再試一次"
  ],
  "把「{0}」移动到：": [
    "Move “{0}” to:",
    "將「{0}」移至："
  ],
  "把多个节点归为一组": [
    "Group multiple nodes together",
    "將多個節點組成群組"
  ],
  "把选中的 {0} 个资产移动到：": [
    "Move selected assets ({0}) to:",
    "將選取的 {0} 項資產移至："
  ],
  "投掷": [
    "Throw",
    "投擲"
  ],
  "抱臂": [
    "Arms crossed",
    "抱臂"
  ],
  "拉取周期": [
    "Refresh interval",
    "更新間隔"
  ],
  "拉取提示词失败，请重试。": [
    "Couldn’t fetch prompts. Try again.",
    "無法取得提示詞，請再試一次。"
  ],
  "拉取模型列表": [
    "Fetch model list",
    "取得模型清單"
  ],
  "拍照": [
    "Take photo",
    "拍照"
  ],
  "拒绝": [
    "Decline",
    "拒絕"
  ],
  "拖动时关闭对齐吸附": [
    "Disable snapping while dragging",
    "拖曳時暫停自動對齊"
  ],
  "招手": [
    "Wave",
    "招手"
  ],
  "按日统计": [
    "Daily stats",
    "依日期統計"
  ],
  "按标题查询": [
    "Search by title",
    "依標題搜尋"
  ],
  "按行列切分图片": [
    "Split an image into rows and columns",
    "依列與欄分割圖片"
  ],
  "换图": [
    "Replace image",
    "更換圖片"
  ],
  "排序方式": [
    "Sort by",
    "排序方式"
  ],
  "推理 ·": [
    "Reasoning ·",
    "推理 ·"
  ],
  "推理强度": [
    "Reasoning effort",
    "推理程度"
  ],
  "推进": [
    "Dolly in",
    "推進"
  ],
  "描述你想在画布上完成的事情": [
    "What would you like to do on the canvas?",
    "你想在畫布上完成什麼？"
  ],
  "描述你想完成的任务，Agent 会先给出生成卡片，确认后再生成…": [
    "Describe what you want to create. The agent will show you the settings and wait for your approval before it starts…",
    "說說你想做什麼。Agent 會先列出生成設定，等你確認後再開始製作…"
  ],
  "描述画面主体、风格、构图、光线和用途，输入 @ 引用参考图…": [
    "Describe the subject, style, composition, lighting, and intended use. Type @ to reference an image…",
    "描述畫面的主體、風格、構圖、光線和用途。輸入 @ 即可引用參考圖…"
  ],
  "描述要如何修改当前的 {0} 内容": [
    "What would you like to change in this {0}?",
    "你想怎麼修改這份 {0} 內容？"
  ],
  "描述要生成的 {0} 内容": [
    "Describe what you’d like to create in {0}",
    "描述你想生成的 {0} 內容"
  ],
  "描述要生成的声音内容、语气和用途，例如温暖自然的中文旁白…": [
    "Describe what you want to hear, the tone, and how you’ll use it. For example, a warm, natural voiceover in Mandarin…",
    "描述音訊的內容、語氣和用途，例如一段溫暖自然的中文旁白…"
  ],
  "描述镜头运动、主体动作、场景氛围和画面风格，输入 @ 引用参考图…": [
    "Describe the camera movement, action, mood, and visual style. Type @ to reference an image…",
    "描述運鏡方式、主體動作、場景氛圍和畫面風格。輸入 @ 即可引用參考圖…"
  ],
  "提示词": [
    "Prompt",
    "提示詞"
  ],
  "提示词中心": [
    "Prompt Library",
    "提示詞庫"
  ],
  "提示词内容": [
    "Prompt text",
    "提示詞內容"
  ],
  "提示词内容分页": [
    "Prompt pages",
    "提示詞內容分頁"
  ],
  "提示词库": [
    "Prompt Library",
    "提示詞庫"
  ],
  "提示词来源": [
    "Prompt sources",
    "提示詞來源"
  ],
  "插件": [
    "Plugins",
    "外掛"
  ],
  "插件下载源": [
    "Plugin download source",
    "外掛下載來源"
  ],
  "插件包地址": [
    "Plugin package URL",
    "外掛套件網址"
  ],
  "插件安装": [
    "Install plugins",
    "安裝外掛"
  ],
  "插件已安装": [
    "Plugin installed",
    "外掛已安裝"
  ],
  "插件提供的更多节点": [
    "More nodes from plugins",
    "更多外掛提供的節點"
  ],
  "插件暂时无法显示，请关闭后重试。": [
    "Can’t display this plugin right now. Close it and try again.",
    "暫時無法顯示外掛，請關閉後再試一次。"
  ],
  "插件模板": [
    "Plugin template",
    "外掛範本"
  ],
  "插件详情": [
    "Plugin details",
    "外掛詳細資訊"
  ],
  "插件说明暂时无法加载，请重试。": [
    "Couldn’t load the plugin description. Try again.",
    "暫時無法載入外掛說明，請再試一次。"
  ],
  "插入": [
    "Insert",
    "插入"
  ],
  "插入画布": [
    "Insert into canvas",
    "插入畫布"
  ],
  "插入素材": [
    "Insert asset",
    "插入素材"
  ],
  "搜索分组模型": [
    "Search group models",
    "搜尋群組內的模型"
  ],
  "搜索场景内容": [
    "Search scene content",
    "搜尋場景內容"
  ],
  "搜索场景对象": [
    "Search scene objects",
    "搜尋場景物件"
  ],
  "搜索拉取到的模型": [
    "Search fetched models",
    "搜尋已取得的模型"
  ],
  "搜索提示词": [
    "Search prompts",
    "搜尋提示詞"
  ],
  "搜索提示词库": [
    "Search prompt library",
    "搜尋提示詞庫"
  ],
  "搜索标题、内容或标签": [
    "Search titles, content, or tags",
    "搜尋標題、內容或標籤"
  ],
  "搜索模型": [
    "Search models",
    "搜尋模型"
  ],
  "搜索模型或渠道": [
    "Search models or channels",
    "搜尋模型或模型服務"
  ],
  "搜索节点": [
    "Search nodes",
    "搜尋節點"
  ],
  "搜索调用方式或说明": [
    "Search call methods or descriptions",
    "搜尋呼叫方式或說明"
  ],
  "搜索资产": [
    "Search assets",
    "搜尋資產"
  ],
  "搜索资产名": [
    "Search asset names",
    "搜尋資產名稱"
  ],
  "搭建 3D 场景，拍照或录制视频": [
    "Build 3D scenes, take photos, or record video",
    "建立 3D 場景，拍照或錄影"
  ],
  "摄像机": [
    "Cameras",
    "攝影機"
  ],
  "摄像机截图": [
    "Camera snapshots",
    "攝影機截圖"
  ],
  "撤回切图调整": [
    "Undo split changes",
    "復原圖片分割設定"
  ],
  "撤回局部涂抹": [
    "Undo brush stroke",
    "復原局部塗抹"
  ],
  "撤销": [
    "Undo",
    "復原"
  ],
  "播放视频": [
    "Play video",
    "播放影片"
  ],
  "播放音频": [
    "Play audio",
    "播放音訊"
  ],
  "擦除": [
    "Erase",
    "擦除"
  ],
  "支持 .tgz 插件文件，最大 30 MB": [
    "Upload a .tgz plugin package up to 30 MB.",
    "支援 .tgz 格式的外掛檔案，大小上限為 30 MB"
  ],
  "收藏稳定出图的提示词、参考风格和结果图片，让下一次创作从已有经验开始。": [
    "Save your favorite prompts, reference styles, and results so you can reuse them in your next project.",
    "把好用的提示詞、喜歡的風格和生成的圖片收藏起來，下次創作時就能直接取用。"
  ],
  "收起侧栏": [
    "Collapse sidebar",
    "收合側邊欄"
  ],
  "收起面板": [
    "Collapse panel",
    "收合面板"
  ],
  "放大": [
    "Zoom in",
    "放大"
  ],
  "放大/缩小画布": [
    "Zoom in or out on the canvas",
    "放大或縮小畫布"
  ],
  "放大图片": [
    "Upscale image",
    "放大圖片"
  ],
  "放大图片分辨率": [
    "Increase image resolution",
    "提高圖片解析度"
  ],
  "放大算法": [
    "Upscaling algorithm",
    "放大演算法"
  ],
  "放大编辑": [
    "Expand editor",
    "放大編輯區"
  ],
  "放大预览": [
    "Enlarge preview",
    "放大預覽"
  ],
  "放弃修改并重新加载": [
    "Discard changes and reload",
    "捨棄變更並重新載入"
  ],
  "放弃录制": [
    "Discard recording",
    "捨棄錄影"
  ],
  "文件夹": [
    "Folder",
    "資料夾"
  ],
  "文件夹名称": [
    "Folder name",
    "資料夾名稱"
  ],
  "文件夹已删除": [
    "Folder deleted",
    "資料夾已刪除"
  ],
  "文本": [
    "Text",
    "文字"
  ],
  "文本内容": [
    "Text content",
    "文字內容"
  ],
  "文本已加入，封面图片暂时无法保存。": [
    "Text added, but the cover image couldn’t be saved.",
    "已加入文字，但暫時無法儲存封面圖片。"
  ],
  "文本生成": [
    "Text generation",
    "文字生成"
  ],
  "文本节点为空，无法生图": [
    "Add text to the node before generating an image.",
    "文字節點沒有內容，無法生成圖片"
  ],
  "文本设置": [
    "Text settings",
    "文字設定"
  ],
  "文档": [
    "Document",
    "文件"
  ],
  "断开参考连接": [
    "Disconnect reference",
    "取消參考連結"
  ],
  "断开连接": [
    "Disconnect",
    "中斷連線"
  ],
  "新增": [
    "Add",
    "新增"
  ],
  "新增分组": [
    "Add group",
    "新增群組"
  ],
  "新增提示词来源": [
    "Add prompt source",
    "新增提示詞來源"
  ],
  "新增来源": [
    "Add source",
    "新增來源"
  ],
  "新增渠道": [
    "Add channel",
    "新增模型服務"
  ],
  "新增脚本": [
    "Add script",
    "新增腳本"
  ],
  "新对话": [
    "New conversation",
    "新對話"
  ],
  "新建": [
    "New",
    "新增"
  ],
  "新建一个画布后，就可以独立保存节点、连线和画布外观。": [
    "Each canvas saves its own nodes, connections, and appearance settings.",
    "建立畫布後，每張畫布都能分別儲存自己的節點、連線和外觀設定。"
  ],
  "新建对话": [
    "New conversation",
    "開始新對話"
  ],
  "新建文件夹": [
    "New folder",
    "新增資料夾"
  ],
  "新建画布": [
    "New canvas",
    "新增畫布"
  ],
  "新建画布图片节点时使用；创作页张数可在输入框的参数弹窗里选择。": [
    "Sets the default image count for new canvas nodes. On the Create page, choose the image count in the prompt settings.",
    "這是新增圖片節點時的預設張數。在創作頁面，你可以從輸入框的參數設定中調整張數。"
  ],
  "旋转": [
    "Rotate",
    "旋轉"
  ],
  "无匹配提示词": [
    "No matching prompts",
    "找不到符合條件的提示詞"
  ],
  "无法核实这项视频任务的原连接。请到提交时的渠道查看任务结果。": [
    "Couldn’t verify the original connection for this video task. Check the result in the channel you used to submit it.",
    "無法確認這項影片任務原本使用的連線。請到送出任務時使用的模型服務查看結果。"
  ],
  "无法进入全屏模式": [
    "Couldn’t enter full screen.",
    "無法進入全螢幕模式"
  ],
  "无法连接本地代理，请确认命令已启动且地址填写正确。": [
    "Couldn’t connect to the local proxy. Check that the proxy is running and the URL is correct.",
    "無法連上本機代理伺服器。請確認已執行啟動指令，並檢查網址是否正確。"
  ],
  "无限画布": [
    "Infinite Canvas",
    "無限畫布"
  ],
  "无限画布深度优化分支": [
    "Optimized fork of Infinite Canvas",
    "無限畫布進階最佳化分支"
  ],
  "日光纸色与克制青蓝": [
    "Sunlit paper and muted teal",
    "日光紙白與沉穩青藍"
  ],
  "日期": [
    "Date",
    "日期"
  ],
  "显示侧栏": [
    "Show sidebar",
    "顯示側邊欄"
  ],
  "显示按钮文字": [
    "Show button labels",
    "顯示按鈕文字"
  ],
  "显示的导航入口": [
    "Visible navigation links",
    "要顯示的導覽項目"
  ],
  "晨光暖白与轻柔紫色": [
    "Warm white and soft lavender",
    "晨光暖白與淡紫色"
  ],
  "暂不支持当前版本": [
    "This version isn’t supported yet.",
    "目前不支援這個版本"
  ],
  "暂停后保留已有记录，正在进行的调用仍会记录结果。": [
    "Pausing does not delete existing logs. The app still records results for calls in progress.",
    "暫停後，系統會保留現有紀錄，並繼續記錄進行中呼叫的結果。"
  ],
  "暂无任何模型": [
    "No models yet",
    "目前沒有可用的模型"
  ],
  "暂无内容": [
    "No content yet",
    "目前沒有內容"
  ],
  "暂无对话": [
    "No conversations yet",
    "目前沒有對話"
  ],
  "暂无封面": [
    "No cover yet",
    "目前沒有封面"
  ],
  "暂无提示词": [
    "No prompts yet",
    "目前沒有提示詞"
  ],
  "暂无摄像机截图": [
    "No camera snapshots yet",
    "目前沒有攝影機截圖"
  ],
  "暂无生成记录": [
    "No generation history yet",
    "目前沒有生成紀錄"
  ],
  "暂无画布": [
    "No canvases yet",
    "目前沒有畫布"
  ],
  "暂无素材": [
    "No prompts yet",
    "目前沒有素材"
  ],
  "暂无调用记录，使用模型后会显示在这里。": [
    "Your call history will appear here after you use a model.",
    "目前沒有呼叫紀錄。使用模型後，紀錄就會顯示在這裡。"
  ],
  "暂无预览": [
    "No preview available",
    "目前沒有預覽"
  ],
  "暂时无法保存画布外观，请重试。": [
    "Couldn’t save the canvas appearance. Try again.",
    "暫時無法儲存畫布外觀，請再試一次。"
  ],
  "暂时无法保存素材，请重试。": [
    "Couldn’t save this item. Try again.",
    "暫時無法儲存素材，請再試一次。"
  ],
  "暂时无法生成": [
    "Generation is temporarily unavailable.",
    "暫時無法生成"
  ],
  "暂时无法读取创作记录。": [
    "Couldn’t load your creation history.",
    "暫時無法讀取創作紀錄。"
  ],
  "暂时无法读取原图": [
    "Couldn’t load the original image.",
    "暫時無法讀取原圖"
  ],
  "暂时无法读取存储用量，请点击「刷新统计」重试。": [
    "Couldn’t load storage usage. Click “Refresh stats” to try again.",
    "暫時無法讀取儲存空間用量，請點選「更新統計資料」再試一次。"
  ],
  "暂时无法调整画布视图，请重试。": [
    "Couldn’t adjust the canvas view. Try again.",
    "暫時無法調整畫布檢視，請再試一次。"
  ],
  "更多": [
    "More",
    "更多"
  ],
  "更多工具": [
    "More tools",
    "更多工具"
  ],
  "更多操作：{0}": [
    "More actions for {0}",
    "更多操作：{0}"
  ],
  "更新": [
    "Update",
    "更新"
  ],
  "更新于 {0}": [
    "Updated {0}",
    "更新於 {0}"
  ],
  "更新失败": [
    "Update failed",
    "更新失敗"
  ],
  "更新失败，已保留旧缓存": [
    "Update failed. The cached version is still available.",
    "更新失敗，已保留原有的快取資料"
  ],
  "更新：{0}": [
    "Updated: {0}",
    "更新：{0}"
  ],
  "替换为连接图片": [
    "Replace with connected image",
    "改用已連結的圖片"
  ],
  "最小插件模板：一个笔记节点和一个设置标签。": [
    "A starter plugin with a note node and a settings tab.",
    "基本外掛範本，包含一個筆記節點和一個設定分頁。"
  ],
  "最新": [
    "Latest",
    "最新"
  ],
  "最新版本": [
    "Latest version",
    "最新版本"
  ],
  "最近一轮上下文：{0} Token{1}\n包含输入、输出、工具与思考，尚未计入新输入。": [
    "Context used last turn: {0} tokens{1}\nIncludes input, output, tool calls, and reasoning. Excludes your latest input.",
    "上一輪對話的上下文用量：{0} 個 Token{1}\n包含輸入、輸出、工具呼叫和思考用量，尚未計入這次的輸入。"
  ],
  "最近一轮每秒输出的 Token 数，包含思考；不计首个输出前的等待和画布操作耗时": [
    "Output tokens per second in the last turn, including reasoning. This excludes the time spent waiting for the first token and performing canvas actions.",
    "上一輪對話每秒輸出的 Token 數，包含思考用量。計算時會扣除開始輸出前的等待時間和操作畫布的時間。"
  ],
  "最近画布": [
    "Recent canvases",
    "最近使用的畫布"
  ],
  "最高": [
    "Highest",
    "最高"
  ],
  "有模型正在使用此脚本。删除后需要重新选择调用方式才能继续生成。": [
    "Some models still use this script. If you delete it, choose another call method for those models before generating again.",
    "仍有模型在使用這份腳本。刪除後，必須重新選擇呼叫方式才能繼續生成。"
  ],
  "服务地址": [
    "Service URL",
    "服務網址"
  ],
  "未保存的修改。": [
    "unsaved changes.",
    "未儲存的變更。"
  ],
  "未加载预览": [
    "Preview not loaded",
    "未載入預覽"
  ],
  "未发布": [
    "Unpublished",
    "尚未發布"
  ],
  "未同步": [
    "Not synced",
    "尚未同步"
  ],
  "未命名": [
    "Untitled",
    "未命名"
  ],
  "未命名画布": [
    "Untitled canvas",
    "未命名畫布"
  ],
  "未命名节点": [
    "Untitled node",
    "未命名節點"
  ],
  "未搜索到内容": [
    "No results found",
    "找不到符合條件的內容"
  ],
  "未知": [
    "Unknown",
    "未知"
  ],
  "未获取到可用模型": [
    "No models available",
    "找不到可用的模型"
  ],
  "未设置": [
    "Not set",
    "未設定"
  ],
  "未设置模型上下文上限": [
    "No context limit set for this model",
    "尚未設定模型的上下文上限"
  ],
  "未设置，不自动压缩": [
    "No limit set. Auto-compression is off.",
    "未設定上限，不會自動壓縮"
  ],
  "本地代理": [
    "Local proxy",
    "本機代理伺服器"
  ],
  "本地存储": [
    "Local storage",
    "本機儲存"
  ],
  "本地导入": [
    "Import from device",
    "從本機匯入"
  ],
  "本次模型：{0}": [
    "Model: {0}",
    "這次使用的模型：{0}"
  ],
  "机位视角": [
    "Camera view",
    "機位視角"
  ],
  "条": [
    "entries",
    "筆"
  ],
  "条结果没有展开": [
    "more results not shown",
    "筆結果尚未展開"
  ],
  "条记录": [
    "records",
    "筆紀錄"
  ],
  "来源配置会被移除，已经加入我的资产的内容不受影响。": [
    "This removes the source settings. Everything saved in My assets will remain available.",
    "系統會移除這個來源的設定，已加入「我的資產」的內容不受影響。"
  ],
  "来自提示词库": [
    "From the prompt library",
    "來自提示詞庫"
  ],
  "松林夜色与朦胧玫瑰": [
    "Midnight pine and dusty rose",
    "松林夜色與朦朧玫瑰"
  ],
  "极高": [
    "Very high",
    "極高"
  ],
  "柔和奶白与明快蓝色": [
    "Soft ivory and bright blue",
    "柔和奶白與明亮藍色"
  ],
  "柔和粉彩与深色基底": [
    "Soft pastels on a dark background",
    "柔和粉彩與深色基底"
  ],
  "查看": [
    "View",
    "檢視"
  ],
  "查看{0}": [
    "View {0}",
    "檢視「{0}」"
  ],
  "查看全部{0}": [
    "View all {0}",
    "查看所有{0}"
  ],
  "查看内容": [
    "View content",
    "檢視內容"
  ],
  "查看原图": [
    "View original image",
    "檢視原圖"
  ],
  "查看参考图 {0}": [
    "View reference image {0}",
    "檢視參考圖 {0}"
  ],
  "查看参考图：{0}": [
    "View reference image: {0}",
    "檢視參考圖：{0}"
  ],
  "查看图片详情": [
    "View image details",
    "檢視圖片詳細資訊"
  ],
  "查看大图": [
    "View full size",
    "檢視大圖"
  ],
  "查看截图 {0}": [
    "View snapshot {0}",
    "檢視截圖 {0}"
  ],
  "查看提示词库": [
    "Open prompt library",
    "檢視提示詞庫"
  ],
  "查看模型调用次数、成功率、耗时和聊天用量，并展开单次调用的请求参数、实际发给模型服务的请求与返回": [
    "View model calls, success rates, response times, and chat usage. Expand a call to see its parameters, the request sent to the provider, and the response.",
    "查看模型呼叫次數、成功率、所需時間和聊天用量。展開單筆紀錄，即可查看呼叫參數、實際送出的請求和模型服務的回應。"
  ],
  "查看版本更新": [
    "View release notes",
    "查看版本更新內容"
  ],
  "查看生成结果 {0}": [
    "View result {0}",
    "檢視生成結果 {0}"
  ],
  "查看节点信息": [
    "View node info",
    "檢視節點資訊"
  ],
  "查看详情": [
    "View details",
    "檢視詳細資訊"
  ],
  "查询原任务": [
    "Check original task",
    "查詢原任務"
  ],
  "标准": [
    "Standard",
    "標準"
  ],
  "标签": [
    "Tags",
    "標籤"
  ],
  "标题": [
    "Title",
    "標題"
  ],
  "根目录": [
    "Root directory",
    "根目錄"
  ],
  "格式": [
    "Format",
    "格式"
  ],
  "格斗": [
    "Fighting stance",
    "格鬥"
  ],
  "框选多个节点": [
    "Select multiple nodes",
    "框選多個節點"
  ],
  "检查中...": [
    "Checking…",
    "正在檢查…"
  ],
  "检查更新": [
    "Check for updates",
    "檢查更新"
  ],
  "棱锥": [
    "Pyramid",
    "稜錐"
  ],
  "概览": [
    "Overview",
    "總覽"
  ],
  "模型": [
    "Models",
    "模型"
  ],
  "模型 / 渠道": [
    "Model / channel",
    "模型 / 模型服務"
  ],
  "模型「{0}」无法打开，已不显示。": [
    "Couldn’t open model “{0}”. It’s now hidden.",
    "無法開啟模型「{0}」，已將它隱藏。"
  ],
  "模型列表": [
    "Model list",
    "模型清單"
  ],
  "模型库": [
    "Model library",
    "模型庫"
  ],
  "模型汇总": [
    "Model summary",
    "模型統計摘要"
  ],
  "模型类型": [
    "Model type",
    "模型類型"
  ],
  "模型设置尚未保存，请检查连接后重试。": [
    "Couldn’t save model settings. Check your connection and try again.",
    "無法儲存模型設定，請檢查連線後再試一次。"
  ],
  "模式": [
    "Mode",
    "模式"
  ],
  "模板笔记": [
    "Template note",
    "範本筆記"
  ],
  "横向线": [
    "Horizontal line",
    "水平線"
  ],
  "次调用结果未确认，不计入成功率。可在生成记录中查看结果。": [
    "unconfirmed. These calls don’t count toward the success rate. Check Generation history for details.",
    "次呼叫的結果尚未確認，未列入成功率統計。你可以到「生成紀錄」查看結果。"
  ],
  "正在保存…": [
    "Saving…",
    "正在儲存…"
  ],
  "正在删除对话…": [
    "Deleting conversation…",
    "正在刪除對話…"
  ],
  "正在删除画布…": [
    "Deleting canvas…",
    "正在刪除畫布…"
  ],
  "正在加载使用说明": [
    "Loading instructions…",
    "正在載入使用說明"
  ],
  "正在加载全景…": [
    "Loading panorama…",
    "正在載入全景…"
  ],
  "正在加载提示词": [
    "Loading prompts…",
    "正在載入提示詞"
  ],
  "正在加载插件列表": [
    "Loading plugin list…",
    "正在載入外掛清單…"
  ],
  "正在加载画布": [
    "Loading canvas…",
    "正在載入畫布"
  ],
  "正在加载素材": [
    "Loading prompts…",
    "正在載入素材"
  ],
  "正在压缩上下文…": [
    "Compressing context…",
    "正在壓縮上下文…"
  ],
  "正在启动…": [
    "Starting…",
    "正在啟動…"
  ],
  "正在处理…": [
    "Processing…",
    "正在處理…"
  ],
  "正在安装…": [
    "Installing…",
    "正在安裝…"
  ],
  "正在录制当前视角": [
    "Recording current view…",
    "正在錄製目前視角"
  ],
  "正在思考…": [
    "Thinking…",
    "正在思考…"
  ],
  "正在打开插件页面…": [
    "Opening plugin page…",
    "正在開啟外掛頁面…"
  ],
  "正在打开画布...": [
    "Opening canvas…",
    "正在開啟畫布…"
  ],
  "正在打开节点…": [
    "Opening node…",
    "正在開啟節點…"
  ],
  "正在拉取提示词": [
    "Fetching prompts…",
    "正在取得提示詞…"
  ],
  "正在搜索…": [
    "Searching…",
    "正在搜尋…"
  ],
  "正在添加参考": [
    "Adding reference…",
    "正在加入參考素材…"
  ],
  "正在添加图片…": [
    "Adding image…",
    "正在新增圖片…"
  ],
  "正在生成…": [
    "Generating…",
    "正在生成…"
  ],
  "正在生成全景图…": [
    "Generating panorama…",
    "正在生成全景圖…"
  ],
  "正在统计存储用量": [
    "Calculating storage usage…",
    "正在計算儲存空間用量…"
  ],
  "正在读取原图": [
    "Loading original image…",
    "正在讀取原圖"
  ],
  "正在读取同步设置…": [
    "Loading sync settings…",
    "正在讀取同步設定…"
  ],
  "正在读取图片…": [
    "Loading image…",
    "正在讀取圖片…"
  ],
  "正在读取对话": [
    "Loading conversation…",
    "正在讀取對話"
  ],
  "正在读取对话...": [
    "Loading conversation…",
    "正在讀取對話…"
  ],
  "正在读取画布": [
    "Loading canvas…",
    "正在讀取畫布"
  ],
  "正常": [
    "Normal",
    "正常"
  ],
  "正视": [
    "Front view",
    "正視"
  ],
  "此布局暂时无法使用，请选择其他布局。": [
    "This layout is unavailable. Choose another layout.",
    "暫時無法使用這個版面配置，請選擇其他配置。"
  ],
  "此浏览器无法录制画面。请使用支持画布录制的浏览器。": [
    "This browser can’t record the canvas. Switch to a browser that supports canvas recording.",
    "這個瀏覽器無法錄製畫面，請改用支援畫布錄影的瀏覽器。"
  ],
  "此页面暂不可用": [
    "This page is temporarily unavailable.",
    "暫時無法開啟這個頁面"
  ],
  "歪头": [
    "Head tilt",
    "歪頭"
  ],
  "比例": [
    "Ratio",
    "比例"
  ],
  "比例 {0}": [
    "Ratio: {0}",
    "比例 {0}"
  ],
  "水平旋转": [
    "Horizontal rotation",
    "水平旋轉"
  ],
  "沉淀每一次好结果": [
    "Save your favorite results",
    "收藏滿意的創作成果"
  ],
  "没有匹配的模型": [
    "No matching models",
    "找不到符合條件的模型"
  ],
  "没有匹配的模型，请调整搜索词。": [
    "No models found. Try a different search.",
    "找不到符合條件的模型，請試試其他關鍵字。"
  ],
  "没有子文件夹，将移动到当前位置": [
    "No subfolders here. Items will move to this folder.",
    "這裡沒有子資料夾，項目將移至目前的位置"
  ],
  "没有找到匹配的提示词。": [
    "No matching prompts found.",
    "找不到符合條件的提示詞。"
  ],
  "没有符合条件的调用记录": [
    "No matching calls",
    "沒有符合條件的呼叫紀錄"
  ],
  "没有读取到连接的图片，请确认已把画布上的图片连接到导演台节点。": [
    "No image connected. Connect an image on the canvas to the Director Studio node.",
    "找不到已連結的圖片。請確認畫布上的圖片已連到導演台節點。"
  ],
  "没有返回内容": [
    "No content returned",
    "未收到回應內容"
  ],
  "没有需要清理的文件。": [
    "No unused files to remove.",
    "沒有需要清理的檔案。"
  ],
  "注视坐标": [
    "Look-at coordinates",
    "注視座標"
  ],
  "注视目标": [
    "Look-at target",
    "注視目標"
  ],
  "浅色": [
    "Light",
    "淺色"
  ],
  "测试连接": [
    "Test connection",
    "測試連線"
  ],
  "海报、插画、产品图": [
    "Posters, illustrations, product images",
    "海報、插畫、產品圖"
  ],
  "深色": [
    "Dark",
    "深色"
  ],
  "添加": [
    "Add",
    "新增"
  ],
  "添加参考图": [
    "Add reference image",
    "新增參考圖"
  ],
  "添加参考图，也可粘贴或拖入": [
    "Add a reference image, paste one, or drag it here",
    "新增參考圖，也可以直接貼上或拖曳圖片到這裡"
  ],
  "添加所选模型": [
    "Add selected models",
    "新增所選模型"
  ],
  "添加机位": [
    "Add camera",
    "新增機位"
  ],
  "添加模型 {0}": [
    "Add model {0}",
    "新增模型 {0}"
  ],
  "添加群众": [
    "Add crowd",
    "新增群眾"
  ],
  "添加群众阵列": [
    "Add crowd grid",
    "新增群眾陣列"
  ],
  "添加蒙版遮罩后局部修改": [
    "Add a mask to edit part of the image",
    "加入遮罩，修改圖片的局部區域"
  ],
  "添加角色": [
    "Add character",
    "新增角色"
  ],
  "添加镜头": [
    "Add shot",
    "新增鏡頭"
  ],
  "清晰度": [
    "Resolution",
    "解析度"
  ],
  "清理未使用文件": [
    "Remove unused files",
    "清理未使用的檔案"
  ],
  "清理未使用文件失败，请稍后重试。": [
    "Couldn’t remove unused files. Try again later.",
    "無法清理未使用的檔案，請稍後再試。"
  ],
  "清空": [
    "Clear",
    "清空"
  ],
  "清空全部": [
    "Clear all",
    "清空全部"
  ],
  "清空全部调用记录？": [
    "Clear all call logs?",
    "清空全部呼叫紀錄？"
  ],
  "清空后无法恢复，插件配置会保留。": [
    "You can’t undo this action. Your plugin settings will stay the same.",
    "清除後無法復原，外掛設定會保留。"
  ],
  "清空当前全景图，重新上传": [
    "Clear the current panorama and upload another",
    "清除目前的全景圖並重新上傳"
  ],
  "清空搜索": [
    "Clear search",
    "清除搜尋"
  ],
  "清空画布": [
    "Clear canvas",
    "清空畫布"
  ],
  "清空画布？": [
    "Clear canvas?",
    "清空畫布？"
  ],
  "清空记录": [
    "Clear records",
    "清空紀錄"
  ],
  "清除搜索": [
    "Clear search",
    "清除搜尋"
  ],
  "清除轨迹": [
    "Clear path",
    "清除軌跡"
  ],
  "渠道": [
    "Channels",
    "模型服務"
  ],
  "渠道 / 分组": [
    "Channel / group",
    "模型服務 / 群組"
  ],
  "渠道名称": [
    "Channel name",
    "模型服務名稱"
  ],
  "渠道和 WebDAV 仍填写真实地址，不要填代理地址；关闭开关即可恢复直连。": [
    "Use the original service URLs in your channel and WebDAV settings. Enter the proxy URL only here. Turn off the proxy to connect directly.",
    "模型服務和 WebDAV 請填寫原本的網址，請勿填入代理伺服器的網址。關閉此選項即可恢復直接連線。"
  ],
  "渠道尚未保存，请检查连接后重新修改，或刷新后重试。": [
    "Couldn’t save this channel. Check your connection and edit the channel again, or reload the page and try again.",
    "無法儲存模型服務設定。請檢查連線後重新編輯，或重新整理頁面再試一次。"
  ],
  "温馨提示：您的密钥出现在了网页地址中，建议使用完后轮换密钥，避免泄漏。": [
    "Your API key is visible in the page URL. Replace it with a new key after use to prevent unauthorized access.",
    "網址中含有你的金鑰。為避免金鑰外洩，建議使用完畢後更換金鑰。"
  ],
  "源图": [
    "Original image",
    "原圖"
  ],
  "滚轮缩放 · 中键或空格+左键拖动画面": [
    "Scroll to zoom · Drag with the middle mouse button or hold Space and left-drag to pan",
    "用滾輪縮放 · 按住滑鼠中鍵或空白鍵＋左鍵拖曳畫面"
  ],
  "滚轮缩放 · 中键或空格+左键拖动画面 · Alt+左/右键横拖调笔刷 · Ctrl/Cmd+Z 撤回 · Ctrl/Cmd+Shift+Z 重做": [
    "Scroll to zoom · Middle-drag or Space + left-drag to pan · Alt + left- or right-drag horizontally to adjust the brush · Ctrl/Cmd+Z to undo · Ctrl/Cmd+Shift+Z to redo",
    "用滾輪縮放 · 按住滑鼠中鍵或空白鍵＋左鍵拖曳畫面 · 按住 Alt 和滑鼠左鍵或右鍵，左右拖曳調整筆刷 · Ctrl/Cmd+Z 復原 · Ctrl/Cmd+Shift+Z 取消復原"
  ],
  "滚轮缩放 · 中键或空格+左键拖动画面 · Delete 删除选中线 · Ctrl/Cmd+Z 撤回 · Ctrl/Cmd+Shift+Z 重做": [
    "Scroll to zoom · Middle-drag or Space + left-drag to pan · Delete to remove the selected line · Ctrl/Cmd+Z to undo · Ctrl/Cmd+Shift+Z to redo",
    "用滾輪縮放 · 按住滑鼠中鍵或空白鍵＋左鍵拖曳畫面 · 按 Delete 刪除選取的線條 · Ctrl/Cmd+Z 復原 · Ctrl/Cmd+Shift+Z 取消復原"
  ],
  "点": [
    "Point",
    "點"
  ],
  "点击 + 新增分组": [
    "Click + to add a group",
    "點選「＋」新增群組"
  ],
  "点击填入输入框": [
    "Click to insert into the prompt",
    "點一下即可填入輸入框"
  ],
  "点击添加": [
    "Click to add",
    "點選新增"
  ],
  "点击移除": [
    "Click to remove",
    "點選移除"
  ],
  "点头": [
    "Nod",
    "點頭"
  ],
  "版本": [
    "Version",
    "版本"
  ],
  "版本更新": [
    "Version updates",
    "版本更新"
  ],
  "版本记录": [
    "Version history",
    "版本紀錄"
  ],
  "状态": [
    "Status",
    "狀態"
  ],
  "独立作品": [
    "Standalone project",
    "獨立作品"
  ],
  "环状体": [
    "Torus",
    "環狀體"
  ],
  "环绕目标": [
    "Orbit target",
    "環繞目標"
  ],
  "球体": [
    "Sphere",
    "球體"
  ],
  "球形半径": [
    "Sphere radius",
    "球形半徑"
  ],
  "生图生视频API 最新海内外模型 最低至 3 折": [
    "Image and video generation API with the latest models worldwide, up to 70% off",
    "圖片與影片生成 API，支援國內外最新模型，最低 3 折"
  ],
  "生成": [
    "Generate",
    "生成"
  ],
  "生成 {0} 个图片子节点，并按原图网格排列到画布右侧": [
    "Create {0} child image nodes to the right of the canvas, matching the original grid.",
    "建立 {0} 個圖片子節點，依原圖的格線排列在畫布右側"
  ],
  "生成中": [
    "Generating",
    "生成中"
  ],
  "生成中…": [
    "Generating…",
    "生成中…"
  ],
  "生成参数": [
    "Generation settings",
    "生成參數"
  ],
  "生成参数与默认值": [
    "Generation settings and defaults",
    "生成參數與預設值"
  ],
  "生成图片": [
    "Generate image",
    "生成圖片"
  ],
  "生成图片缩略图": [
    "Create image thumbnails",
    "生成圖片縮圖"
  ],
  "生成失败": [
    "Generation failed",
    "生成失敗"
  ],
  "生成子节点": [
    "Generate child nodes",
    "生成子節點"
  ],
  "生成布局": [
    "Generate layout",
    "產生鏡頭配置"
  ],
  "生成张数": [
    "Image count",
    "生成張數"
  ],
  "生成放大图": [
    "Generate upscaled image",
    "生成放大圖"
  ],
  "生成次数": [
    "Generation count",
    "生成次數"
  ],
  "生成没有完成，请检查文本模型设置后重试。": [
    "Generation failed. Check your text model settings and try again.",
    "無法生成內容，請檢查文字模型設定後再試一次。"
  ],
  "生成结果": [
    "Results",
    "生成結果"
  ],
  "生成结果 {0}": [
    "Result {0}",
    "生成結果 {0}"
  ],
  "生成节点内容": [
    "Generate node content",
    "生成節點內容"
  ],
  "生成要求": [
    "Instructions",
    "生成需求"
  ],
  "生成视频": [
    "Generate video",
    "生成影片"
  ],
  "生成角度": [
    "Camera angle",
    "生成角度"
  ],
  "生成记录": [
    "Generation history",
    "生成紀錄"
  ],
  "生成音频": [
    "Generate audio",
    "生成音訊"
  ],
  "用户名": [
    "Username",
    "使用者名稱"
  ],
  "由 Agent 发起": [
    "Started by the agent",
    "由 Agent 發起"
  ],
  "画布": [
    "Canvas",
    "畫布"
  ],
  "画布上的内容会保留。": [
    "Your canvas content will be kept.",
    "畫布上的內容會保留。"
  ],
  "画布与交互": [
    "Canvas interactions",
    "畫布與互動"
  ],
  "画布与视图": [
    "Canvas and view",
    "畫布與檢視"
  ],
  "画布元素": [
    "Canvas elements",
    "畫布元素"
  ],
  "画布创建与管理列表": [
    "Create and manage canvases",
    "建立及管理畫布"
  ],
  "画布历史": [
    "Canvas history",
    "畫布紀錄"
  ],
  "画布名称": [
    "Canvas name",
    "畫布名稱"
  ],
  "画布名称与保存状态": [
    "Canvas name and save status",
    "畫布名稱與儲存狀態"
  ],
  "画布图片": [
    "Canvas image",
    "畫布圖片"
  ],
  "画布外观": [
    "Canvas appearance",
    "畫布外觀"
  ],
  "画布尚未删除完成，请重试。": [
    "Couldn’t delete the canvas. Try again.",
    "無法刪除畫布，請再試一次。"
  ],
  "画布操作": [
    "Canvas controls",
    "畫布操作"
  ],
  "画布文本": [
    "Canvas text",
    "畫布文字"
  ],
  "画布暂无节点": [
    "No nodes on this canvas yet",
    "畫布上還沒有節點"
  ],
  "画布细节": [
    "Canvas details",
    "畫布細節"
  ],
  "画布缩放": [
    "Canvas zoom",
    "畫布縮放"
  ],
  "画布聊天": [
    "Canvas chat",
    "畫布聊天"
  ],
  "画布菜单": [
    "Canvas menu",
    "畫布選單"
  ],
  "画布视频": [
    "Canvas video",
    "畫布影片"
  ],
  "画布面板": [
    "Canvas panel",
    "畫布面板"
  ],
  "画布音频": [
    "Canvas audio",
    "畫布音訊"
  ],
  "画布默认生图张数": [
    "Default image count for canvas nodes",
    "畫布預設的圖片生成張數"
  ],
  "画幅比例选项": [
    "Aspect ratio options",
    "畫面比例選項"
  ],
  "画笔": [
    "Brush",
    "畫筆"
  ],
  "的起点拖画，松开保存": [
    "’s starting point to draw a path. Release to save.",
    "的起點拖曳以繪製軌跡，放開滑鼠即可儲存"
  ],
  "目标像素": [
    "Target pixels",
    "目標像素數"
  ],
  "目标对象": [
    "Target object",
    "目標物件"
  ],
  "相机截图": [
    "Camera snapshot",
    "相機截圖"
  ],
  "相机截图列表": [
    "Camera snapshots",
    "相機截圖清單"
  ],
  "相机截图查看器": [
    "Camera snapshot viewer",
    "相機截圖檢視器"
  ],
  "相机截图查看器工具栏": [
    "Snapshot viewer toolbar",
    "相機截圖檢視器工具列"
  ],
  "看手机": [
    "Look at phone",
    "看手機"
  ],
  "短片、动态广告、动画": [
    "Short films, video ads, animation",
    "短片、動態廣告、動畫"
  ],
  "确 定": [
    "Confirm",
    "確定"
  ],
  "确定删除「{0}」吗？删除后会从我的资产中移除。": [
    "Delete “{0}” from My assets?",
    "確定要刪除「{0}」嗎？刪除後，這個項目就會從「我的資產」移除。"
  ],
  "确定删除「{0}」吗？文件夹里还有文件或子文件夹时不能删除。": [
    "Delete “{0}”? The folder must be empty before you can delete it.",
    "確定要刪除「{0}」嗎？資料夾裡若還有檔案或子資料夾，就無法刪除。"
  ],
  "确定删除选中的": [
    "Delete the",
    "確定要刪除選取的"
  ],
  "确定删除选中的 {0} 条生成记录吗？": [
    "Delete the selected generation records ({0})?",
    "確定要刪除選取的 {0} 筆生成紀錄嗎？"
  ],
  "确认删除": [
    "Delete",
    "確認刪除"
  ],
  "确认清空": [
    "Clear",
    "確認清空"
  ],
  "确认生成": [
    "Confirm and generate",
    "確認生成"
  ],
  "确认裁剪": [
    "Apply crop",
    "確認裁切"
  ],
  "秒": [
    "sec",
    "秒"
  ],
  "秒数": [
    "Seconds",
    "秒數"
  ],
  "移 动": [
    "Move",
    "移動"
  ],
  "移 除": [
    "Remove",
    "移除"
  ],
  "移动": [
    "Move",
    "移動"
  ],
  "移动到…": [
    "Move to…",
    "移動到…"
  ],
  "移动到文件夹": [
    "Move to folder",
    "移動到資料夾"
  ],
  "移动文件夹": [
    "Move folder",
    "移動資料夾"
  ],
  "移动用时（秒）": [
    "Movement duration (seconds)",
    "移動時間（秒）"
  ],
  "移动视图": [
    "Pan view",
    "平移畫面"
  ],
  "移除": [
    "Remove",
    "移除"
  ],
  "移除参考图": [
    "Remove reference image",
    "移除參考圖"
  ],
  "移除参考图：{0}": [
    "Remove reference image: {0}",
    "移除參考圖：{0}"
  ],
  "移除模型 {0}": [
    "Remove model {0}",
    "移除模型 {0}"
  ],
  "移除节点": [
    "Remove node",
    "移除節點"
  ],
  "移除该资产？": [
    "Remove this asset?",
    "要移除這項資產嗎？"
  ],
  "移除资产": [
    "Remove asset",
    "移除資產"
  ],
  "稍后处理": [
    "Later",
    "稍後處理"
  ],
  "稳定高效的 API 中转服务": [
    "Reliable, high-performance API gateway",
    "穩定高效的 API 轉接服務"
  ],
  "空图片节点": [
    "Empty image node",
    "空白圖片節點"
  ],
  "空白": [
    "Blank",
    "空白"
  ],
  "空视频节点": [
    "Empty video node",
    "空白影片節點"
  ],
  "空音频节点": [
    "Empty audio node",
    "空白音訊節點"
  ],
  "立刻生成": [
    "Generate now",
    "立即生成"
  ],
  "立即压缩": [
    "Compress now",
    "立即壓縮"
  ],
  "立即同步": [
    "Sync now",
    "立即同步"
  ],
  "立即拉取": [
    "Refresh now",
    "立即更新"
  ],
  "立即更新": [
    "Update now",
    "立即更新"
  ],
  "立方体": [
    "Cube",
    "立方體"
  ],
  "站立": [
    "Standing",
    "站立"
  ],
  "笔刷大小": [
    "Brush size",
    "筆刷大小"
  ],
  "等待你在生成卡片中确认后继续…": [
    "Confirm the settings on the card to continue…",
    "請在生成卡片上確認，才能繼續…"
  ],
  "等待查询结果": [
    "Waiting for results…",
    "等待查詢結果"
  ],
  "类型": [
    "Type",
    "類型"
  ],
  "粘贴 SVG 源码,如 <svg …>…</svg>": [
    "Paste SVG code, such as <svg …>…</svg>",
    "貼上 SVG 原始碼，例如 <svg …>…</svg>"
  ],
  "精确调整缩放": [
    "Adjust zoom precisely",
    "精確調整縮放"
  ],
  "系统提示词": [
    "System prompt",
    "系統提示詞"
  ],
  "素材": [
    "Featured prompts",
    "素材"
  ],
  "素材暂时无法加载。": [
    "Couldn’t load prompts right now.",
    "素材暫時無法載入。"
  ],
  "纯净白底与熟悉的蓝色": [
    "Crisp white and classic blue",
    "純淨白底與熟悉的藍色"
  ],
  "纵向线": [
    "Vertical line",
    "垂直線"
  ],
  "线": [
    "Line",
    "線"
  ],
  "组": [
    "Group",
    "群組"
  ],
  "组只能作为连线的起点": [
    "A group can be the start of a connection only.",
    "群組只能當作連線的起點"
  ],
  "经典暗夜与鲜明紫调": [
    "Midnight black and vivid purple",
    "經典暗夜與鮮明紫調"
  ],
  "结果": [
    "Results",
    "結果"
  ],
  "结果较长，请查看 Agent 的整理内容。": [
    "This result is long. See the agent’s summary for the highlights.",
    "結果較長，請查看 Agent 整理的摘要。"
  ],
  "绘制视角": [
    "Drawing view",
    "繪製視角"
  ],
  "绘制轨迹": [
    "Draw path",
    "繪製軌跡"
  ],
  "统一缩放": [
    "Uniform scale",
    "等比例縮放"
  ],
  "统计分页": [
    "Stats pages",
    "統計分頁"
  ],
  "统计时间": [
    "Date range",
    "統計時間"
  ],
  "统计设置": [
    "Stats settings",
    "統計設定"
  ],
  "继续向下滚动加载更多": [
    "Scroll down to load more",
    "繼續往下捲動，載入更多內容"
  ],
  "继续最近的画布，或新建一个。": [
    "Open your most recent canvas or create a new one.",
    "繼續編輯最近使用的畫布，或建立新畫布。"
  ],
  "继续生成": [
    "Continue generating",
    "繼續生成"
  ],
  "缓存率": [
    "Cache hit rate",
    "快取命中率"
  ],
  "编辑": [
    "Edit",
    "編輯"
  ],
  "编辑 {0} 源码": [
    "Edit {0} source code",
    "編輯 {0} 原始碼"
  ],
  "编辑一段可连接到下游的文字": [
    "Write text to pass to connected nodes",
    "編輯要傳給下一個節點的文字"
  ],
  "编辑提示词": [
    "Edit prompt",
    "編輯提示詞"
  ],
  "编辑提示词来源": [
    "Edit prompt source",
    "編輯提示詞來源"
  ],
  "编辑文本内容": [
    "Edit text",
    "編輯文字內容"
  ],
  "编辑来源": [
    "Edit source",
    "編輯來源"
  ],
  "编辑此分组": [
    "Edit this group",
    "編輯這個群組"
  ],
  "编辑调用脚本": [
    "Edit call script",
    "編輯呼叫腳本"
  ],
  "编辑资产": [
    "Edit asset",
    "編輯資產"
  ],
  "缩小": [
    "Zoom out",
    "縮小"
  ],
  "缩小图片": [
    "Downscale image",
    "縮小圖片"
  ],
  "缩放": [
    "Zoom",
    "縮放"
  ],
  "缩放画布": [
    "Zoom canvas",
    "縮放畫布"
  ],
  "缺少插件": [
    "Missing plugin",
    "缺少外掛"
  ],
  "网格吸附": [
    "Snap to grid",
    "貼齊格線"
  ],
  "网格样式": [
    "Grid style",
    "格線樣式"
  ],
  "群众": [
    "Crowd",
    "群眾"
  ],
  "群众 (3x3)": [
    "Crowd (3 × 3)",
    "群眾（3 × 3）"
  ],
  "群众列数": [
    "Crowd columns",
    "群眾欄數"
  ],
  "群众行数": [
    "Crowd rows",
    "群眾列數"
  ],
  "群众间距": [
    "Crowd spacing",
    "群眾間距"
  ],
  "耗时": [
    "Duration",
    "耗時"
  ],
  "聊天": [
    "Chat",
    "聊天"
  ],
  "聊天内容": [
    "Chat content",
    "聊天內容"
  ],
  "聊天记录暂时无法读取或保存，请检查存储后重试。": [
    "Couldn’t read or save chat history. Check your storage and try again.",
    "暫時無法讀取或儲存聊天紀錄，請檢查儲存空間後再試一次。"
  ],
  "聚焦节点": [
    "Focus on node",
    "將焦點移至節點"
  ],
  "背景图无法使用，请换一张 JPG、PNG 或 WEBP 图片。": [
    "Can’t use this background. Try a different JPG, PNG, or WebP image.",
    "無法使用這張背景圖，請改用 JPG、PNG 或 WEBP 圖片。"
  ],
  "脚本、广告词、品牌文案": [
    "Scripts, ad copy, brand messaging",
    "腳本、廣告詞、品牌文案"
  ],
  "脚本列表未保存，请重试": [
    "Couldn’t save the script list. Try again.",
    "無法儲存腳本清單，請再試一次"
  ],
  "脚本包导出失败，请检查 Logo 是否可读取后重试": [
    "Couldn’t export the script package. Make sure the logo file is readable and try again.",
    "無法匯出腳本套件，請確認能讀取標誌圖片後再試一次"
  ],
  "脚本包无法读取，请使用完整的脚本 ZIP 包": [
    "Couldn’t read the script package. Choose the complete ZIP file.",
    "無法讀取腳本套件，請選擇完整的腳本 ZIP 壓縮檔"
  ],
  "脚本名称": [
    "Script name",
    "腳本名稱"
  ],
  "脚本已保存，可在列表中选择使用": [
    "Script saved. You can now select it from the list.",
    "已儲存腳本，可從清單中選用"
  ],
  "脚本未保存，请重试": [
    "Couldn’t save the script. Try again.",
    "無法儲存腳本，請再試一次"
  ],
  "脚本未导入，请重试": [
    "Couldn’t import the script. Try again.",
    "無法匯入腳本，請再試一次"
  ],
  "自动": [
    "Auto",
    "自動"
  ],
  "自动压缩": [
    "Auto-compression",
    "自動壓縮"
  ],
  "自定义工具栏": [
    "Customize toolbar",
    "自訂工具列"
  ],
  "自定义配色": [
    "Custom colors",
    "自訂配色"
  ],
  "自由": [
    "Free",
    "自由"
  ],
  "自由比例": [
    "Freeform",
    "自由比例"
  ],
  "自选日期": [
    "Custom date range",
    "自選日期"
  ],
  "至": [
    "to",
    "至"
  ],
  "至少保留一个可选项": [
    "Keep at least one option enabled",
    "至少要保留一個選項"
  ],
  "至少保留一个渠道": [
    "Keep at least one channel.",
    "至少要保留一項模型服務"
  ],
  "节点": [
    "Nodes",
    "節點"
  ],
  "节点信息": [
    "Node info",
    "節點資訊"
  ],
  "节点文字与选中效果": [
    "Node text and selection styles",
    "節點文字與選取效果"
  ],
  "节点类型": [
    "Node type",
    "節點類型"
  ],
  "节点类型“{0}”的插件未安装或未启用": [
    "The plugin for “{0}” nodes is missing or disabled.",
    "提供「{0}」節點的外掛尚未安裝或啟用"
  ],
  "节点预览": [
    "Node preview",
    "節點預覽"
  ],
  "获取任务状态": [
    "Check task status",
    "查詢任務狀態"
  ],
  "获取提示词失败": [
    "Couldn’t fetch prompts",
    "取得提示詞失敗"
  ],
  "获取最新版本信息失败": [
    "Couldn’t check for the latest version",
    "取得最新版本資訊失敗"
  ],
  "行数": [
    "Rows",
    "列數"
  ],
  "行走": [
    "Walking",
    "行走"
  ],
  "裁剪": [
    "Crop",
    "裁切"
  ],
  "裁剪图片": [
    "Crop image",
    "裁分割圖片片"
  ],
  "裁剪尺寸 {0}": [
    "Crop size: {0}",
    "裁切尺寸 {0}"
  ],
  "裁剪并生成新节点": [
    "Crop and create node",
    "裁切並建立新節點"
  ],
  "裁剪比例": [
    "Crop aspect ratio",
    "裁切比例"
  ],
  "视口画幅框": [
    "Viewport frame",
    "檢視區的畫面邊框"
  ],
  "视口画幅遮罩": [
    "Viewport mask",
    "檢視區的畫面遮罩"
  ],
  "视角切换": [
    "Switch views",
    "視角切換"
  ],
  "视野角度 (FOV)": [
    "Field of view (FOV)",
    "視野角度 (FOV)"
  ],
  "视频": [
    "Video",
    "影片"
  ],
  "视频创作": [
    "Video creation",
    "影片創作"
  ],
  "视频尚未保存到我的资产，请重试。": [
    "Couldn’t save the video to My assets. Try again.",
    "無法將影片儲存到「我的資產」，請再試一次。"
  ],
  "视频尚未添加，可重试或放弃这段录制后关闭。": [
    "The video hasn’t been added. Try again or discard the recording before closing.",
    "影片尚未加入畫布。你可以再試一次，或捨棄這段錄影後關閉視窗。"
  ],
  "视频已生成": [
    "Video generated",
    "影片已生成"
  ],
  "视频暂时无法下载，请重试。": [
    "Couldn’t download the video. Try again.",
    "影片暫時無法下載，請再試一次。"
  ],
  "视频暂时无法播放，请重试。": [
    "Couldn’t play the video. Try again.",
    "影片暫時無法播放，請再試一次。"
  ],
  "视频比例": [
    "Video aspect ratio",
    "影片比例"
  ],
  "视频清晰度": [
    "Video resolution",
    "影片解析度"
  ],
  "视频生成": [
    "Video generation",
    "影片生成"
  ],
  "视频生成记录未能保存，请重新打开页面查看。": [
    "Couldn’t save the video generation record. Reopen the page to check the result.",
    "無法儲存影片生成紀錄，請重新開啟頁面查看。"
  ],
  "视频秒数": [
    "Video duration (seconds)",
    "影片長度（秒）"
  ],
  "视频设置": [
    "Video settings",
    "影片設定"
  ],
  "角色": [
    "Character",
    "角色"
  ],
  "角色标签": [
    "Character labels",
    "角色標籤"
  ],
  "解散分组": [
    "Ungroup",
    "取消群組"
  ],
  "解散组": [
    "Ungroup",
    "取消群組"
  ],
  "解散选中的组": [
    "Ungroup selection",
    "取消所選群組"
  ],
  "让 AI 帮我写插件": [
    "Ask AI to write a plugin",
    "讓 AI 幫我寫外掛"
  ],
  "让 Codex、Claude Code 等 Agent 连接并操作这张画布": [
    "Let agents like Codex and Claude Code connect to this canvas and work on it.",
    "讓 Codex、Claude Code 等 Agent 連上這張畫布並進行操作"
  ],
  "记录新调用": [
    "Log new calls",
    "記錄新的呼叫"
  ],
  "记录请求与返回内容": [
    "Log requests and responses",
    "記錄請求與回應內容"
  ],
  "设为主图": [
    "Set as primary image",
    "設為主圖"
  ],
  "设为主文本": [
    "Set as primary text",
    "設為主文字"
  ],
  "设置": [
    "Settings",
    "設定"
  ],
  "设置已保存": [
    "Settings saved",
    "設定已儲存"
  ],
  "设置未能保存，请重试。": [
    "Couldn’t save settings. Try again.",
    "無法儲存設定，請再試一次。"
  ],
  "设置页签": [
    "Settings tab",
    "設定分頁"
  ],
  "该来源暂无提示词": [
    "No prompts from this source yet",
    "這個來源目前沒有提示詞"
  ],
  "该模型未识别到标准 humanoid 骨骼，暂不支持姿势编辑。": [
    "The app couldn’t detect a standard humanoid skeleton. You can’t edit poses for this model.",
    "找不到標準人形骨架（humanoid），目前無法編輯這個模型的姿勢。"
  ],
  "详情": [
    "Details",
    "詳細資訊"
  ],
  "语速": [
    "Speech rate",
    "語速"
  ],
  "说明与调用路径": [
    "Description and API path",
    "說明與呼叫路徑"
  ],
  "请先到配置里添加渠道和模型": [
    "Add a channel and model in Settings first.",
    "請先到設定中新增模型服務和模型"
  ],
  "请先在渠道里为{0}指定模型": [
    "Assign a model for {0} in Channels first.",
    "請先在模型服務中為{0}指定模型"
  ],
  "暂无匹配的{0}模型": [
    "No matching {0} models",
    "找不到符合條件的{0}模型"
  ],
  "请先填写渠道服务地址和此分组的 API Key": [
    "Enter the channel URL and this group’s API key first.",
    "請先輸入模型服務網址和這個群組的 API 金鑰"
  ],
  "请先涂抹局部区域": [
    "Brush over the area you want to edit first.",
    "請先塗抹要修改的範圍"
  ],
  "选择模型": [
    "Choose a model",
    "選擇模型"
  ],
  "请先选择模型": [
    "Choose a model first",
    "請先選擇模型"
  ],
  "请先选择渠道": [
    "Choose a channel first",
    "請先選擇模型服務"
  ],
  "请先选择资产": [
    "Select assets first",
    "請先選擇資產"
  ],
  "请在设置中启用对应插件。": [
    "Enable the required plugin in Settings first.",
    "請先到「設定」啟用對應的外掛。"
  ],
  "请填写完整的布局参数。": [
    "Fill in all camera layout settings.",
    "請填妥所有鏡頭配置參數。"
  ],
  "请求参数": [
    "Request parameters",
    "請求參數"
  ],
  "请输入修改要求": [
    "Describe the changes you want",
    "請說明想修改的內容"
  ],
  "请输入文件夹名称": [
    "Enter a folder name",
    "請輸入資料夾名稱"
  ],
  "请输入有效的 JSON URL": [
    "Enter a valid URL for the JSON file",
    "請輸入有效的 JSON 檔案網址"
  ],
  "请输入有效的主页地址": [
    "Enter a valid homepage URL",
    "請輸入有效的首頁網址"
  ],
  "请输入来源名称": [
    "Enter a source name",
    "請輸入來源名稱"
  ],
  "请输入标题": [
    "Enter a title",
    "請輸入標題"
  ],
  "请选择": [
    "Select an option",
    "請選擇"
  ],
  "请重新导入 JPG / PNG / WEBP 图片": [
    "Import a JPG, PNG, or WebP image again.",
    "請重新匯入 JPG / PNG / WEBP 圖片"
  ],
  "读取中": [
    "Loading",
    "讀取中"
  ],
  "读取镜头目标": [
    "Read camera targets",
    "讀取鏡頭目標"
  ],
  "调整右侧面板宽度": [
    "Resize right panel",
    "調整右側面板寬度"
  ],
  "调整左侧面板宽度": [
    "Resize left panel",
    "調整左側面板寬度"
  ],
  "调整裁剪框": [
    "Adjust crop box",
    "調整裁切框"
  ],
  "调用": [
    "Call",
    "呼叫"
  ],
  "调用方式会在本机运行，可以读取所选渠道的密钥并访问网络。请确认脚本来自你信任的作者。": [
    "This script runs on your device. It can read the selected channel’s API key and access the internet. Only run scripts from authors you trust.",
    "呼叫腳本會在本機執行，能讀取所選模型服務的金鑰，也能存取網路。請確認腳本來自你信任的作者。"
  ],
  "调用方式分类": [
    "Call method category",
    "呼叫方式分類"
  ],
  "调用模型": [
    "Call model",
    "呼叫模型"
  ],
  "调用次数": [
    "Call count",
    "呼叫次數"
  ],
  "调用渠道": [
    "Channel",
    "使用的模型服務"
  ],
  "调用状态": [
    "Call status",
    "呼叫狀態"
  ],
  "调用类型": [
    "Call type",
    "呼叫類型"
  ],
  "调用统计": [
    "Call stats",
    "呼叫統計"
  ],
  "调用记录": [
    "Call logs",
    "呼叫紀錄"
  ],
  "调用记录未能保存，关闭页面可能丢失。": [
    "Couldn’t save the call log. Closing this page may erase it.",
    "無法儲存呼叫紀錄，關閉頁面後可能會遺失。"
  ],
  "调用详情": [
    "Call details",
    "呼叫詳細資訊"
  ],
  "质量": [
    "Quality",
    "品質"
  ],
  "资产": [
    "Assets",
    "資產"
  ],
  "资产 {0}，占 {1}；其他 {2}，占 {3}": [
    "Assets: {0} ({1}) · Other: {2} ({3})",
    "資產 {0}，使用 {1}；其他 {2}，使用 {3}"
  ],
  "资产占用": [
    "Space used by assets",
    "資產使用的空間"
  ],
  "资产已删除": [
    "Assets deleted",
    "資產已刪除"
  ],
  "资产已发生变化，请关闭后重试": [
    "The assets have changed. Close this window and try again.",
    "資產已變更，請關閉視窗後再試一次"
  ],
  "资产已发生变化，请重新确认。": [
    "The assets have changed. Review them and confirm again.",
    "資產已變更，請重新確認。"
  ],
  "资产已更新": [
    "Assets updated",
    "資產已更新"
  ],
  "资产已移除": [
    "Asset removed",
    "資產已移除"
  ],
  "资产未能保存，请重新选择同一份压缩包重试。": [
    "Couldn’t save the assets. Select the same archive and try again.",
    "無法儲存資產，請重新選取同一個壓縮檔再試一次。"
  ],
  "资产未能保存，请重试。": [
    "Couldn’t save the assets. Try again.",
    "無法儲存資產，請再試一次。"
  ],
  "资产未能完整导出，请检查原文件后重试。": [
    "Some assets couldn’t be exported. Check the original files and try again.",
    "部分資產無法匯出，請檢查原始檔案後再試一次。"
  ],
  "资产类型": [
    "Asset type",
    "資產類型"
  ],
  "跑步": [
    "Running",
    "跑步"
  ],
  "踢球": [
    "Kick a ball",
    "踢球"
  ],
  "蹲下": [
    "Squat",
    "蹲下"
  ],
  "身体": [
    "Body",
    "身體"
  ],
  "躯干": [
    "Torso",
    "軀幹"
  ],
  "轨迹": [
    "Motion path",
    "軌跡"
  ],
  "转头": [
    "Turn head",
    "轉頭"
  ],
  "转身": [
    "Turn body",
    "轉身"
  ],
  "输入": [
    "Input",
    "輸入"
  ],
  "输入 {0} / 输出 {1}": [
    "Input: {0} / Output: {1}",
    "輸入 {0} / 輸出 {1}"
  ],
  "输入 {0} · 输出 {1}": [
    "Input: {0} · Output: {1}",
    "輸入 {0} · 輸出 {1}"
  ],
  "输入完成后自动向上补成 16 的倍数": [
    "Round each dimension up to the nearest multiple of 16 when you finish typing.",
    "輸入後自動將尺寸往上調整為 16 的倍數"
  ],
  "输入插件包地址，例如 https://example.com/canvas-plugin-xxx-1.0.0.tgz": [
    "Enter the plugin package URL, such as https://example.com/canvas-plugin-xxx-1.0.0.tgz",
    "輸入外掛套件網址，例如 https://example.com/canvas-plugin-xxx-1.0.0.tgz"
  ],
  "输入模型名称": [
    "Enter model name",
    "輸入模型名稱"
  ],
  "输出": [
    "Output",
    "輸出"
  ],
  "输出尺寸": [
    "Output size",
    "輸出尺寸"
  ],
  "输出速度": [
    "Output speed",
    "輸出速度"
  ],
  "达到上限的 80% 时自动压缩较早对话，保留最近两轮原文；压缩请求的 Token 也会记录在会话里。": [
    "When the conversation reaches 80% of the context limit, the app compresses earlier messages. It keeps the last two turns in full. Tokens used for compression count toward the conversation’s total.",
    "上下文用量達到上限的 80% 時，系統會自動壓縮較早的對話，保留最近兩輪的完整內容。壓縮所用的 Token 也會計入這段對話的用量。"
  ],
  "近 30 天": [
    "Last 30 days",
    "近 30 天"
  ],
  "近 7 天": [
    "Last 7 days",
    "近 7 天"
  ],
  "返回": [
    "Back",
    "返回"
  ],
  "返回插件列表": [
    "Back to plugins",
    "返回外掛清單"
  ],
  "返回画布": [
    "Back to canvas",
    "返回畫布"
  ],
  "返回画布列表": [
    "Back to canvases",
    "返回畫布清單"
  ],
  "返回首页": [
    "Back home",
    "返回首頁"
  ],
  "还有": [
    "Plus",
    "還有"
  ],
  "还没有创作对话": [
    "No conversations yet",
    "還沒有創作對話"
  ],
  "还没有安装插件": [
    "No plugins installed yet",
    "還沒有安裝外掛"
  ],
  "还没有画布": [
    "No canvases yet",
    "還沒有畫布"
  ],
  "还没有聊天记录": [
    "No chat history yet",
    "還沒有聊天紀錄"
  ],
  "这个地址没有对应的页面，可能已经移动或被合并到其他入口。": [
    "We couldn’t find this page. It may have moved or been merged with another page.",
    "找不到這個頁面。頁面可能已移到其他位置，或併入其他頁面。"
  ],
  "这份画布当前": [
    " this canvas’s ",
    "這張畫布上尚"
  ],
  "这会删除当前画布上的所有节点和连线。": [
    "This deletes all nodes and connections on this canvas.",
    "這會刪除這張畫布上的所有節點和連線。"
  ],
  "这张图片暂时无法读取，请稍后重试。": [
    "Couldn’t load this image. Try again later.",
    "這張圖片暫時無法讀取，請稍後再試。"
  ],
  "这次搜索没有返回结果。": [
    "No results found.",
    "找不到符合條件的結果。"
  ],
  "进入": [
    "Open",
    "進入"
  ],
  "进行中 ·": [
    "In progress ·",
    "進行中 ·"
  ],
  "远程目录": [
    "Remote directory",
    "遠端目錄"
  ],
  "连 接": [
    "Connect",
    "連線"
  ],
  "连接": [
    "Connect",
    "連線"
  ],
  "追加选择节点": [
    "Add nodes to the selection",
    "加選節點"
  ],
  "适用类型": [
    "Supported types",
    "適用類型"
  ],
  "选中自动居中": [
    "Center on selection automatically",
    "選取後自動置中"
  ],
  "选中节点,点上方工具条的「编辑」,可选择 HTML、Markdown 或 SVG": [
    "Select this node, then click Edit in the toolbar above to choose HTML, Markdown, or SVG.",
    "選取節點後，點選上方工具列的「編輯」，即可選擇 HTML、Markdown 或 SVG"
  ],
  "选择": [
    "Select",
    "選擇"
  ],
  "选择 Key 分组": [
    "Select API key group",
    "選擇 金鑰群組"
  ],
  "选择{0}": [
    "Select {0}",
    "選取「{0}」"
  ],
  "选择与编辑": [
    "Selection and editing",
    "選取與編輯"
  ],
  "选择你想在图片节点编辑栏中使用的快捷工具。": [
    "Choose the tools to show in the image node toolbar.",
    "選擇要放在圖片節點編輯列上的快速工具。"
  ],
  "选择具体层级后会请求模型的思考摘要；「自动」不强制发送 reasoning，兼容不支持该参数的网关。": [
    "Select a level to request a reasoning summary from the model. Auto makes the reasoning parameter optional for gateways that do not support it.",
    "指定推理程度後，系統會請模型提供推理摘要。選擇「自動」時，系統不會強制送出 reasoning 參數，以便搭配不支援此參數的閘道使用。"
  ],
  "选择内容": [
    "Select content",
    "選擇內容"
  ],
  "选择几何模型": [
    "Select geometric model",
    "選擇幾何模型"
  ],
  "选择分组": [
    "Select group",
    "選擇群組"
  ],
  "选择布局方式": [
    "Select layout",
    "選擇配置方式"
  ],
  "选择或新增 Key 分组，填写密钥并管理模型。": [
    "Select or add an API key group, enter its key, and manage its models.",
    "選擇或新增金鑰群組，輸入金鑰並管理模型。"
  ],
  "选择模型 {0}": [
    "Select model {0}",
    "選擇模型 {0}"
  ],
  "选择渠道": [
    "Select channel",
    "選擇模型服務"
  ],
  "选择渠道和分组，管理模型及调用方式。": [
    "Choose a channel and group to manage models and call methods.",
    "選擇模型服務和群組，管理模型及呼叫方式。"
  ],
  "选择画幅比例": [
    "Select aspect ratio",
    "選擇畫面比例"
  ],
  "选择目标对象": [
    "Select target object",
    "選擇目標物件"
  ],
  "选择节点": [
    "Select nodes",
    "選擇節點"
  ],
  "选择角色体型": [
    "Choose a body type",
    "選擇角色體型"
  ],
  "选择记录：{0}": [
    "Select record: {0}",
    "選擇紀錄：{0}"
  ],
  "选择调用方式": [
    "Select call method",
    "選擇呼叫方式"
  ],
  "选择资产": [
    "Select assets",
    "選擇資產"
  ],
  "选择预设主题，调整工作台与画布配色、导航和布局": [
    "Choose a default theme and customize workspace and canvas colors, navigation, and layout.",
    "選擇預設主題，調整工作區和畫布的配色、導覽與版面配置"
  ],
  "透明度": [
    "Opacity",
    "透明度"
  ],
  "透明背景": [
    "Transparent background",
    "透明背景"
  ],
  "通过 WebDAV 同步画布、资产及生成记录。": [
    "Use WebDAV to sync canvases, assets, and generation history.",
    "透過 WebDAV 同步畫布、資產及生成紀錄。"
  ],
  "遮罩标注": [
    "Mask annotation",
    "遮罩標註"
  ],
  "部分图片生成失败": [
    "Some images couldn’t be generated.",
    "部分圖片生成失敗"
  ],
  "部分对话未能删除，请重试。": [
    "Couldn’t delete some conversations. Try again.",
    "部分對話無法刪除，請再試一次。"
  ],
  "部分文本生成失败": [
    "Some text couldn’t be generated.",
    "部分文字生成失敗"
  ],
  "部分服务无法从网页直接访问时，可开启本地代理来连接模型、同步文件和读取远程素材。": [
    "If your browser can’t reach a service directly, enable the local proxy to connect to models, sync files, and load remote media.",
    "如果瀏覽器無法直接連上某些服務，可以啟用本機代理伺服器來連線至模型服務、同步檔案及讀取遠端素材。"
  ],
  "部分画布尚未删除完成，请重试。": [
    "Couldn’t delete some canvases. Try again.",
    "部分畫布無法刪除，請再試一次。"
  ],
  "都市夜色与清透蓝光": [
    "City nights and cool blue light",
    "都市夜色與清透藍光"
  ],
  "配置": [
    "Configuration",
    "設定"
  ],
  "配置与用户偏好已导入": [
    "Settings and preferences imported",
    "已匯入設定與使用者偏好"
  ],
  "配置导出失败，请重试": [
    "Couldn’t export settings. Try again.",
    "無法匯出設定，請再試一次"
  ],
  "配置已保存，请继续刚才的请求": [
    "Settings saved. You can continue with your request.",
    "已儲存設定，請繼續剛才的操作"
  ],
  "配置快捷工具": [
    "Customize quick tools",
    "設定快速工具"
  ],
  "配置文件读取失败": [
    "Couldn’t read the settings file",
    "無法讀取設定檔"
  ],
  "配色未能保存，请重试。": [
    "Couldn’t save the color scheme. Try again.",
    "無法儲存配色，請再試一次。"
  ],
  "配色预览": [
    "Color preview",
    "配色預覽"
  ],
  "配音、音乐、音效": [
    "Voiceovers, music, sound effects",
    "配音、音樂、音效"
  ],
  "重做": [
    "Redo",
    "取消復原"
  ],
  "重做切图调整": [
    "Redo split changes",
    "取消復原圖片分割設定"
  ],
  "重做局部涂抹": [
    "Redo brush stroke",
    "取消復原局部塗抹"
  ],
  "重命名": [
    "Rename",
    "重新命名"
  ],
  "重命名对话": [
    "Rename conversation",
    "重新命名對話"
  ],
  "重命名文件夹": [
    "Rename folder",
    "重新命名資料夾"
  ],
  "重新加载": [
    "Reload",
    "重新載入"
  ],
  "重新加载会放弃": [
    "Reloading will discard",
    "重新載入後，將捨棄"
  ],
  "重新加载本地插件": [
    "Reload local plugins",
    "重新載入本機外掛"
  ],
  "重新生成": [
    "Regenerate",
    "重新生成"
  ],
  "重画轨迹": [
    "Redraw path",
    "重畫軌跡"
  ],
  "重置": [
    "Reset",
    "重設"
  ],
  "重置为初始模板": [
    "Restore original template",
    "還原預設範本"
  ],
  "重置线": [
    "Reset lines",
    "重設分割線"
  ],
  "重置视图": [
    "Reset view",
    "重設檢視"
  ],
  "重试": [
    "Retry",
    "再試一次"
  ],
  "重试保存": [
    "Retry saving",
    "重新儲存"
  ],
  "重试删除": [
    "Retry deletion",
    "再次刪除"
  ],
  "重试发送": [
    "Resend",
    "重新傳送"
  ],
  "重试聊天记录": [
    "Retry saving chat history",
    "重試儲存聊天紀錄"
  ],
  "重试节点生成": [
    "Retry generation",
    "重新生成節點內容"
  ],
  "链接中的服务地址无效，需要以 http:// 或 https:// 开头。": [
    "Invalid service URL. It must start with http:// or https://.",
    "連結中的服務網址無效，網址必須以 http:// 或 https:// 開頭。"
  ],
  "锁比例": [
    "Lock aspect ratio",
    "鎖定比例"
  ],
  "错误": [
    "Error",
    "錯誤"
  ],
  "镜头布局": [
    "Camera layout",
    "鏡頭配置"
  ],
  "镜头布局未完成，请检查目标对象和参数后重试。": [
    "Couldn’t set up the cameras. Check the target object and settings, then try again.",
    "無法完成鏡頭配置，請檢查目標物件和參數後再試一次。"
  ],
  "镜头距离": [
    "Camera distance",
    "鏡頭距離"
  ],
  "间距": [
    "Spacing",
    "間距"
  ],
  "隐藏侧栏": [
    "Hide sidebar",
    "隱藏側邊欄"
  ],
  "需要公开链接的调用方式会将本地参考素材上传到这里；已有公开链接直接使用。支持 S3 兼容存储，包括 TOS、R2、MinIO。": [
    "When a model needs a public URL, the app uploads local reference files here. It uses existing public URLs without uploading the files again. You can use S3-compatible storage such as TOS, R2, or MinIO.",
    "如果模型服務需要公開連結，系統會將本機的參考素材上傳到這裡。素材已有公開連結時，會直接使用原連結。支援 TOS、R2、MinIO 等相容於 S3 的儲存服務。"
  ],
  "需要和上面命令启动后打印的地址一致。": [
    "Use the URL shown in your terminal after running the command above.",
    "請輸入執行上方指令後，終端機顯示的網址。"
  ],
  "需要本机安装 Node.js 22 或更高版本。源码开发时，也可使用启动终端输出的配置。": [
    "You need Node.js 22 or later. If you run the app from source, you can also use the configuration your terminal displays at startup.",
    "請先在電腦上安裝 Node.js 22 或更新版本。若從原始碼啟動開發環境，也可以使用終端機顯示的設定。"
  ],
  "鞠躬": [
    "Bow",
    "鞠躬"
  ],
  "音频": [
    "Audio",
    "音訊"
  ],
  "音频创作": [
    "Audio creation",
    "音訊創作"
  ],
  "音频声音": [
    "Voice",
    "音色"
  ],
  "音频已生成": [
    "Audio generated",
    "音訊已生成"
  ],
  "音频文件": [
    "Audio files",
    "音訊檔案"
  ],
  "音频暂时无法下载，请重试。": [
    "Couldn’t download the audio. Try again.",
    "音訊暫時無法下載，請再試一次。"
  ],
  "音频暂时无法播放，请重试。": [
    "Couldn’t play the audio. Try again.",
    "音訊暫時無法播放，請再試一次。"
  ],
  "音频格式": [
    "Audio format",
    "音訊格式"
  ],
  "音频生成": [
    "Audio generation",
    "音訊生成"
  ],
  "音频设置": [
    "Audio settings",
    "音訊設定"
  ],
  "音频语速": [
    "Speech rate",
    "語速"
  ],
  "页面不存在": [
    "Page not found",
    "找不到頁面"
  ],
  "页面布局": [
    "Page layout",
    "頁面版面配置"
  ],
  "项": [
    "items",
    "項"
  ],
  "预览": [
    "Preview",
    "預覽"
  ],
  "预览图片": [
    "Preview image",
    "預覽圖片"
  ],
  "预览工具栏滚动位置": [
    "Preview toolbar scroll position",
    "預覽工具列捲動位置"
  ],
  "预览渲染结果": [
    "Preview rendered content",
    "預覽算繪結果"
  ],
  "预览轨迹": [
    "Preview path",
    "預覽軌跡"
  ],
  "颜色": [
    "Color",
    "顏色"
  ],
  "首尾帧模式": [
    "First and last frames",
    "首尾影格模式"
  ],
  "首页只能使用文本或图片资产。": [
    "The home page only supports text and image assets.",
    "首頁只能使用文字或圖片資產。"
  ],
  "首页模式": [
    "Home page mode",
    "首頁模式"
  ],
  "高": [
    "High",
    "高"
  ],
  "高度": [
    "Height",
    "高度"
  ],
  "默认": [
    "Default",
    "預設"
  ],
  "默认文本模型": [
    "Default text model",
    "預設文字模型"
  ],
  "默认模型": [
    "Default model",
    "預設模型"
  ],
  "默认生图模型": [
    "Default image model",
    "預設圖片生成模型"
  ],
  "默认统计时间": [
    "Default date range",
    "預設統計時間"
  ],
  "默认视频模型": [
    "Default video model",
    "預設影片模型"
  ],
  "默认音频模型": [
    "Default audio model",
    "預設音訊模型"
  ],
  "，今天想要": [
    "! What would you like to ",
    "，今天想"
  ],
  "，今天想要创作什么？": [
    "! What would you like to create today?",
    "，今天想創作什麼？"
  ],
  "，让创作从单次生成变成连续推演。": [
    ". Build on each result as you go.",
    "，讓每次生成的成果成為下一步創作的起點。"
  ],
  "3D场景右侧属性面板": [
    "3D scene properties panel",
    "3D 場景右側屬性面板"
  ],
  "{{count}} 条": [
    "Prompts: {{count}}",
    "{{count}} 筆"
  ],
  "{{nodes}} 个节点 · {{connections}} 条连线": [
    "Nodes: {{nodes}} · Connections: {{connections}}",
    "{{nodes}} 個節點 · {{connections}} 條連線"
  ],
  "上次成功": [
    "Last successful refresh",
    "上次成功時間"
  ],
  "上次拉取": [
    "Last refresh",
    "上次更新時間"
  ],
  "中文名（如 超高）": [
    "Display name in Chinese",
    "中文名稱（例如「超高」）"
  ],
  "保存中": [
    "Saving",
    "儲存中"
  ],
  "全景球半径": [
    "Panorama sphere radius",
    "全景球半徑"
  ],
  "全景球半径滑杆": [
    "Panorama sphere radius slider",
    "全景球半徑滑桿"
  ],
  "全景球水平旋转": [
    "Panorama horizontal rotation",
    "全景球水平旋轉"
  ],
  "全景球水平旋转滑杆": [
    "Panorama horizontal rotation slider",
    "全景球水平旋轉滑桿"
  ],
  "共 {{count}} 条": [
    "{{count}} total",
    "共 {{count}} 筆"
  ],
  "删除「{{name}}」？": [
    "Delete “{{name}}”?",
    "要刪除「{{name}}」嗎？"
  ],
  "删除分组「{{name}}」及其中的模型？": [
    "Delete the group “{{name}}” and its models?",
    "要刪除群組「{{name}}」和其中的所有模型嗎？"
  ],
  "删除对话": [
    "Delete conversation",
    "刪除對話"
  ],
  "删除此分组及其中的模型？": [
    "Delete this group and its models?",
    "要刪除這個群組和其中的所有模型嗎？"
  ],
  "删除渠道「{{name}}」及全部分组？": [
    "Delete the channel “{{name}}” and all its groups?",
    "要刪除模型服務「{{name}}」和所有群組嗎？"
  ],
  "双线性": [
    "Bilinear",
    "雙線性"
  ],
  "只导入来源可信的脚本包": [
    "Only import script packages from trusted sources.",
    "請只匯入來自可信任來源的腳本套件"
  ],
  "名称（可选）": [
    "Name (optional)",
    "名稱（選填）"
  ],
  "地面透明度": [
    "Ground opacity",
    "地面透明度"
  ],
  "地面透明度滑杆": [
    "Ground opacity slider",
    "地面透明度滑桿"
  ],
  "地面高度": [
    "Ground height",
    "地面高度"
  ],
  "地面高度滑杆": [
    "Ground height slider",
    "地面高度滑桿"
  ],
  "场景平移 X": [
    "Scene position X",
    "場景平移 X"
  ],
  "场景平移 Y": [
    "Scene position Y",
    "場景平移 Y"
  ],
  "场景平移 Z": [
    "Scene position Z",
    "場景平移 Z"
  ],
  "场景旋转 X": [
    "Scene rotation X",
    "場景旋轉 X"
  ],
  "场景旋转 Y": [
    "Scene rotation Y",
    "場景旋轉 Y"
  ],
  "场景旋转 Z": [
    "Scene rotation Z",
    "場景旋轉 Z"
  ],
  "场景缩放滑杆": [
    "Scene scale slider",
    "場景縮放滑桿"
  ],
  "填入提示词": [
    "Insert prompt",
    "填入提示詞"
  ],
  "复制代码": [
    "Copy code",
    "複製程式碼"
  ],
  "复制链接": [
    "Copy link",
    "複製連結"
  ],
  "天空颜色 HEX": [
    "Sky color (hex)",
    "天空色碼（HEX）"
  ],
  "安装主题插件后，可在这里选择配色。": [
    "Install a theme plugin to choose a color scheme here.",
    "安裝主題外掛後，可在這裡選擇配色。"
  ],
  "安装布局插件后，可在这里切换导航样式。": [
    "Install a layout plugin to change the navigation style here.",
    "安裝版面配置外掛後，就能在這裡切換導覽樣式。"
  ],
  "将删除 {{count}} 个画布，节点、连线和聊天记录也会一起移除。正在进行的聊天将停止。": [
    "This will delete {{count}} canvases along with their nodes, connections, and chat history. Any active chats will stop.",
    "即將刪除 {{count}} 張畫布。所有節點、連線和聊天紀錄也會一併刪除，進行中的聊天會跟著停止。"
  ],
  "展开": [
    "Expand",
    "展開"
  ],
  "已显示全部 {{count}} 项": [
    "All items shown ({{count}})",
    "已顯示全部 {{count}} 項"
  ],
  "平滑、速度快": [
    "Fast, smooth results",
    "畫面平滑，處理速度快"
  ],
  "当前共 {{count}} 条提示词": [
    "Prompts: {{count}}",
    "目前共有 {{count}} 則提示詞"
  ],
  "待保存": [
    "Pending save",
    "待儲存"
  ],
  "摄像机右侧属性面板": [
    "Camera properties panel",
    "攝影機右側屬性面板"
  ],
  "撤回切图调整 (Ctrl/Cmd+Z)": [
    "Undo split changes (Ctrl/Cmd+Z)",
    "復原圖片分割設定 (Ctrl/Cmd+Z)"
  ],
  "撤回局部涂抹 (Ctrl/Cmd+Z)": [
    "Undo brush stroke (Ctrl/Cmd+Z)",
    "復原局部塗抹 (Ctrl/Cmd+Z)"
  ],
  "操作提示": [
    "Tips",
    "操作提示"
  ],
  "收起": [
    "Collapse",
    "收合"
  ],
  "显示": [
    "Show",
    "顯示"
  ],
  "暂无资产": [
    "No assets yet",
    "目前沒有資產"
  ],
  "更新于": [
    "Updated",
    "更新於"
  ],
  "最近邻": [
    "Nearest neighbor",
    "最鄰近取樣"
  ],
  "未保存": [
    "Unsaved",
    "未儲存"
  ],
  "机位 FOV": [
    "Camera field of view",
    "機位視角（FOV）"
  ],
  "机位 FOV 滑杆": [
    "Camera field of view slider",
    "機位視角（FOV）滑桿"
  ],
  "机位位置 X": [
    "Camera position X",
    "機位位置 X"
  ],
  "机位位置 Y": [
    "Camera position Y",
    "機位位置 Y"
  ],
  "机位位置 Z": [
    "Camera position Z",
    "機位位置 Z"
  ],
  "机位名称": [
    "Camera name",
    "機位名稱"
  ],
  "模型位置 X": [
    "Model position X",
    "模型位置 X"
  ],
  "模型位置 Y": [
    "Model position Y",
    "模型位置 Y"
  ],
  "模型位置 Z": [
    "Model position Z",
    "模型位置 Z"
  ],
  "模型右侧属性面板": [
    "Model properties panel",
    "模型右側屬性面板"
  ],
  "模型名称": [
    "Model name",
    "模型名稱"
  ],
  "模型旋转 X": [
    "Model rotation X",
    "模型旋轉 X"
  ],
  "模型旋转 Y": [
    "Model rotation Y",
    "模型旋轉 Y"
  ],
  "模型旋转 Z": [
    "Model rotation Z",
    "模型旋轉 Z"
  ],
  "模型统一缩放": [
    "Uniform model scale",
    "模型等比例縮放"
  ],
  "模型统一缩放滑杆": [
    "Uniform model scale slider",
    "模型等比例縮放滑桿"
  ],
  "模型缩放 X": [
    "Model scale X",
    "模型縮放 X"
  ],
  "模型缩放 Y": [
    "Model scale Y",
    "模型縮放 Y"
  ],
  "模型缩放 Z": [
    "Model scale Z",
    "模型縮放 Z"
  ],
  "模型颜色": [
    "Model color",
    "模型顏色"
  ],
  "模型颜色 HEX": [
    "Model color (hex)",
    "模型色碼（HEX）"
  ],
  "没有找到匹配的提示词": [
    "No matching prompts found",
    "找不到符合條件的提示詞"
  ],
  "没有找到匹配的调用方式，请调整关键词、分类或模型类型": [
    "No matching call methods. Try another keyword, category, or model type.",
    "找不到符合條件的呼叫方式，請試試其他關鍵字、分類或模型類型"
  ],
  "没有找到文件夹": [
    "No folders found",
    "找不到資料夾"
  ],
  "没有找到资产": [
    "No assets found",
    "找不到資產"
  ],
  "注视坐标 X": [
    "Look-at coordinate X",
    "注視座標 X"
  ],
  "注视坐标 Y": [
    "Look-at coordinate Y",
    "注視座標 Y"
  ],
  "注视坐标 Z": [
    "Look-at coordinate Z",
    "注視座標 Z"
  ],
  "注视目标模式": [
    "Camera target mode",
    "注視目標模式"
  ],
  "清理未使用的文件？": [
    "Remove unused files?",
    "清理未使用的檔案？"
  ],
  "用所选类型的初始模板替换当前源码？保存后才会生效。": [
    "Replace the current code with the default template for this format? Changes take effect when you save.",
    "要用所選類型的預設範本取代目前的原始碼嗎？儲存後才會生效。"
  ],
  "的轨迹画板": [
    " motion path editor",
    "的軌跡畫板"
  ],
  "移除模型「{{name}}」？": [
    "Remove model “{{name}}”?",
    "要移除模型「{{name}}」嗎？"
  ],
  "移除选中的 {{count}} 个模型？": [
    "Remove selected models ({{count}})?",
    "要移除選取的 {{count}} 個模型嗎？"
  ],
  "自定义": [
    "Custom",
    "自訂"
  ],
  "角色位置 X": [
    "Character position X",
    "角色位置 X"
  ],
  "角色位置 Y": [
    "Character position Y",
    "角色位置 Y"
  ],
  "角色位置 Z": [
    "Character position Z",
    "角色位置 Z"
  ],
  "角色右侧属性面板": [
    "Character properties panel",
    "角色右側屬性面板"
  ],
  "角色名称": [
    "Character name",
    "角色名稱"
  ],
  "角色旋转 X": [
    "Character rotation X",
    "角色旋轉 X"
  ],
  "角色旋转 Y": [
    "Character rotation Y",
    "角色旋轉 Y"
  ],
  "角色旋转 Z": [
    "Character rotation Z",
    "角色旋轉 Z"
  ],
  "角色统一缩放": [
    "Uniform character scale",
    "角色等比例縮放"
  ],
  "角色统一缩放滑杆": [
    "Uniform character scale slider",
    "角色等比例縮放滑桿"
  ],
  "角色缩放 X": [
    "Character scale X",
    "角色縮放 X"
  ],
  "角色缩放 Y": [
    "Character scale Y",
    "角色縮放 Y"
  ],
  "角色缩放 Z": [
    "Character scale Z",
    "角色縮放 Z"
  ],
  "角色颜色": [
    "Character color",
    "角色顏色"
  ],
  "角色颜色 HEX": [
    "Character color (hex)",
    "角色色碼（HEX）"
  ],
  "还没有资产，上传文件或新建文件夹开始整理": [
    "No assets yet. Upload files or create a folder.",
    "還沒有資產。你可以上傳檔案，或建立資料夾來整理資產"
  ],
  "这个文件夹没有资产": [
    "No assets in this folder",
    "這個資料夾裡沒有資產"
  ],
  "这个文件夹还没有资产": [
    "This folder is empty.",
    "這個資料夾裡還沒有資產"
  ],
  "进入创作": [
    "Start creating",
    "進入創作"
  ],
  "适合像素风格": [
    "Best for pixel art",
    "適合像素風格的圖片"
  ],
  "适合照片和细节图": [
    "Best for photos and detailed images",
    "適合照片和細節豐富的圖片"
  ],
  "选项值": [
    "Option value",
    "選項值"
  ],
  "选项名称": [
    "Option name",
    "選項名稱"
  ],
  "重做切图调整 (Ctrl/Cmd+Shift+Z)": [
    "Redo split changes (Ctrl/Cmd+Shift+Z)",
    "取消復原圖片分割設定 (Ctrl/Cmd+Shift+Z)"
  ],
  "重做局部涂抹 (Ctrl/Cmd+Shift+Z)": [
    "Redo brush stroke (Ctrl/Cmd+Shift+Z)",
    "取消復原局部塗抹 (Ctrl/Cmd+Shift+Z)"
  ],
  "重试删除对话": [
    "Retry deleting conversation",
    "再次刪除對話"
  ],
  "隐藏": [
    "Hide",
    "隱藏"
  ],
  "页面已重新打开，无法确认这张图片的结果。": [
    "The page reopened before we could confirm whether the image was generated.",
    "頁面已重新開啟，無法確認這張圖片是否已生成。"
  ],
  "页面已重新打开，无法确认这次生成的结果。": [
    "The page reopened before we could confirm the result.",
    "頁面已重新開啟，無法確認這次是否已完成生成。"
  ],
  "页面已重新打开，这次音频结果无法确认。": [
    "The page reopened before we could confirm whether the audio was generated.",
    "頁面已重新開啟，無法確認這段音訊是否已生成。"
  ],
  "高清插值": [
    "High-quality interpolation",
    "高畫質插補"
  ],
  "默认值": [
    "Default value",
    "預設值"
  ],
  "提示词已复制": [
    "Prompt copied",
    "提示詞已複製"
  ],
  "关键词": [
    "Keyword",
    "關鍵字"
  ],
  "距离": [
    "Distance",
    "距離"
  ],
  "相对目标高度": [
    "Height relative to target",
    "相對於目標的高度"
  ],
  "镜头数量": [
    "Number of shots",
    "鏡頭數量"
  ],
  "默认素材": [
    "Default assets",
    "預設素材"
  ],
  "图片设置": [
    "Image settings",
    "圖片設定"
  ],
  "画幅比例": [
    "Aspect ratio",
    "畫面比例"
  ],
  "图片数量": [
    "Image count",
    "圖片數量"
  ],
  "生图": [
    "Image generation",
    "生成圖片"
  ],
  "生图模型": [
    "Image model",
    "圖片生成模型"
  ],
  "文本模型": [
    "Text model",
    "文字模型"
  ],
  "视频模型": [
    "Video model",
    "影片模型"
  ],
  "音频模型": [
    "Audio model",
    "音訊模型"
  ],
  "默认分组": [
    "Default group",
    "預設群組"
  ],
  "确定": [
    "Confirm",
    "確定"
  ],
  "开发中": [
    "In development",
    "開發中"
  ],
  "插件已启用": [
    "Plugin enabled",
    "外掛已啟用"
  ],
  "插件已重新加载": [
    "Plugin reloaded",
    "外掛已重新載入"
  ],
  "插件已更新": [
    "Plugin updated",
    "外掛已更新"
  ],
  "插件已卸载": [
    "Plugin uninstalled",
    "外掛已解除安裝"
  ],
  "已重新加载本地插件": [
    "Local plugins reloaded",
    "已重新載入本機外掛"
  ],
  "下载源已保存": [
    "Download source saved",
    "已儲存下載來源"
  ],
  "启动命令已复制": [
    "Startup command copied",
    "已複製啟動指令"
  ],
  "MCP 配置已复制": [
    "MCP configuration copied",
    "已複製 MCP 設定"
  ],
  "配置说明已复制，粘贴发送给你的 AI": [
    "Setup instructions copied. Paste them into your AI assistant.",
    "已複製設定說明，請貼給你的 AI 助手"
  ],
  "已复制，发给你的 AI 助手并补充想要的插件": [
    "Instructions copied. Paste them into your AI assistant and describe the plugin you want.",
    "已複製說明，請貼給 AI 助手，並告訴它你想做什麼樣的外掛"
  ],
  "请确认当前对话后重新删除。": [
    "Check that you selected the correct conversation, then try deleting it again.",
    "請確認目前的對話是否正確，再試著刪除。"
  ],
  "拉取周期未保存，请重试。": [
    "Couldn’t save the refresh interval. Try again.",
    "無法儲存更新間隔，請再試一次。"
  ],
  "来源开关未保存，请重试。": [
    "Couldn’t save the source settings. Try again.",
    "無法儲存來源的啟用狀態，請再試一次。"
  ],
  "来源未删除，请重试。": [
    "Couldn’t delete the source. Try again.",
    "無法刪除來源，請再試一次。"
  ],
  "说明已复制，粘贴给你的 AI，并告诉它你的需求": [
    "Instructions copied. Paste them into your AI assistant and describe what you need.",
    "已複製說明，請貼給 AI 助手，並告訴它你的需求"
  ],
  "封面": [
    "Cover",
    "封面"
  ],
  "操作": [
    "Actions",
    "操作"
  ],
  "已显示全部 {0} 项": [
    "All items shown ({0})",
    "已顯示全部 {0} 項"
  ],
  "最新添加": [
    "Newest first",
    "由新到舊"
  ],
  "最早添加": [
    "Oldest first",
    "由舊到新"
  ],
  "暂时无法打开工作台。请确认本地程序仍在运行，并从启动命令显示的地址重新打开。": [
    "Couldn’t open the workspace. Check that the local app is running, then open the URL your terminal displayed at startup.",
    "暫時無法開啟工作區。請確認本機程式仍在執行，再用瀏覽器開啟程式啟動時顯示的網址。"
  ],
  "暂时无法打开画布。请确认浏览器允许保存网站数据，然后重试。": [
    "Couldn’t open the canvas. Allow your browser to save site data and try again.",
    "暫時無法開啟畫布。請確認瀏覽器允許這個網站儲存資料後再試一次。"
  ],
  "夜深了": [
    "Hello",
    "夜深了"
  ],
  "早上好": [
    "Good morning",
    "早安"
  ],
  "中午好": [
    "Good afternoon",
    "午安"
  ],
  "下午好": [
    "Good afternoon",
    "午安"
  ],
  "晚上好": [
    "Good evening",
    "晚上好"
  ],
  "帮我整理当前画布上的节点": [
    "Help me organize the nodes on this canvas",
    "幫我整理這張畫布上的節點"
  ],
  "根据画布内容写一段分镜文案": [
    "Turn what’s on this canvas into a storyboard",
    "依照畫布上的內容，幫我寫一段分鏡腳本"
  ],
  "用现有图片生成一组风格统一的新图": [
    "Use these images as references to create a new set with a consistent style",
    "參考現有圖片，生成一組風格一致的新圖"
  ],
  "画一张赛博朋克城市夜景海报，霓虹灯与雨后街道": [
    "Design a poster of a cyberpunk city at night, with neon lights reflecting off rain-soaked streets",
    "畫一張電馭叛客風格的城市夜景海報，讓霓虹燈映在雨後的街道上"
  ],
  "设计一张极简风格的音乐节海报，大面积留白": [
    "Design a minimalist music festival poster with plenty of white space",
    "設計一張極簡風的音樂祭海報，保留大面積留白"
  ],
  "生成一个 10 秒的产品展示短片，镜头缓慢推进": [
    "Generate a 10-second product showcase video with a slow camera push-in",
    "製作一支 10 秒的產品展示短片，讓鏡頭慢慢推近"
  ],
  "写一段温暖自然的中文旁白，介绍一杯手冲咖啡": [
    "Write a warm, conversational voiceover in Chinese about a cup of pour-over coffee",
    "用溫暖自然的語氣，寫一段介紹手沖咖啡的中文旁白"
  ],
  "为我的咖啡品牌设计一套视觉方案，先出 4 张方向图": [
    "Design a visual identity for my coffee brand, starting with four concept images",
    "幫我的咖啡品牌設計一套視覺風格，先做 4 張不同方向的提案圖"
  ],
  "规划一个三幕短片的故事大纲和分镜清单": [
    "Outline a three-act short film and create a shot list",
    "幫我規劃一支三幕短片，列出故事大綱和分鏡表"
  ],
  "本地代理连接正常（{{result}}）": [
    "Local proxy connected ({{result}})",
    "本機代理伺服器連線正常（{{result}}）"
  ],
  "「{{name}}」已更新 {{count}} 条": [
    "Prompts updated in “{{name}}”: {{count}}",
    "已更新「{{name}}」的 {{count}} 則提示詞"
  ],
  "更新完成：{{success}} 个成功，{{failure}} 个失败，失败来源已保留旧缓存": [
    "Sources updated: {{success}}. Failed: {{failure}}. The app kept the cached data for sources that failed to update.",
    "更新完成。{{success}} 個來源成功，{{failure}} 個來源失敗。更新失敗的來源會保留原有的快取資料。"
  ],
  "已更新 {{sources}} 个来源，共 {{count}} 条": [
    "Sources updated: {{sources}} · Total prompts: {{count}}",
    "已更新 {{sources}} 個來源，共 {{count}} 則提示詞"
  ],
  "上次消息已在原对话中保存，当前草稿仍在。请核对后再发送。": [
    "Your last message was saved in the original conversation. Review your current draft before sending it.",
    "上一則訊息已儲存在原本的對話中，這份草稿也已保留。請確認內容後再傳送。"
  ],
  "消息已保存，对话已有后续内容，本次未再请求回复。": [
    "Message saved. Since the conversation already has newer messages, no additional reply was requested.",
    "訊息已儲存。由於對話中已有新訊息，系統沒有再次要求模型回覆。"
  ],
  "对话已更改，请核对聊天记录和草稿后重新发送。": [
    "This conversation has changed. Review the chat and your draft before sending again.",
    "對話內容已變更。請先確認聊天紀錄和草稿，再重新傳送。"
  ],
  "消息尚未确认保存。草稿已保留，请重试发送。": [
    "Couldn’t confirm that your message was saved. Your draft is still here. Try sending it again.",
    "無法確認訊息是否已儲存。草稿已保留，請再傳送一次。"
  ],
  "已压缩较早的对话，保留最近两轮原文。": [
    "Earlier messages were compressed. The last two turns were kept in full.",
    "已壓縮較早的對話，並保留最近兩輪的完整內容。"
  ],
  "模型本次没有返回内容，请重试或更换文本模型。": [
    "The model returned no content. Try again or choose another text model.",
    "模型沒有回傳內容，請再試一次或改用其他文字模型。"
  ]
};

// Dynamic interface labels are translated at render time, so keep their source values in the same catalog.
Object.assign(canvasMessages, {
  "1 项": ["1 item", "1 項"],
  "{0} 项": ["{0} items", "{0} 項"],
  "Agent 模式": ["Agent mode", "Agent 模式"],
  "任务规划": ["Task plan", "任務規劃"],
  "全景图暂时无法打开，请重试": ["Couldn’t open the panorama. Try again.", "暫時無法開啟全景圖，請再試一次"],
  "最早上传": ["Oldest first", "最早上傳"],
  "写入资产": ["Add to assets", "加入素材"],
  "切换到浅色主题": ["Switch to light theme", "切換至淺色主題"],
  "切换到深色主题": ["Switch to dark theme", "切換至深色主題"],
  "创建文本": ["Create text", "建立文字"],
  "创建生成流程": ["Create generation workflow", "建立生成流程"],
  "双击节点进入全景": ["Double-click the node to explore the panorama", "按兩下節點即可進入全景模式"],
  "全部类型": ["All types", "所有類型"],
  "尚未连接": ["Not connected", "尚未連線"],
  "查看参考图": ["View reference image", "檢視參考圖片"],
  "查看图片": ["View image", "檢視圖片"],
  "查看模型": ["View models", "檢視模型"],
  "查看生成进度": ["View generation progress", "檢視生成進度"],
  "查看资产": ["View assets", "檢視素材"],
  "查询模型": ["Query model", "查詢模型"],
  "正在连接…": ["Connecting…", "正在連線…"],
  "添加资产": ["Add asset", "加入素材"],
  "编排画布": ["Arrange nodes on the canvas", "排列畫布上的節點"],
  "读取画布": ["Read canvas", "讀取畫布"],
  "读取节点详情": ["Read node details", "讀取節點詳細資料"],
  "准备中": ["Preparing", "準備中"],
  "待确认": ["Awaiting confirmation", "等待確認"],
  "已确认": ["Confirmed", "已確認"],
  "执行中": ["Running", "執行中"],
  "完成": ["Done", "完成"],
  "已拒绝": ["Declined", "已拒絕"],
  "进行中": ["In progress", "進行中"],
  "成功": ["Success", "成功"],
  "失败": ["Failed", "失敗"],
  "已取消": ["Canceled", "已取消"],
  "结果未确认": ["Result not confirmed", "結果尚未確認"],
  "图片生成": ["Image generation", "圖片生成"],
  "文本生成": ["Text generation", "文字生成"],
  "音频生成": ["Audio generation", "音訊生成"],
  "视频生成": ["Video generation", "影片生成"],
  "视频查询": ["Check video status", "影片查詢"],
  "聊天": ["Chat", "聊天"],
  "对话摘要": ["Conversation summary", "對話摘要"],
  "{{count}} 张": ["{{count}}", "{{count}} 張"],
  "关闭定时": ["Turn off auto-refresh", "關閉定期更新"],
  "每 30 分钟": ["Every 30 minutes", "每 30 分鐘"],
  "每 1 小时": ["Every hour", "每小時"],
  "每 6 小时": ["Every 6 hours", "每 6 小時"],
  "每 24 小时": ["Every 24 hours", "每 24 小時"],
  "名称排序": ["Sort by name", "依名稱排序"],
  "工作台背景": ["Workspace background", "工作區背景"],
  "面板背景": ["Panel background", "面板背景"],
  "控件底色": ["Control background", "控制項底色"],
  "正文": ["Body text", "內文"],
  "次要文字": ["Secondary text", "次要文字"],
  "边框": ["Border", "邊框"],
  "强调色": ["Accent color", "強調色"],
  "强调色上的文字": ["Text over accent color", "強調色背景上的文字"],
  "画布背景": ["Canvas background", "畫布背景"],
  "网格点": ["Grid dots", "格線點"],
  "网格线": ["Grid lines", "格線線"],
  "节点面板": ["Node panel", "節點面板"],
  "选中描边": ["Selection outline", "選取外框"],
  "工具栏背景": ["Toolbar background", "工具列背景"],
  "默认亮色": ["Default light", "預設淺色"],
  "默认暗色": ["Default dark", "預設深色"],
  "英文值（如 xhigh）": ["Value in English (e.g., xhigh)", "英文代碼（例如 xhigh）"],
  "值（如 6k）": ["Value (e.g., 6k)", "值（例如 6k）"],
  "值（如 5:4）": ["Value (e.g., 5:4)", "值（例如 5:4）"],
  "数字（如 8）": ["Number (e.g., 8)", "數字（例如 8）"],
  "值（如 1440）": ["Value (e.g., 1440)", "值（例如 1440）"],
  "值（如 luna）": ["Value (e.g., luna)", "值（例如 luna）"],
  "值（如 m4a）": ["Value (e.g., m4a)", "值（例如 m4a）"],
  "值（如 2）": ["Value (e.g., 2)", "值（例如 2）"],
  "来源主页（可选）": ["Source homepage (optional)", "來源首頁（選填）"],
  "来源名称": ["Source name", "來源名稱"],
  "用于分类展示": ["Used to organize sources", "依分類顯示"],
  "上传失败，请检查剩余空间和写入权限。": ["Upload failed. Check available storage and write permissions.", "上傳失敗，請檢查剩餘空間及寫入權限。"],
  "发送消息后，对话会显示在这里": ["Send a message to start a conversation.", "傳送第一則訊息後，對話就會顯示在這裡"],
  "暂时无法读取模型列表，请稍后重试。": ["Couldn’t load the model list. Try again later.", "暫時無法讀取模型清單，請稍後再試。"],
  "无法获取模型列表，请检查分组密钥和访问权限。": ["Couldn’t fetch the model list. Check the API key and access permissions for this group.", "無法取得模型清單，請檢查這個群組的 API 金鑰與存取權限。"],
  "获取模型列表的请求过于频繁或额度不足，请稍后重试。": ["Couldn’t load the model list. You may have reached the request limit or used all your quota. Try again later.", "取得模型清單的頻率過高，或可用額度不足。請稍後再試。"],
  "无法连接模型服务，请检查渠道地址和网络后重试。": ["Couldn’t connect to the model service. Check the channel URL and your network connection, then try again.", "無法連上模型服務，請檢查服務網址和網路連線後再試一次。"],
  "本次请求使用了本地代理，但无法连接。请启动本地代理，或在设置的「本地代理」中关闭代理模式后重试。": ["Couldn’t reach the local proxy. Start it or turn off proxy mode in Settings → Local proxy, then try again.", "無法連上本機代理伺服器。請先啟動代理伺服器，或到「設定 → 本機代理伺服器」關閉代理模式後再試一次。"],
  "暂时无法获取模型列表，请检查渠道地址和列表格式后重试。": ["Couldn’t fetch the model list. Check the channel URL and list format, then try again.", "暫時無法取得模型清單，請檢查模型服務網址和清單格式後再試一次。"],
  "无法连接本地程序，请重新打开启动时显示的地址后重试。": ["Couldn’t connect to the local app. Reopen the URL shown when the app started.", "無法連上本機程式。請用瀏覽器重新開啟程式啟動時顯示的網址。"],
  "暂时无法保存或读取，请确认本地程序仍在运行、目录可写，然后重试。": ["Couldn’t read or save data. Make sure the local app is running and you can write to the folder, then try again.", "暫時無法儲存或讀取資料。請確認本機程式仍在執行，且你有權限寫入該資料夾，再試一次。"],
  "内容格式无法读取，请检查所选目录或导入文件。": ["Unrecognized data format. Check the folder or file you selected.", "無法辨識資料格式，請檢查選取的資料夾或要匯入的檔案。"],
  "配置文件格式不正确": ["Invalid settings file format", "設定檔格式不正確"],
  "请求已取消": ["Request canceled", "已取消請求"],
  "请求超时": ["Request timed out", "請求逾時"],
  "输入总量（包含缓存命中）": ["Total input tokens (including cache hits)", "輸入總量（包含快取命中）"],
  "输出总量（包含思考）": ["Total output tokens (including reasoning)", "輸出總量（包含思考）"],
  "男性素体": ["Male mannequin", "男性素體"],
  "女性素体": ["Female mannequin", "女性素體"],
  "宽厚素体": ["Broad-shouldered mannequin", "壯碩素體"],
  "健壮素体": ["Muscular mannequin", "健壯素體"],
  "纤细素体": ["Slim mannequin", "纖細素體"],
  "少年素体": ["Teen mannequin", "少年素體"],
  "儿童素体": ["Child mannequin", "兒童素體"],
  "二头身": ["Chibi mannequin", "二頭身"],
  "T型": ["T-pose", "T 字姿勢"],
  "行走": ["Walking", "行走"],
  "跑步": ["Running", "跑步"],
  "坐姿": ["Sitting", "坐姿"],
  "工作台原始亮色外观": ["Default light workspace theme", "工作區預設的淺色外觀"],
  "工作台原始暗色外观": ["Default dark workspace theme", "工作區預設的深色外觀"],
  "柔和奶白与明快蓝色": ["Soft ivory and bright blue", "柔和奶白與明亮藍色"],
  "柔和粉彩与深色基底": ["Soft pastels on a dark background", "柔和粉彩與深色基底"],
  "都市夜色与清透蓝光": ["City nights and cool blue light", "都市夜色與清透藍光"],
  "冷灰蓝调与北境微光": ["Cool blue-gray and northern lights", "冷灰藍調與北境微光"],
  "复古暖灰与琥珀色彩": ["Vintage warm gray and amber", "復古暖灰與琥珀色彩"],
  "经典暗夜与鲜明紫调": ["Midnight black and vivid purple", "經典暗夜與鮮明紫調"],
  "松林夜色与朦胧玫瑰": ["Midnight pine and dusty rose", "松林夜色與朦朧玫瑰"],
  "晨光暖白与轻柔紫色": ["Warm white and soft lavender", "晨光暖白與淡紫色"],
  "日光纸色与克制青蓝": ["Sunlit paper and muted teal", "日光紙白與沉穩青藍"],
  "纯净白底与熟悉的蓝色": ["Crisp white and classic blue", "純淨白底與熟悉的藍色"],
  "Agent 连接已就绪": ["Agent connected", "已連上 Agent"],
  "全景图纹理加载失败": ["Couldn’t load the panorama texture.", "無法載入全景圖材質"],
  "关闭九宫格辅助线": ["Hide rule of thirds grid", "關閉九宮格輔助線"],
  "开启九宫格辅助线": ["Show rule of thirds grid", "開啟九宮格輔助線"],
  "十二方位": ["12 directions", "十二方位"],
  "四方位": ["4 directions", "四方位"],
  "当前视角": ["Current view", "目前視角"],
  "当前帧": ["Current frame", "目前影格"],
  "尾帧": ["Last frame", "最後一格"],
  "首帧": ["First frame", "第一格"],
  "截取首帧": ["Capture first frame", "擷取第一格"],
  "截取当前帧": ["Capture current frame", "擷取目前影格"],
  "截取尾帧": ["Capture last frame", "擷取最後一格"],
  "正在添加视频": ["Adding video…", "正在加入影片…"],
  "提交视频": ["Submit video", "送出影片"],
  "自动": ["Auto", "自動"],
  "自适应": ["Adaptive", "自動調整"],
  "智能": ["Smart", "智慧"],
  "有声": ["With audio", "有聲"],
  "图片质量，如 auto、low、medium、high": ["Image quality, such as auto, low, medium, or high", "圖片品質，例如 auto、low、medium、high"],
  "宽高比，如 1:1、2:3、16:9": ["Aspect ratio, such as 1:1, 2:3, or 16:9", "長寬比，例如 1:1、2:3、16:9"],
  "分辨率档位，如 1k、2k、4k、auto": ["Resolution tier, such as 1k, 2k, 4k, or auto", "解析度選項，例如 1k、2k、4k、auto"],
  "清晰度，如 720、1080": ["Video resolution, such as 720 or 1080", "影片解析度，例如 720、1080"],
  "视频比例，如 16:9、9:16、1:1": ["Video aspect ratio, such as 16:9, 9:16, or 1:1", "影片比例，例如 16:9、9:16、1:1"],
  "视频时长（秒）": ["Video duration (seconds)", "影片長度（秒）"],
  "音色值": ["Voice ID", "音色代碼"],
  "音频格式，如 mp3、wav": ["Audio format, such as mp3 or wav", "音訊格式，例如 mp3、wav"],
  "语速，如 1、1.25": ["Speech rate, such as 1 or 1.25", "語速，例如 1、1.25"],
  "图片添加失败，请检查图片与存储空间后重试。": ["Couldn’t add the image. Check the file and available storage, then try again.", "無法加入圖片，請檢查圖片和可用的儲存空間後再試一次。"],
  "上次消息已在原对话中保存，当前草稿仍在。请核对后再发送。": ["Your last message was saved in the original conversation. Review your current draft before sending it.", "上一則訊息已儲存在原本的對話中，這份草稿也已保留。請確認內容後再傳送。"],
  "消息已保存，对话已有后续内容，本次未再请求回复。": ["Message saved. Since the conversation already has newer messages, no additional reply was requested.", "訊息已儲存。由於對話中已有新訊息，系統沒有再次要求模型回覆。"],
  "对话已更改，请核对聊天记录和草稿后重新发送。": ["This conversation has changed. Review the chat and your draft before sending again.", "對話內容已變更。請先確認聊天紀錄和草稿，再重新傳送。"],
  "消息尚未确认保存。草稿已保留，请重试发送。": ["Couldn’t confirm that your message was saved. Your draft is still here. Try sending it again.", "無法確認訊息是否已儲存。草稿已保留，請再傳送一次。"],
  "缓存命中": ["Cache hits", "快取命中"],
  "缓存率": ["Cache hit rate", "快取命中率"],
  "思考": ["Reasoning", "思考"],
  "（未设置上限）": ["(No limit set)", "（未設定上限）"],
  "拉取周期未保存，请重试。": ["Couldn’t save the refresh interval. Try again.", "無法儲存更新間隔，請再試一次。"],
  "来源开关未保存，请重试。": ["Couldn’t save the source settings. Try again.", "無法儲存來源的啟用狀態，請再試一次。"],
  "来源未删除，请重试。": ["Couldn’t delete the source. Try again.", "無法刪除來源，請再試一次。"],
  "来源未保存，请重试。": ["Couldn’t save the source. Try again.", "無法儲存來源，請再試一次。"],
  "已清理 {{count}} 个未使用的文件，释放 {{bytes}}。": ["Unused files removed: {{count}}. Space freed: {{bytes}}.", "已清理 {{count}} 個未使用的檔案，釋出 {{bytes}} 的空間。"],
  "同步完成": ["Sync complete", "同步完成"],
  "同步失败": ["Sync failed", "同步失敗"],
  "上传清单": ["Upload manifest", "上傳清單"],
  "站立": ["Standing", "站立"],
  "等待本地数据加载": ["Loading local data…", "正在等待本機資料載入…"],
  "点击": ["Click", "點選"],
  "拖动": ["Drag", "拖曳"],
  "滚轮": ["Mouse wheel", "滑鼠滾輪"],
  "缩放滑杆": ["Zoom slider", "縮放滑桿"],
  "拖入文件": ["Drop files", "拖入檔案"],
  "开始录制": ["Start recording", "開始錄製"],
  "当前机位": ["Current camera", "目前機位"],
  "机位": ["Camera", "機位"],
  "文本已复制": ["Text copied", "文字已複製"],
  "已导出当前画布": ["Canvas exported", "畫布已匯出"],
  "文件夹操作失败，请重试。": ["Couldn’t complete the folder operation. Try again.", "無法完成資料夾操作，請再試一次。"],
  "不能把文件夹移动到它自己或它的子文件夹里。": ["You can’t move a folder into itself or one of its subfolders.", "無法將資料夾移到原資料夾內或其子資料夾中。"],
  "请输入文件夹名称。": ["Enter a folder name.", "請輸入資料夾名稱。"],
  "文件夹里还有文件或子文件夹，请先移走后再删除。": ["Move the files and subfolders out of this folder before deleting it.", "資料夾裡還有檔案或子資料夾，請先移出這些項目再刪除資料夾。"],
  "目标文件夹已不存在，请刷新后重试。": ["The destination folder no longer exists. Refresh and try again.", "目標資料夾已不存在，請重新整理後再試。"],
  "默认素材文件夹不能删除。": ["You can’t delete the default asset folder.", "無法刪除預設的素材資料夾。"],
  "更新日志读取失败": ["Couldn’t load release notes", "無法載入更新紀錄"],
  "版本读取失败": ["Couldn’t check the version", "無法讀取版本"],
  "本站 NewAPI": ["This NewAPI instance", "本站 NewAPI"],
  "可灵": ["Kling", "可靈"],
  "即梦": ["Jimeng", "即夢"],
  "海螺": ["Hailuo", "海螺"],
  "秘塔科技": ["Metaso", "秘塔科技"],
  "卡拉 Khala": ["Khala", "卡拉 Khala"],
  "优云智算": ["Youyun Computing", "優雲智算"],
  "无限星河AI": ["Infinite Galaxy AI", "無限星河 AI"],
  "服务地址发生了跳转，请填写跳转后的完整服务地址。": ["The service redirected your request. Enter the full URL of the destination.", "服務網址已重新導向，請輸入重新導向後的完整網址。"],
  "认证失败，请检查账号、密码和目录权限。": ["Authentication failed. Check your username, password, and directory permissions.", "驗證失敗，請檢查帳號、密碼及目錄權限。"],
  "无法创建远程目录，请检查目录和写入权限。": ["Couldn’t create the remote directory. Check the path and write permissions.", "無法建立遠端目錄，請檢查目錄及寫入權限。"],
  "连接测试失败，请检查地址和目录权限。": ["Connection test failed. Check the address and directory permissions.", "連線測試失敗，請檢查服務網址和目錄權限。"],
  "读取远程文件失败，请检查连接后重试。": ["Couldn’t read the remote files. Check your connection and try again.", "無法讀取遠端檔案，請檢查連線後再試一次。"],
  "另一台设备已更新远端清单。请再次同步以合并最新内容。": ["Another device updated the remote manifest. Sync again to merge the latest changes.", "另一台裝置已更新遠端清單。請再同步一次，合併最新內容。"],
  "无法确认远端清单的版本。请检查同步服务是否支持按版本写入，以及浏览器是否有权读取版本信息。": ["Couldn’t verify the remote manifest version. Make sure your sync service supports versioned writes and your browser can read version information.", "無法確認遠端清單版本。請檢查同步服務是否支援版本寫入，以及瀏覽器是否有權讀取版本資訊。"],
  "请检查服务地址、远程目录和连接设置。": ["Check the service address, remote directory, and connection settings.", "請檢查服務網址、遠端目錄和連線設定。"],
  "同步未完成。请补齐缺失或损坏的原文件后重试。若远程目录来自旧版本，请保留旧目录，改用新的空目录。": ["Sync failed. Restore missing or damaged files and try again. If an older version created the remote folder, keep that folder and use a new, empty one.", "同步未完成。請先補齊遺失或損毀的原始檔案，再試一次。如果遠端目錄是舊版建立的，請保留原目錄，改用新的空白目錄。"],
  "插件不支持这份数据的版本。请保留原目录，使用支持该版本的插件后再同步。": ["This plugin can’t read this version of the data. Keep the original directory and sync again with a compatible plugin.", "外掛不支援這個資料版本。請保留原目錄，改用支援此版本的外掛再同步。"],
  "同步期间启用的插件已变更，请重新同步。": ["The list of enabled plugins changed during sync. Sync again.", "同步期間，已啟用的外掛有變動。請重新同步。"],
  "同步遇到冲突。请等两端编辑保存后重试；正在编辑的独立作品请先关闭。如果两端的文件内容不同，请保留两份原件，在其中一端重新导入并更新引用。": ["Sync conflict. Save changes on both devices. Close any standalone projects you’re editing and try again. If the files differ, keep both originals. Import the files again on one device and update the references.", "同步時發生衝突。請先在兩端儲存變更，關閉編輯中的獨立作品，再試一次。若兩端的檔案內容不同，請保留兩份原始檔，在其中一端重新匯入，並更新引用的檔案。"],
  "本机数据未能读取或保存。请确认工作区可用，保存修改后重试。": ["Couldn’t read or save local data. Make sure the workspace is available, save your changes, and try again.", "無法讀取或儲存本機資料。請確認工作區可以正常使用，儲存變更後再試一次。"],
  "操作未完成，请检查连接、目录和剩余空间后重试。": ["Couldn’t finish the operation. Check your connection, directory, and available storage, then try again.", "無法完成操作，請檢查連線、目錄和剩餘空間後再試一次。"],
  "画布连接已断开，请确认连接程序正在运行后重试。": ["Lost connection to the canvas. Make sure the connector is running and try again.", "畫布連線中斷，請確認連線程式仍在執行後再試一次。"],
  "请更新画布连接程序后重新连接。": ["Update the canvas connector, then reconnect.", "請更新畫布連線程式後重新連線。"],
  "生成未完成，请检查生成设置后重试。": ["Generation didn’t finish. Check your settings and try again.", "生成失敗，請檢查生成設定後再試一次。"],
  "图片生成未完成，请检查生成设置后重试。": ["Couldn’t finish generating the image. Check your image settings and try again.", "無法生成圖片，請檢查生成設定後再試一次。"],
  "视频生成未完成，请检查生成设置后重试。": ["Couldn’t finish generating the video. Check your video settings and try again.", "無法生成影片，請檢查生成設定後再試一次。"],
  "音频生成未完成，请检查生成设置后重试。": ["Couldn’t finish generating the audio. Check your audio settings and try again.", "無法生成音訊，請檢查生成設定後再試一次。"],
  "生成记录尚未确认，尚未请求生成。请检查存储后重试。": ["The app could not confirm that it saved the generation record. It did not send the request. Check your storage and try again.", "無法確認生成紀錄是否已儲存，因此尚未送出生成請求。請檢查儲存空間後再試一次。"],
  "生成结果尚未保存，请重新生成。": ["Couldn’t save the result. Generate it again.", "生成結果尚未儲存，請重新生成。"],
  "视频生成记录尚未确认，请重试保存。": ["Couldn’t confirm that the video generation record was saved. Try saving it again.", "無法確認影片生成紀錄是否已儲存，請再儲存一次。"],
  "生成记录尚未确认，请重新生成。": ["Couldn’t verify the generation record. Generate the content again.", "無法確認生成紀錄，請重新生成。"],
  "提示词搜索没有完成，请稍后重试。": ["Couldn’t search prompts. Try again later.", "無法完成提示詞搜尋，請稍後再試。"],
  "写入资产没有完成，请确认标题和内容后重试。": ["Couldn’t save the asset. Check the title and content, then try again.", "無法儲存素材，請確認標題和內容後再試一次。"],
  "已创建图片生成卡片，等待用户确认，尚未生成。": ["Review the image settings on the card. Generation starts when you confirm.", "已建立圖片生成卡片，等使用者確認後才會開始生成圖片。"],
  "已创建视频生成卡片，等待用户确认，尚未生成。": ["Review the video settings on the card. Generation starts when you confirm.", "已建立影片生成卡片，等使用者確認後才會開始生成影片。"],
  "已创建音频生成卡片，等待用户确认，尚未生成。": ["Review the audio settings on the card. Generation starts when you confirm.", "已建立音訊生成卡片，等使用者確認後才會開始生成音訊。"],
  "生成结果.png": ["Generated result.png", "生成結果.png"],
  "内置功能": ["Built-in features", "內建功能"],
  "默认渠道": ["Default channel", "預設模型服務"],
  "侧栏导航": ["Sidebar navigation", "側邊欄導覽"],
  "替换图片": ["Replace image", "替換圖片"],
  "上传图片": ["Upload image", "上傳圖片"],
  "替换视频": ["Replace video", "替換影片"],
  "上传视频": ["Upload video", "上傳影片"],
  "替换音频": ["Replace audio", "替換音訊"],
  "上传音频": ["Upload audio", "上傳音訊"],
  "描述要生成的图片内容": ["Describe the image you want to generate", "描述你想要的圖片"],
  "描述要生成的视频内容": ["Describe the video you want to generate", "描述你想製作的影片"],
  "描述要生成的音频内容": ["Describe the audio you want to generate", "描述你想生成的音訊"],
  "请输入你想要生成的文本内容": ["Describe the text you want to generate", "你想寫什麼？請輸入主題或需求"],
  "请输入你想要把这张图修改成什么": ["Describe how you want to change this image", "你想怎麼修改這張圖片？"],
  "请输入你想要将本段文本修改成什么": ["Describe how you want to revise this text", "你想怎麼修改這段文字？"],
  "连接可用": ["Connection successful", "連線正常"],
  "继续执行后续步骤。": ["Continue with the next steps.", "繼續執行接下來的步驟。"],
  "已确认生成，继续执行后续步骤。": ["Generation confirmed. Moving on to the next steps.", "已確認生成，接著執行後續步驟。"],
  "工具没有完成，请稍后重试。": ["The tool couldn’t finish. Try again later.", "工具執行失敗，請稍後再試。"],
  "已停止本次 Agent 运行，已完成的生成保留在记录中。": ["Agent stopped. Completed results are still available in your history.", "已停止這次 Agent 任務。已生成的內容仍可在紀錄中查看。"],
  "当前调用方式不支持工具调用，请在渠道设置中选择支持工具调用的文本模型或调用方式。": ["This call method doesn’t support tools. In Channels, select a text model or call method that supports tool calls.", "目前的呼叫方式不支援工具呼叫。請到「模型服務」設定，選擇支援工具呼叫的文字模型或呼叫方式。"],
  "请先在渠道设置中选择可用的文本模型。": ["Choose an available text model in Channels first.", "請先到「模型服務」設定選擇可用的文字模型。"],
  "上下文压缩没有完成，本次运行已停止。可稍后重试，或新建对话继续。": ["The agent stopped because context compression failed. Try again later or start a new conversation.", "無法壓縮上下文，這次任務已停止。請稍後再試，或另開新對話繼續。"],
  "最近两轮内容需要保留，目前没有更早的内容可以压缩，请新建对话后继续。": ["The app keeps the last two turns in full. There are no earlier messages to compress. Start a new conversation to continue.", "系統需要保留最近兩輪對話，目前沒有更早的內容可壓縮。請另開新對話繼續。"],
  "请在渠道设置中选择可用的文本模型，再发送消息。": ["Choose an available text model in Settings → Channels before sending a message.", "請先到「設定 → 模型服務」選擇可用的文字模型，再傳送訊息。"],
  "本次回复未完成，请稍后重试，或在渠道设置中检查模型与调用方式。": ["The response was incomplete. Try again later or check the model and call method in Settings → Channels.", "回覆尚未完成。請稍後再試，或到「設定 → 模型服務」檢查模型和呼叫方式。"],
  "已总结较早内容，保留最近两轮原文。完整聊天记录仍可查看。": ["The app summarized earlier messages and kept the last two turns in full. You can still view the entire chat history.", "已將較早的訊息整理成摘要，最近兩輪對話則保留原文。你仍可查看完整的聊天記錄。"],
  "聊天记录保存失败，请检查浏览器存储空间后重试。": ["Couldn’t save the chat history. Check your browser’s available storage and try again.", "無法儲存聊天記錄。請確認瀏覽器的儲存空間是否足夠，再試一次。"],
  "正在操作画布": ["Working on the canvas…", "正在操作畫布…"],
  "操作未完成，请检查画布后继续。": ["The action did not finish. Check the canvas before you continue.", "操作尚未完成。請先檢查畫布，再繼續操作。"],
  "操作完成": ["Action complete", "操作完成"],
  "当前调用方式尚未支持画布操作，请在渠道设置中选择支持工具调用的文本调用方式。": ["This call method does not support canvas actions. In Settings → Channels, select a text model call method that supports tool calls.", "目前的呼叫方式不支援畫布操作。請到「設定 → 模型服務」，為文字模型選擇支援工具呼叫的方式。"],
  "使用本地代理的请求未能完成，请确认代理已启动，并在设置的「本地代理」中测试连接。": ["The local proxy request failed. Check that the proxy is running, then test the connection in Settings → Local proxy.", "透過本機代理伺服器傳送的請求失敗。請確認代理伺服器已啟動，再到「設定 → 本機代理伺服器」測試連線。"],
  "无法连接所选渠道，请检查网络与渠道地址；如果服务不允许网页直接访问，可在设置中配置本地代理后重试。": ["Couldn’t connect to the selected channel. Check your network connection and the channel URL. If the service blocks direct browser access, set up a local proxy in Settings and try again.", "無法連上所選的模型服務。請檢查網路連線和服務網址。若服務不允許瀏覽器直接連線，請到「設定 → 本機代理伺服器」完成設定後再試一次。"],
  "上下文压缩未完成，本次发送已停止。原有内容仍保留，请重试压缩后继续。": ["Context compression failed. Your message was not sent. Your conversation is unchanged. Try compressing the context again.", "無法壓縮上下文，訊息未送出。原有對話都已保留，請重新壓縮上下文。"],
  "最近两轮内容需要保留，目前没有更早的内容可以压缩。请新建对话，或选择上下文容量更大的模型。": ["The app keeps the last two turns in full. There are no earlier messages to compress. Start a new conversation or choose a model with a larger context window.", "系統會保留最近兩輪對話的原文，目前沒有更早的訊息可壓縮。請另開新對話，或選擇支援更長上下文的模型。"],
  "参考图暂时无法读取，请重新添加图片后发送。": ["Couldn’t read the reference image. Add it again before sending your message.", "無法讀取參考圖片。請重新加入圖片，再傳送訊息。"],
  "当前模型的调用方式不支持所选思考强度，请选择自动或其他档位。": ["This call method does not support the selected reasoning effort. Choose Auto or another level.", "目前的呼叫方式不支援所選的推理程度。請選擇「自動」或其他等級。"],
  "已停止本次回复，已完成的画布操作会保留。": ["Response stopped. The app kept all completed changes to the canvas.", "已停止回覆，並保留畫布上已完成的變更。"],
  "本次 Agent 运行没有完成，请检查模型与渠道设置后重试。": ["The agent couldn’t finish the task. Check your model and channel settings, then try again.", "Agent 未能完成這次任務。請檢查模型和服務設定後再試一次。"],
  "插件操作未完成，请重试或联系插件作者。": ["The plugin couldn’t complete this action. Try again or contact the plugin author.", "外掛未能完成操作，請再試一次或聯絡外掛作者。"],
});

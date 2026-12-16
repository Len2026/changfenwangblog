# 博客助手 V3

日常写作仍用 `pnpm dev`。总开关在 [assistantConfig.ts](../src/config/assistantConfig.ts)，默认为关闭。此时无需 Python，页面没有助手按钮、划词工具或速览，构建不会更新助手索引。更改配置后请重启开发服务器，静态站要重新构建。

## 单独试用

在单独的 PowerShell 终端临时启用。下面的示例假设两个仓库位于同一父目录，已安装博客依赖。助手需要 Python 3.11 或更新版本及 uv。

```powershell
Set-Location E:\blogs\blog-ai-assistant
uv sync --locked --extra rag
Set-Location ..\changfenwangblog
$env:BLOG_ASSISTANT_ENABLED = "true"
$env:BLOG_ASSISTANT_SUMMARY = "true"
$env:AI_ENABLED = "true"
$env:AI_PROVIDER = "mock"
$env:RETRIEVAL_MODE = "hybrid"
pnpm dev --host 127.0.0.1 --port 4322
```

等助手索引建立后打开 [本机示例文章](http://127.0.0.1:4322/posts/meet-the-langchain-family/)，点击右下角 AI 或按 Alt + /。问「LangGraph 是做什么的？」并点回答里的 [1] 回到原文。用「展开这一节」查看原文、用「重新生成」替换当前回答。手机上可展开底部窗口，向下拖动标题栏关闭。

生成内容为本地模拟。向量由关键词哈希生成，不下载模型。术语对照依赖小型词表，代码分析使用简单的语句匹配。选中正文不会发送选文，点击处理操作才会发送，助手会核对它是否属于当前公开文章。提问仅保留在当前页面内存中。

在测试终端按 Ctrl + C 结束服务，关闭该终端可恢复日常默认值。若已改过源码开关，可在新终端设置 `$env:BLOG_ASSISTANT_ENABLED = "false"` 并重新启动。自行启动的独立 API 需单独停止。

## 选择功能

| 项目 | 环境变量 | 默认值 |
| --- | --- | --- |
| 总开关 | BLOG_ASSISTANT_ENABLED | 关闭 |
| 文前速览 | BLOG_ASSISTANT_SUMMARY | 关闭 |
| 划词操作 | BLOG_ASSISTANT_SELECTION | 开启 |
| 文章关联图 | BLOG_ASSISTANT_GRAPH | 开启 |
| 展开检索过程 | BLOG_ASSISTANT_PROGRESS | 开启 |
| 本机调试入口 | BLOG_ASSISTANT_DEBUG | 关闭 |

各项仅在总开关打开后生效，进程环境变量使用小写字符串 `true` 或 `false`。调试面板还需要在同一个测试终端运行 `$env:DEBUG_ENABLED = "true"`，再启动开发服务器。它只在本机开发时使用，可以对比关键词、模拟向量和混合排序。正式服务没有调试接口。

只想用关键词检索时，可在助手目录使用 `uv sync --locked` 安装基础依赖，博客只设置总开关。助手从公开页面构建索引，跳过草稿和加密页。开发时由 Astro 管理临时 API 和索引，端口为 8766。若未安装助手或服务不可用，窗口可使用公开文章目录。指定 `PUBLIC_BLOG_AI_URL=static` 可强制目录模式。

## 构建与部署

开启助手时，`pnpm build` 会尝试更新同级项目的 `index.json`。若同时开启速览，会在构建目录生成 `api/assistant-summaries.json`。卡片优先展示作者填写的摘要，并明确标出摘录来源。没有同级项目时博客仍可构建。

非本机的静态站默认使用目录模式。全文问答需要另行运行 FastAPI 并配置 `PUBLIC_BLOG_AI_URL` 为 API 根地址或同源代理前缀，不附加 `/chat`。撤回、加密文章后发布前要同步刷新正式索引。模型密钥不能放在博客端。后端配置、索引更新和评测见同级 `blog-ai-assistant/README.md`。

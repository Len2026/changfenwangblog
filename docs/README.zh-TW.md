<img src="./images/1131.png" width = "350" height = "500" alt="Firefly" align=right />
<div align="center">

# 戶目懷南的部落格
> 大模型應用開發 · 學習記錄
>
> ![Node.js >= 22](https://img.shields.io/badge/node.js-%3E%3D22-brightgreen) 
![pnpm >= 11](https://img.shields.io/badge/pnpm-%3E%3D11-blue)
![Astro](https://img.shields.io/badge/Astro-7.3.2-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-blue)
>
> ![GitHub License](https://img.shields.io/github/license/Len2026/changfenwangblog)

</div>


---
📖 README：
[简体中文](../README.md) | **[繁體中文](README.zh-TW.md)** | [English](../README.en.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

🚀 快速指南：
[**🖥️線上站點**](https://blog.lernuo.tech/) 

⚡ 靜態站點生成: 基於 Astro 的超快載入速度和 SEO 優化

🎨 現代化設計: 簡潔美觀的介面，支援自訂主題色

📱 行動友好: 完美的響應式體驗，行動端專項優化

🔧 高度可配置: 大部分功能模組均可透過配置檔案自訂

<img alt="firefly1" src="./images/first.webp" />
<img alt="firefly2" src="./images/second.webp" />

>[!TIP]
>
>這是一個基於 Firefly 主題模板的個人部落格網站，建構於 Astro 框架之上。它具有現代設計、豐富的功能和出色的效能，是分享思想、知識和生活經驗的理想平台。

## ✨ 功能特性

### 核心功能

- [x] **Astro + Tailwind CSS** - 基於現代技術棧的超快靜態站點生成
- [x] **流暢動畫** - Swup 頁面過渡動畫，提供絲滑的瀏覽體驗
- [x] **響應式設計** - 完美適配桌面端、平板和行動裝置
- [x] **全文搜尋** - 基於 Pagefind 的用戶端搜尋，支援文章內容索引

### 個性化
- [x] **文章佈局** - 支援配置（單列）列表、網格（多列/瀑布流）佈局
- [x] **字型管理** - 支援自訂字型，豐富的字型選擇器
- [x] **頁腳配置** - HTML 內容注入，完全自訂
- [x] **亮暗色模式** - 支援亮色/暗色/跟隨系統三種模式
- [x] **導覽列自訂** - Logo、標題、連結全面自訂
- [x] **桌布模式切換** - 橫幅桌布、全屏透明桌布、純色背景
- [x] **主題色自訂** - 360° 色相調節
- [x] **側邊欄按頁顯示** - 本站定製：側邊欄僅在「關於」頁面顯示

### 頁面組件
   
- [x] **留言板** - 支援留言頁面
- [x] **友情連結** - 精美的友情連結展示頁面
- [x] **評論系統** - 整合 Waline 評論系統（服務端自建，見下文）
- [x] **訪問量統計** - 支援呼叫 Waline 自帶的訪問量追蹤

### 內容增強
- [x] **圖片燈箱** - Fancybox 圖片預覽功能
- [x] **浮動目錄** - 動態顯示文章目錄，支援錨點跳轉，在側邊欄目錄隱藏後顯示
- [x] **側邊欄目錄** - 動態顯示文章目錄，支援錨點跳轉
- [x] **增強程式碼區塊** - 基於 Expressive Code，支援程式碼摺疊、行號、語言標識
- [x] **數學公式支援** - KaTeX 渲染引擎，支援行內和區塊級公式
- [x] **Markdown 擴充** - 更多的 Markdown 擴充語法

### SEO
- [x] **SEO 優化** - 完整的 meta 標籤和結構化資料
- [x] **RSS 訂閱** - 自動生成 RSS Feed
- [x] **站點地圖** - 自動生成 XML Sitemap，支援頁面過濾配置

## 🚀 快速開始

### 環境要求

- Node.js ≥ 22
- pnpm ≥ 11

### 本地開發部署

1. **複製倉庫：**
   ```bash
   git clone https://github.com/Len2026/changfenwangblog.git
   cd changfenwangblog
   ```

2. **安裝依賴：**
   ```bash
   # 如果沒有安裝 pnpm，先安裝
   npm install -g pnpm
   
   # 安裝專案依賴
   pnpm install
   ```

3. **配置部落格：**
   - 編輯 `src/config/` 目錄下的配置檔案自訂部落格設定

4. **啟動開發伺服器：**
   ```bash
   pnpm dev
   ```
   部落格將在 `http://localhost:4321` 可用

### 平台託管部署
本站部署於 **Cloudflare Pages**，與 GitHub 倉庫關聯，推送 `master` 分支後自動建構上線。

   框架預設： `Astro`

   根目錄： `./`

   輸出目錄： `dist`

   建構命令： `pnpm run build`

   安裝命令： `pnpm install`

   環境變數： `NODE_VERSION=22`

評論系統（Waline）獨立部署：服務端運行於 Render（官方 Docker 鏡像），資料庫為 Neon PostgreSQL，透過 `src/config/commentConfig.ts` 中的 `serverURL` 與本站對接。

## 📖 配置說明

### 設定網站語言

要設定部落格的預設語言，請編輯 `src/config/siteConfig.ts` 檔案：

```typescript
// 定義站點語言
const SITE_LANG = "zh_CN";
```

**支援的語言代碼：**
- `zh_CN` - 簡體中文
- `en` - 英文

### 配置檔案結構

```
src/
├── config/
│   ├── index.ts              # 配置索引檔案
│   ├── siteConfig.ts         # 站點基礎配置
│   ├── backgroundWallpaper.ts # 背景桌布配置
│   ├── profileConfig.ts      # 使用者資料配置
│   ├── commentConfig.ts      # 評論系統配置
│   ├── announcementConfig.ts # 公告配置
│   ├── licenseConfig.ts      # 授權配置
│   ├── FooterConfig.html     # 頁腳自訂內容
│   ├── expressiveCodeConfig.ts # 程式碼高亮配置
│   ├── sakuraConfig.ts       # 櫻花特效配置
│   ├── fontConfig.ts         # 字型配置
│   ├── sidebarConfig.ts      # 側邊欄佈局配置
│   ├── navBarConfig.ts       # 導覽列配置
│   ├── musicConfig.ts        # 音樂播放器配置
│   ├── pioConfig.ts          # 看板娘配置
│   ├── friendsConfig.ts      # 友鏈配置
│   ├── sponsorConfig.ts      # 贊助配置
│   └── coverImageConfig.ts   # 文章封面圖配置
```

## ⚙️ 文章 Frontmatter

```yaml
---
title: My First Blog Post
published: 2023-09-09
description: This is the first post of my new Astro blog.
image: ./cover.jpg  # 或使用 "api" 來啟用隨機封面圖
tags: [Foo, Bar]
category: Front-end
draft: false
lang: zh-CN      # 僅當文章語言與 `siteConfig.ts` 中的網站語言不同時需要設定
pinned: false    # 置頂
comment: true    # 是否允許評論
---
```

## 🧩 Markdown 擴充語法

除了 Astro 預設支援的 [GitHub Flavored Markdown](https://github.github.com/gfm/) 之外，還包含了一些額外的 Markdown 功能：

- 提醒區塊（Admonitions） - 支援 GitHub、Obsidian、VitePress 三種風格主題配置
- GitHub 倉庫卡片
- 基於 Expressive Code 的增強程式碼區塊

## 🧞 指令

下列指令均需要在專案根目錄執行：

| Command                    | Action                                              |
|:---------------------------|:----------------------------------------------------|
| `pnpm install`             | 安裝依賴                               |
| `pnpm dev`                 | 在 `localhost:4321` 啟動本地開發伺服器        |
| `pnpm build`               | 建構網站至 `./dist/`            |
| `pnpm preview`             | 本地預覽已建構的網站        |
| `pnpm check`               | 檢查程式碼中的錯誤                 |
| `pnpm format`              | 使用 Biome 格式化您的程式碼                        |
| `pnpm new-post <filename>` | 建立新文章                                   |
| `pnpm astro ...`           | 執行 `astro add`、`astro check` 等指令    |
| `pnpm astro --help`        | 顯示 Astro CLI 說明                        |

## 🙏 致謝

本部落格基於 [Firefly](https://github.com/CuteLeaf/Firefly) 主題模板，該模板建構於 [Astro](https://astro.build) 框架和 [Tailwind CSS](https://tailwindcss.com) 之上。

### 技術棧

- [Astro](https://astro.build) 
- [Tailwind CSS](https://tailwindcss.com) 
- [Iconify](https://iconify.design)

## 📝 授權協議

本專案遵循 [MIT license](https://mit-license.org/) 開源協議，詳細查看 [LICENSE](../LICENSE) 檔案

最初基於 [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)，該專案是從 [saicaca/fuwari](https://github.com/saicaca/fuwari) fork 而來。感謝所有原始貢獻者的寶貴工作。

**版權聲明：**
- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)
- Copyright (c) 2026 [户目怀南](https://blog.lernuo.tech) - 個人部落格

根據 MIT 開源協議，你可以自由使用、修改、分發程式碼，但需保留上述版權聲明。

<img src="./images/1131.png" width = "350" height = "500" alt="Firefly" align=right />
<div align="center">

# 户目怀南のブログ
> LLM アプリケーション開発 · 学習記録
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
[简体中文](../README.md) | [繁體中文](README.zh-TW.md) | [English](../README.en.md) | **[日本語](README.ja.md)** | [한국어](README.ko.md)

🚀 クイックガイド：
[**🖥️公開サイト**](https://blog.lernuo.tech/) 

⚡ 静的サイト生成: Astro による超高速な読み込みと SEO 最適化

🎨 モダンなデザイン: シンプルで美しい UI、カスタムテーマカラー対応

📱 モバイルフレンドリー: 完璧なレスポンシブ体験、モバイル専用最適化

🔧 高いカスタマイズ性: ほとんどの機能モジュールを設定ファイルでカスタマイズ可能

<img alt="firefly1" src="./images/first.webp" />
<img alt="firefly2" src="./images/second.webp" />

>[!TIP]
>
>Firefly テーマテンプレートをベースに、Astro フレームワークで構築した個人ブログサイトです。モダンなデザイン、豊富な機能、優れたパフォーマンスを備え、思想・知識・生活の経験を共有するのに理想的なプラットフォームです。

## ✨ 機能

### コア機能

- [x] **Astro + Tailwind CSS** - モダンな技術スタックによる超高速な静的サイト生成
- [x] **スムーズなアニメーション** - Swup によるページ遷移アニメーションで滑らかな閲覧体験
- [x] **レスポンシブデザイン** - デスクトップ、タブレット、モバイルに完璧に対応
- [x] **全文検索** - Pagefind ベースのクライアントサイド検索、記事内容のインデックス対応

### パーソナライズ
- [x] **記事レイアウト** - （1カラム）リスト、グリッド（複数カラム/メイソンリー）レイアウトを設定可能
- [x] **フォント管理** - カスタムフォント対応、豊富なフォントピッカー
- [x] **フッター設定** - HTML コンテンツの注入、完全カスタマイズ可能
- [x] **ライト/ダークモード** - ライト、ダーク、システム連動の3モード対応
- [x] **ナビバーカスタマイズ** - ロゴ、タイトル、リンクを全面カスタマイズ可能
- [x] **壁紙モード切替** - バナー壁紙、全画面透過壁紙、単色背景
- [x] **テーマカラーカスタマイズ** - 360° の色相調整
- [x] **ページ別サイドバー** - 本サイトのカスタマイズ：サイドバーは「About」ページでのみ表示

### ページコンポーネント
   
- [x] **ゲストブック** - ゲストブックページ対応
- [x] **フレンドリンク** - 美しく表示されるフレンドリンクページ
- [x] **コメントシステム** - Waline コメントシステムを統合（サーバーは自前構築、下記参照）
- [x] **アクセス統計** - Waline 標準のアクセス数追跡に対応

### コンテンツ強化
- [x] **画像ライトボックス** - Fancybox による画像プレビュー
- [x] **フローティング目次** - アンカージャンプ対応の動的目次、サイドバー目次が非表示のときに表示
- [x] **サイドバー目次** - アンカージャンプ対応の動的目次
- [x] **強化コードブロック** - Expressive Code ベース、コードの折りたたみ、行番号、言語ラベル対応
- [x] **数式サポート** - KaTeX レンダリングエンジン、インライン数式とブロック数式に対応
- [x] **Markdown 拡張** - さらなる拡張 Markdown 記法

### SEO
- [x] **SEO 最適化** - 完全な meta タグと構造化データ
- [x] **RSS 購読** - RSS フィードを自動生成
- [x] **サイトマップ** - XML サイトマップを自動生成、ページフィルタ設定対応

## 🚀 はじめに

### 動作環境

- Node.js ≥ 22
- pnpm ≥ 11

### ローカル開発・デプロイ

1. **リポジトリをクローン：**
   ```bash
   git clone https://github.com/Len2026/changfenwangblog.git
   cd changfenwangblog
   ```

2. **依存関係をインストール：**
   ```bash
   # pnpm が未インストールの場合は先にインストール
   npm install -g pnpm
   
   # プロジェクトの依存関係をインストール
   pnpm install
   ```

3. **ブログを設定：**
   - `src/config/` ディレクトリ内の設定ファイルを編集してブログをカスタマイズ

4. **開発サーバーを起動：**
   ```bash
   pnpm dev
   ```
   ブログは `http://localhost:4321` で利用できます

### ホスティングへのデプロイ
本サイトは **Cloudflare Pages** にデプロイされ、GitHub リポジトリと連携しています。`master` ブランチへプッシュすると自動でビルド・公開されます。

   フレームワークプリセット： `Astro`

   ルートディレクトリ： `./`

   出力ディレクトリ： `dist`

   ビルドコマンド： `pnpm run build`

   インストールコマンド： `pnpm install`

   環境変数： `NODE_VERSION=22`

コメントシステム（Waline）は独立してデプロイされています：サーバーは Render（公式 Docker イメージ）で動作し、データベースは Neon PostgreSQL です。`src/config/commentConfig.ts` の `serverURL` を通じて本サイトと接続しています。

## 📖 設定について

### サイト言語の設定

ブログのデフォルト言語を設定するには、`src/config/siteConfig.ts` ファイルを編集します：

```typescript
// サイト言語を定義
const SITE_LANG = "zh_CN";
```

**対応言語コード：**
- `zh_CN` - 簡体字中国語
- `en` - 英語

### 設定ファイル構成

```
src/
├── config/
│   ├── index.ts              # 設定インデックスファイル
│   ├── siteConfig.ts         # サイト基本設定
│   ├── backgroundWallpaper.ts # 背景壁紙設定
│   ├── profileConfig.ts      # ユーザープロフィール設定
│   ├── commentConfig.ts      # コメントシステム設定
│   ├── announcementConfig.ts # お知らせ設定
│   ├── licenseConfig.ts      # ライセンス設定
│   ├── FooterConfig.html     # フッターカスタム内容
│   ├── expressiveCodeConfig.ts # コードハイライト設定
│   ├── sakuraConfig.ts       # 桜エフェクト設定
│   ├── fontConfig.ts         # フォント設定
│   ├── sidebarConfig.ts      # サイドバーレイアウト設定
│   ├── navBarConfig.ts       # ナビバー設定
│   ├── musicConfig.ts        # 音楽プレイヤー設定
│   ├── pioConfig.ts          # 看板娘（マスコット）設定
│   ├── friendsConfig.ts      # フレンドリンク設定
│   ├── sponsorConfig.ts      # スポンサー設定
│   └── coverImageConfig.ts   # 記事カバー画像設定
```

## ⚙️ 記事の Frontmatter

```yaml
---
title: My First Blog Post
published: 2023-09-09
description: This is the first post of my new Astro blog.
image: ./cover.jpg  # または "api" を使ってランダムカバー画像を有効化
tags: [Foo, Bar]
category: Front-end
draft: false
lang: zh-CN      # 記事の言語が `siteConfig.ts` のサイト言語と異なる場合のみ設定
pinned: false    # トップに固定
comment: true    # コメントを許可するか
---
```

## 🧩 Markdown 拡張記法

Astro がデフォルトで対応する [GitHub Flavored Markdown](https://github.github.com/gfm/) に加え、いくつかの追加 Markdown 機能が含まれています：

- Admonitions（注意ブロック） - GitHub、Obsidian、VitePress の3スタイルのテーマ設定に対応
- GitHub リポジトリカード
- Expressive Code ベースの強化コードブロック

## 🧞 コマンド

以下のコマンドはすべてプロジェクトのルートディレクトリで実行します：

| Command                    | Action                                              |
|:---------------------------|:----------------------------------------------------|
| `pnpm install`             | 依存関係をインストール                               |
| `pnpm dev`                 | `localhost:4321` でローカル開発サーバーを起動        |
| `pnpm build`               | サイトを `./dist/` にビルド            |
| `pnpm preview`             | ビルド済みサイトをローカルでプレビュー        |
| `pnpm check`               | コードのエラーをチェック                 |
| `pnpm format`              | Biome でコードをフォーマット                        |
| `pnpm new-post <filename>` | 新しい記事を作成                                   |
| `pnpm astro ...`           | `astro add`、`astro check` などのコマンドを実行    |
| `pnpm astro --help`        | Astro CLI のヘルプを表示                        |

## 🙏 謝辞

本ブログは [Firefly](https://github.com/CuteLeaf/Firefly) テーマテンプレートをベースとしており、このテンプレートは [Astro](https://astro.build) フレームワークと [Tailwind CSS](https://tailwindcss.com) の上に構築されています。

### 技術スタック

- [Astro](https://astro.build) 
- [Tailwind CSS](https://tailwindcss.com) 
- [Iconify](https://iconify.design)

## 📝 ライセンス

本プロジェクトは [MIT license](https://mit-license.org/) のもとで公開されています。詳細は [LICENSE](../LICENSE) ファイルをご覧ください。

もともと [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) をベースとしており、このプロジェクトは [saicaca/fuwari](https://github.com/saicaca/fuwari) からのフォークです。すべての原作者の貴重な仕事に感謝します。

**著作権表示：**
- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)
- Copyright (c) 2026 [户目怀南](https://blog.lernuo.tech) - 個人ブログ

MIT ライセンスのもと、コードは自由に使用、改変、配布できますが、上記の著作権表示を保持してください。

<img src="./docs/images/1131.png" width = "350" height = "500" alt="Firefly" align=right />
<div align="center">

# Hu Mu Huai Nan's Blog
> LLM Application Development · Learning Notes
>
> ![Node.js >= 22](https://img.shields.io/badge/node.js-%3E%3D22-brightgreen) 
![pnpm >= 11](https://img.shields.io/badge/pnpm-%3E%3D11-blue)
![Astro](https://img.shields.io/badge/Astro-7.3.2-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-blue)
>
> ![GitHub License](https://img.shields.io/github/license/Len2026/changfenwangblog)

</div>


---
📖 README:
[简体中文](README.md) | [繁體中文](docs/README.zh-TW.md) | **[English](README.en.md)** | [日本語](docs/README.ja.md) | [한국어](docs/README.ko.md)

🚀 Quick Guide:
[**🖥️ Live Site**](https://blog.lernuo.tech/) 

⚡ Static Site Generation: Blazing-fast loading speeds and SEO optimization powered by Astro

🎨 Modern Design: A clean, beautiful interface with customizable theme colors

📱 Mobile Friendly: A perfect responsive experience, specially optimized for mobile

🔧 Highly Configurable: Most feature modules can be customized through configuration files

<img alt="firefly1" src="./docs/images/first.webp" />
<img alt="firefly2" src="./docs/images/second.webp" />

>[!TIP]
>
>A personal blog website based on the Firefly theme template, built on the Astro framework. With its modern design, rich features and excellent performance, it is an ideal platform for sharing thoughts, knowledge and life experiences.

## ✨ Features

### Core Features

- [x] **Astro + Tailwind CSS** - Ultra-fast static site generation on a modern tech stack
- [x] **Smooth Animations** - Swup page transition animations for a silky browsing experience
- [x] **Responsive Design** - Perfectly adapts to desktop, tablet and mobile devices
- [x] **Full-Text Search** - Pagefind-based client-side search with post content indexing

### Personalization
- [x] **Post Layouts** - Configurable (single-column) list and grid (multi-column / masonry) layouts
- [x] **Font Management** - Custom fonts with a rich font picker
- [x] **Footer Configuration** - HTML content injection, fully customizable
- [x] **Light / Dark Mode** - Supports light, dark and follow-system modes
- [x] **Navbar Customization** - Logo, title and links fully customizable
- [x] **Wallpaper Modes** - Banner wallpaper, fullscreen transparent wallpaper, solid-color background
- [x] **Theme Color Customization** - 360° hue adjustment
- [x] **Per-Page Sidebar** - Site customization: the sidebar is shown only on the "About" page

### Page Components
   
- [x] **Guestbook** - A dedicated guestbook page
- [x] **Friend Links** - A beautifully presented friend links page
- [x] **Comment System** - Integrated Waline comment system (self-hosted server, see below)
- [x] **Visit Statistics** - Supports Waline's built-in visit tracking

### Content Enhancements
- [x] **Image Lightbox** - Fancybox image preview
- [x] **Floating Table of Contents** - Dynamically shown post TOC with anchor jumps, displayed when the sidebar TOC is hidden
- [x] **Sidebar Table of Contents** - Dynamically generated post TOC with anchor jumps
- [x] **Enhanced Code Blocks** - Based on Expressive Code, with code folding, line numbers and language labels
- [x] **Math Formula Support** - KaTeX rendering engine for inline and block formulas
- [x] **Markdown Extensions** - More extended Markdown syntax

### SEO
- [x] **SEO Optimization** - Complete meta tags and structured data
- [x] **RSS Feed** - Automatically generated RSS feed
- [x] **Sitemap** - Automatically generated XML sitemap with page filtering configuration

## 🚀 Getting Started

### Requirements

- Node.js ≥ 22
- pnpm ≥ 11

### Local Development & Deployment

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Len2026/changfenwangblog.git
   cd changfenwangblog
   ```

2. **Install dependencies:**
   ```bash
   # If pnpm is not installed, install it first
   npm install -g pnpm
   
   # Install project dependencies
   pnpm install
   ```

3. **Configure the blog:**
   - Edit the configuration files under `src/config/` to customize your blog settings

4. **Start the development server:**
   ```bash
   pnpm dev
   ```
   The blog will be available at `http://localhost:4321`

### Hosted Deployment
This site is deployed on **Cloudflare Pages**, linked to the GitHub repository; pushing to the `master` branch automatically builds and publishes it.

   Framework preset: `Astro`

   Root directory: `./`

   Output directory: `dist`

   Build command: `pnpm run build`

   Install command: `pnpm install`

   Environment variable: `NODE_VERSION=22`

The comment system (Waline) is deployed independently: the server runs on Render (official Docker image) with a Neon PostgreSQL database, connected to this site through the `serverURL` in `src/config/commentConfig.ts`.

## 📖 Configuration

### Setting the Site Language

To set the blog's default language, edit `src/config/siteConfig.ts`:

```typescript
// Define the site language
const SITE_LANG = "zh_CN";
```

**Supported language codes:**
- `zh_CN` - Simplified Chinese
- `en` - English

### Configuration File Structure

```
src/
├── config/
│   ├── index.ts              # Configuration index file
│   ├── siteConfig.ts         # Basic site configuration
│   ├── backgroundWallpaper.ts # Background wallpaper configuration
│   ├── profileConfig.ts      # User profile configuration
│   ├── commentConfig.ts      # Comment system configuration
│   ├── announcementConfig.ts # Announcement configuration
│   ├── licenseConfig.ts      # License configuration
│   ├── FooterConfig.html     # Custom footer content
│   ├── expressiveCodeConfig.ts # Code highlighting configuration
│   ├── sakuraConfig.ts       # Sakura effect configuration
│   ├── fontConfig.ts         # Font configuration
│   ├── sidebarConfig.ts      # Sidebar layout configuration
│   ├── navBarConfig.ts       # Navbar configuration
│   ├── musicConfig.ts        # Music player configuration
│   ├── pioConfig.ts          # Mascot (Live2D) configuration
│   ├── friendsConfig.ts      # Friend links configuration
│   ├── sponsorConfig.ts      # Sponsor configuration
│   └── coverImageConfig.ts   # Post cover image configuration
```

## ⚙️ Post Frontmatter

```yaml
---
title: My First Blog Post
published: 2023-09-09
description: This is the first post of my new Astro blog.
image: ./cover.jpg  # Or use "api" to enable a random cover image
tags: [Foo, Bar]
category: Front-end
draft: false
lang: zh-CN      # Only needed when the post language differs from the site language in `siteConfig.ts`
pinned: false    # Pin to top
comment: true    # Allow comments
---
```

## 🧩 Markdown Extensions

In addition to the [GitHub Flavored Markdown](https://github.github.com/gfm/) supported by Astro by default, several extra Markdown features are included:

- Admonitions - Theme configuration in GitHub, Obsidian and VitePress styles
- GitHub repository cards
- Enhanced code blocks based on Expressive Code

## 🧞 Commands

All commands are run from the project root:

| Command                    | Action                                              |
|:---------------------------|:----------------------------------------------------|
| `pnpm install`             | Install dependencies                               |
| `pnpm dev`                 | Start the local dev server at `localhost:4321`        |
| `pnpm build`               | Build the site to `./dist/`            |
| `pnpm preview`             | Preview the built site locally        |
| `pnpm check`               | Check the code for errors                 |
| `pnpm format`              | Format your code with Biome                        |
| `pnpm new-post <filename>` | Create a new post                                   |
| `pnpm astro ...`           | Run commands such as `astro add`, `astro check`    |
| `pnpm astro --help`        | Show Astro CLI help                        |

## 🙏 Acknowledgements

This blog is based on the [Firefly](https://github.com/CuteLeaf/Firefly) theme template, which is built on the [Astro](https://astro.build) framework and [Tailwind CSS](https://tailwindcss.com).

### Tech Stack

- [Astro](https://astro.build) 
- [Tailwind CSS](https://tailwindcss.com) 
- [Iconify](https://iconify.design)

## 📝 License

This project is open-sourced under the [MIT license](https://mit-license.org/); see the [LICENSE](./LICENSE) file for details.

Originally based on [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly), which was forked from [saicaca/fuwari](https://github.com/saicaca/fuwari). Thanks to all the original contributors for their valuable work.

**Copyright:**
- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)
- Copyright (c) 2026 [户目怀南](https://blog.lernuo.tech) - Personal blog

Under the MIT license, you are free to use, modify and distribute the code, provided the copyright notices above are retained.

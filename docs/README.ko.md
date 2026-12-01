<img src="./images/1131.png" width = "350" height = "500" alt="Firefly" align=right />
<div align="center">

# 户目怀南의 블로그
> LLM 애플리케이션 개발 · 학습 기록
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
[简体中文](../README.md) | [繁體中文](README.zh-TW.md) | [English](../README.en.md) | [日本語](README.ja.md) | **[한국어](README.ko.md)**

🚀 빠른 가이드:
[**🖥️라이브 사이트**](https://blog.lernuo.tech/) 

⚡ 정적 사이트 생성: Astro 기반의 초고속 로딩 속도와 SEO 최적화

🎨 현대적인 디자인: 깔끔하고 아름다운 인터페이스, 사용자 정의 테마 색상 지원

📱 모바일 친화적: 완벽한 반응형 경험, 모바일 전용 최적화

🔧 높은 설정 자유도: 대부분의 기능 모듈을 설정 파일로 사용자 정의 가능

<img alt="firefly1" src="./images/first.webp" />
<img alt="firefly2" src="./images/second.webp" />

>[!TIP]
>
>Firefly 테마 템플릿을 기반으로 Astro 프레임워크 위에 구축된 개인 블로그 웹사이트입니다. 현대적인 디자인, 풍부한 기능, 뛰어난 성능을 갖추어 생각, 지식, 삶의 경험을 공유하기에 이상적인 플랫폼입니다.

## ✨ 기능

### 핵심 기능

- [x] **Astro + Tailwind CSS** - 현대적인 기술 스택 기반의 초고속 정적 사이트 생성
- [x] **부드러운 애니메이션** - Swup 페이지 전환 애니메이션으로 매끄러운 탐색 경험 제공
- [x] **반응형 디자인** - 데스크톱, 태블릿, 모바일 기기에 완벽 대응
- [x] **전문 검색** - Pagefind 기반 클라이언트 측 검색, 글 내용 인덱싱 지원

### 개인화
- [x] **글 레이아웃** - (단일 열) 목록, 그리드(다열/메이슨리) 레이아웃 설정 지원
- [x] **글꼴 관리** - 사용자 정의 글꼴 지원, 풍부한 글꼴 선택기
- [x] **푸터 설정** - HTML 콘텐츠 주입, 완전한 사용자 정의
- [x] **라이트/다크 모드** - 라이트, 다크, 시스템 연동 세 가지 모드 지원
- [x] **내비게이션 바 사용자 정의** - 로고, 제목, 링크 전면 사용자 정의
- [x] **배경화면 모드 전환** - 배너 배경화면, 전체 화면 투명 배경화면, 단색 배경
- [x] **테마 색상 사용자 정의** - 360° 색상 조정
- [x] **페이지별 사이드바** - 본 사이트 맞춤 설정: 사이드바는 '소개' 페이지에서만 표시

### 페이지 컴포넌트
   
- [x] **방명록** - 방명록 페이지 지원
- [x] **우정 링크** - 아름다운 우정 링크 표시 페이지
- [x] **댓글 시스템** - Waline 댓글 시스템 통합(서버 자체 구축, 아래 참조)
- [x] **방문 통계** - Waline 내장 방문 추적 지원

### 콘텐츠 강화
- [x] **이미지 라이트박스** - Fancybox 이미지 미리보기 기능
- [x] **플로팅 목차** - 앵커 이동을 지원하는 동적 글 목차, 사이드바 목차가 숨겨진 뒤 표시
- [x] **사이드바 목차** - 앵커 이동을 지원하는 동적 글 목차
- [x] **강화된 코드 블록** - Expressive Code 기반, 코드 접기, 줄 번호, 언어 표시 지원
- [x] **수식 지원** - KaTeX 렌더링 엔진, 인라인 및 블록 수식 지원
- [x] **Markdown 확장** - 더 많은 Markdown 확장 문법

### SEO
- [x] **SEO 최적화** - 완전한 meta 태그와 구조화 데이터
- [x] **RSS 구독** - RSS 피드 자동 생성
- [x] **사이트맵** - XML 사이트맵 자동 생성, 페이지 필터 설정 지원

## 🚀 시작하기

### 환경 요구 사항

- Node.js ≥ 22
- pnpm ≥ 11

### 로컬 개발 및 배포

1. **저장소 클론:**
   ```bash
   git clone https://github.com/Len2026/changfenwangblog.git
   cd changfenwangblog
   ```

2. **의존성 설치:**
   ```bash
   # pnpm이 설치되어 있지 않으면 먼저 설치
   npm install -g pnpm
   
   # 프로젝트 의존성 설치
   pnpm install
   ```

3. **블로그 설정:**
   - `src/config/` 디렉터리의 설정 파일을 편집해 블로그 설정 사용자 정의

4. **개발 서버 시작:**
   ```bash
   pnpm dev
   ```
   블로그는 `http://localhost:4321` 에서 사용할 수 있습니다

### 플랫폼 호스팅 배포
본 사이트는 **Cloudflare Pages** 에 배포되며 GitHub 저장소와 연결되어 있어, `master` 브랜치에 푸시하면 자동으로 빌드되어 게시됩니다.

   프레임워크 프리셋: `Astro`

   루트 디렉터리: `./`

   출력 디렉터리: `dist`

   빌드 명령: `pnpm run build`

   설치 명령: `pnpm install`

   환경 변수: `NODE_VERSION=22`

댓글 시스템(Waline)은 독립적으로 배포됩니다. 서버는 Render(공식 Docker 이미지)에서 실행되고 데이터베이스는 Neon PostgreSQL이며, `src/config/commentConfig.ts` 의 `serverURL` 을 통해 본 사이트와 연결됩니다.

## 📖 설정 설명

### 사이트 언어 설정

블로그의 기본 언어를 설정하려면 `src/config/siteConfig.ts` 파일을 편집하세요:

```typescript
// 사이트 언어 정의
const SITE_LANG = "zh_CN";
```

**지원되는 언어 코드:**
- `zh_CN` - 중국어 간체
- `en` - 영어

### 설정 파일 구조

```
src/
├── config/
│   ├── index.ts              # 설정 인덱스 파일
│   ├── siteConfig.ts         # 사이트 기본 설정
│   ├── backgroundWallpaper.ts # 배경화면 설정
│   ├── profileConfig.ts      # 사용자 프로필 설정
│   ├── commentConfig.ts      # 댓글 시스템 설정
│   ├── announcementConfig.ts # 공지 설정
│   ├── licenseConfig.ts      # 라이선스 설정
│   ├── FooterConfig.html     # 푸터 사용자 정의 콘텐츠
│   ├── expressiveCodeConfig.ts # 코드 하이라이트 설정
│   ├── sakuraConfig.ts       # 사쿠라 효과 설정
│   ├── fontConfig.ts         # 글꼴 설정
│   ├── sidebarConfig.ts      # 사이드바 레이아웃 설정
│   ├── navBarConfig.ts       # 내비게이션 바 설정
│   ├── musicConfig.ts        # 음악 플레이어 설정
│   ├── pioConfig.ts          # 마스코트 설정
│   ├── friendsConfig.ts      # 우정 링크 설정
│   ├── sponsorConfig.ts      # 후원 설정
│   └── coverImageConfig.ts   # 글 커버 이미지 설정
```

## ⚙️ 글 Frontmatter

```yaml
---
title: My First Blog Post
published: 2023-09-09
description: This is the first post of my new Astro blog.
image: ./cover.jpg  # 또는 "api"를 사용해 랜덤 커버 이미지 활성화
tags: [Foo, Bar]
category: Front-end
draft: false
lang: zh-CN      # 글 언어가 `siteConfig.ts`의 사이트 언어와 다를 때만 설정
pinned: false    # 상단 고정
comment: true    # 댓글 허용 여부
---
```

## 🧩 Markdown 확장 문법

Astro가 기본으로 지원하는 [GitHub Flavored Markdown](https://github.github.com/gfm/) 외에도 몇 가지 추가 Markdown 기능이 포함되어 있습니다:

- 알림 블록(Admonitions) - GitHub, Obsidian, VitePress 세 가지 스타일 테마 설정 지원
- GitHub 저장소 카드
- Expressive Code 기반 강화 코드 블록

## 🧞 명령어

아래 명령어는 모두 프로젝트 루트 디렉터리에서 실행해야 합니다:

| Command                    | Action                                              |
|:---------------------------|:----------------------------------------------------|
| `pnpm install`             | 의존성 설치                               |
| `pnpm dev`                 | `localhost:4321` 에서 로컬 개발 서버 시작        |
| `pnpm build`               | 사이트를 `./dist/` 로 빌드            |
| `pnpm preview`             | 빌드된 사이트를 로컬에서 미리보기        |
| `pnpm check`               | 코드 오류 검사                 |
| `pnpm format`              | Biome으로 코드 포맷                        |
| `pnpm new-post <filename>` | 새 글 작성                                   |
| `pnpm astro ...`           | `astro add`, `astro check` 등의 명령 실행    |
| `pnpm astro --help`        | Astro CLI 도움말 표시                        |

## 🙏 감사의 말

본 블로그는 [Firefly](https://github.com/CuteLeaf/Firefly) 테마 템플릿을 기반으로 하며, 이 템플릿은 [Astro](https://astro.build) 프레임워크와 [Tailwind CSS](https://tailwindcss.com) 위에 구축되었습니다.

### 기술 스택

- [Astro](https://astro.build) 
- [Tailwind CSS](https://tailwindcss.com) 
- [Iconify](https://iconify.design)

## 📝 라이선스

본 프로젝트는 [MIT license](https://mit-license.org/) 오픈소스 라이선스를 따릅니다. 자세한 내용은 [LICENSE](../LICENSE) 파일을 확인하세요.

원래 [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) 를 기반으로 하며, 이 프로젝트는 [saicaca/fuwari](https://github.com/saicaca/fuwari) 에서 포크되었습니다. 모든 원작자의 소중한 작업에 감사드립니다.

**저작권 표시:**
- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)
- Copyright (c) 2026 [户目怀南](https://blog.lernuo.tech) - 개인 블로그

MIT 라이선스에 따라 코드를 자유롭게 사용, 수정, 배포할 수 있지만, 위의 저작권 표시를 유지해야 합니다.

## Steam × Nintendo eShop × Retro Arcade

Version: 2.0

Project: RetroPixel

Domain: https://retropixel.cc

Goal:

打造一个不像工具站的 GBA 平台。

用户进入首页后应该感觉：

"这是一个专业游戏平台，而不是一个在线模拟器。"

---

# Product Positioning

RetroPixel is NOT:

- Emulator Tool
- ROM Website
- Developer Tool
- Dashboard

RetroPixel IS:

- Retro Gaming Platform
- GBA Discovery Hub
- Retro Game Collection
- Browser Gaming Experience

---

# Design Inspiration

## Primary Reference (70%)

Steam Store

Reference:

https://store.steampowered.com

Use:

- Layout Structure
- Card Density
- Game Discovery Flow
- Content Hierarchy
- Collections

Why:

Steam 已验证最适合游戏平台转化。

---

## Secondary Reference (20%)

Nintendo eShop

Use:

- Typography
- Whitespace
- Premium Feeling
- CTA Design
- Product Presentation

Why:

Nintendo 的页面给人一种：

"这是一款值得体验的游戏"

而不是：

"这是一个功能"

---

## Accent Reference (10%)

Retro Arcade

Keywords:

- Pixel
- Neon
- CRT
- Retro
- Arcade

Use only as decoration.

Avoid:

纯赛博朋克风

避免影响内容可读性。

---

# Visual Direction

目标视觉：

Steam
+
Nintendo
+
Analogue Pocket
+
Retro Arcade

用户感知：

Premium
Gaming
Modern
Retro
Nostalgic

---

# Design Principles

## Principle 1

Games First

永远突出游戏内容。

不要突出功能。

错误：

Upload ROM

正确：

Pokemon Fire Red
Mario Kart
Metroid Fusion

---

## Principle 2

Cover Art Dominates

游戏封面永远是主角。

封面尺寸：

3:4

占据视觉焦点。

---

## Principle 3

Content Discovery

用户进入网站应该不断发现游戏。

类似：

Steam

Netflix

Nintendo eShop

---

## Principle 4

Minimal Retro

复古元素只占：

10%

不要做成：

1998年网页

不要：

- 像素字体全站
- 彩虹霓虹灯
- 花里胡哨动画

---

# Color System

Background

```css
#0B0B0F
```

Surface

```css
#14141A
```

Primary

```css
#7C5CFF
```

Secondary

```css
#00D4FF
```

Accent

```css
#FFB800
```

Success

```css
#00D97E
```

Text Primary

```css
#FFFFFF
```

Text Secondary

```css
#A0A0B3
```

Border

```css
rgba(255,255,255,.08)
```

---

# Typography

Font:

Inter

Fallback:

system-ui

---

Heading

```css
font-weight: 800;
```

Subheading

```css
font-weight: 600;
```

Body

```css
font-weight: 400;
```

---

Avoid:

- Pixel Font
- Retro Font

作为正文。

仅用于 Logo。

---

# Layout Rules

Maximum Width

```css
1440px
```

Content Width

```css
1280px
```

Grid

```css
12 columns
```

Spacing System

```txt
8
16
24
32
48
64
96
```

Only.

---

# Component Library

## Hero Banner

高度：

```css
720px
```

结构：

Background Artwork

↓

Gradient Overlay

↓

Headline

↓

CTA

↓

Featured Game

---

Headline

```txt
Play GBA Games Anywhere
```

Subheadline

```txt
Experience retro gaming instantly in your browser.
```

Primary CTA

```txt
Start Playing
```

Secondary CTA

```txt
Browse Games
```

---

## Game Card

Reference:

Steam Store

Ratio:

```txt
3:4
```

Elements:

- Cover
- Title
- Genre
- Rating
- Play Button

Hover:

```css
translateY(-4px)
scale(1.02)
```

---

Card Style

```css
background: #14141A;
border-radius: 20px;
```

---

## Featured Collection

Reference:

Netflix

Example:

Pokemon Collection

Mario Collection

Zelda Collection

Metroid Collection

Structure:

Large Banner

↓

Horizontal Game List

---

## Continue Playing

用户本地存档检测。

显示：

Recently Played

继续游戏。

类似：

Nintendo Switch Home

---

# Homepage Structure

必须严格遵守。

```txt
Hero Banner
────────────────

Popular Games

────────────────

Continue Playing

────────────────

Pokemon Collection

────────────────

Mario Collection

────────────────

RPG Collection

────────────────

Trending Games

────────────────

Recently Added

────────────────

How It Works

────────────────

FAQ

────────────────

Footer
```

---

# Game Detail Page

Reference:

Steam Product Page

Structure:

```txt
Hero Cover
────────────────

Play Now CTA

────────────────

Game Information

────────────────

Description

────────────────

Screenshots

────────────────

Controls Guide

────────────────

Features

────────────────

FAQ

────────────────

Related Games
```

---

Rules

Cover 必须占据首屏。

不要：

工具说明优先。

要：

游戏优先。

---

# Game Library

Reference:

Steam Browse

Structure

```txt
Search

Categories

Tags

Sort

Game Grid
```

---

Game Grid

Desktop

```txt
5 columns
```

Tablet

```txt
3 columns
```

Mobile

```txt
2 columns
```

---

# Animation Rules

Hover

```css
200ms ease;
```

Card

```css
translateY(-4px);
```

Button

```css
scale(1.02);
```

Avoid:

- Bounce
- Infinite Glow
- Crazy Motion

---

# SEO Page Design

Programmatic SEO Pages

Example:

```txt
/games/pokemon-fire-red

/games/pokemon-emerald

/games/mother-3
```

Structure

```txt
Hero

Game Info

FAQ

Related Games

Internal Links
```

Requirements:

- SEO Friendly
- Fast Loading
- Mobile Optimized

---

# Codex Global Prompt

Every task starts with:

You are a Senior Product Designer from Nintendo and Steam.

Your job is to design RetroPixel.

RetroPixel is NOT a tool website.

RetroPixel is a premium retro gaming platform.

Visual Direction:

70% Steam Store
20% Nintendo eShop
10% Retro Arcade

Requirements:

- Dark Theme
- Premium Gaming UI
- Beautiful Typography
- Rich Cover Art
- Strong Visual Hierarchy
- Large Hero Banner
- High Conversion CTA
- Production Ready

Avoid:

- Dashboard UI
- Ant Design Style
- Bootstrap Style
- Generic SaaS Layout
- AI Generated Looking UI

Quality Bar:

Dribbble Top Shot
Steam Store
Nintendo eShop

Output:

Production-ready Next.js + Tailwind code.

---

# Codex Page-Level Prompt

Strictly follow RetroPixel Design System 2.0.

Visual References:

1. Steam Store (Layout)
2. Nintendo eShop (Typography)
3. Retro Arcade (Accent)

Do not redesign.

Do not simplify.

Focus on:

- Cover Art
- Discovery
- Engagement
- Play Conversion

Every section should encourage users to click and start playing.

The final result should feel like a modern gaming platform rather than an emulator website.

---

# Final Benchmark

If a user sees RetroPixel for 3 seconds:

Expected impression:

"Steam for GBA Games."

NOT:

"Another emulator website."
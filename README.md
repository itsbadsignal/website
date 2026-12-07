# miguelc.space

Plain HTML in one column, Gruvbox dark: one stylesheet, one script (`prank.js`, the idle
prank), no framework, no trackers. The `.html` files in this repo are what the
browser gets.

## Editing

Content lives in `content/`; `build.mjs` wraps it in the shared head, header
and footer and writes the pages. Plain Node, no packages:

```sh
node build.mjs
```

Commit the source and the generated files together. The server never builds.

| To change | Edit |
| --- | --- |
| menu, front-page quote, site name | `content/site.mjs` |
| about, 404 | `content/pages/<name>.html` |
| the look | `style.css` |

Each page and post starts with a small header, then plain HTML:

```html
<!--
title: Post Title
description: One sentence, used in lists, previews and the feed.
date: 2026-11-20
tags: ctf, pwn
cover: cover.png
-->
<p>The post.</p>
```

## Writing a post

1. Add `content/posts/<slug>.html`. The file name is the URL: `/blog/<slug>/`.
2. Optionally put a link-preview image at `blog/<slug>/cover.png` (1200×627).
   It is only used for LinkedIn/social previews, never shown on the page.
3. Run `node build.mjs`. Blog, tags, front page, RSS and sitemap update.

## Running it locally

```sh
python3 -m http.server 8000
```

## Deploying (Cloudflare Pages)

Framework preset **None**, build command empty, output directory `/`.
`_headers` sets security and cache headers; `_redirects` sends retired
addresses (`/hacking/`, `/contact/`, `/writeups/`, `/dotfiles/`, the old post)
to their replacements; removed pages (`/roadmap/`, `/now/`, `/setup/`, …)
go to the front page, `/dotfiles/` to the GitHub repo.

## Style

Gruvbox dark, the same palette as the dotfiles: background `#282828`, text
`#ebdbb2`, dim `#928374`, accent yellow `#fabd2f` / `#d79921`.
One column, 72 characters wide. One font, IBM Plex Mono
(400, italic, 700), self-hosted under `fonts/` with its licence.

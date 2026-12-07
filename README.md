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

Pages (`about`, `404`) use the same header format as posts, below.

## Writing a post

### 1. Create the file

Add `content/posts/<slug>.html`. The file name is the URL, so keep it short,
lowercase, words joined by hyphens: `content/posts/first-heap-overflow.html`
becomes `/blog/first-heap-overflow/`.

Every `.html` file in `content/posts/` is published on the next build. There
are no drafts: keep unfinished posts somewhere else (e.g. `drafts/`) until
they are ready.

### 2. Write the header

The file must start with this block, exactly as shown: `<!--` on the first
line, one `key: value` per line, `-->` on its own line.

```html
<!--
title: My First Heap Overflow
description: One sentence, used under the title, in lists and in the feed.
date: 2026-12-07
tags: pwn, heap
cover: cover.png
-->
```

| Key | Required | Notes |
| --- | --- | --- |
| `title` | yes | Shown as the post title and in every list. |
| `description` | yes | One sentence. Shown under the title, in RSS and link previews. |
| `date` | yes | `YYYY-MM-DD`. Posts are sorted newest first by this. |
| `tags` | no | Comma-separated, lowercase, hyphens for spaces (`vulnerability-research`). Each tag gets a `/tags/<tag>/` page. |
| `cover` | no | Link-preview image only (LinkedIn etc.), never shown on the page. See step 4. |

Save the file with LF line endings, not CRLF. The header parser expects `\n`,
and a file saved with Windows line endings will make the build fail.

### 3. Write the body

Plain HTML after the header. What is styled:

```html
<p>A paragraph. <a href="https://example.com">A link</a>. <code>inline code</code>.</p>

<h2>A section</h2>
<h3>A subsection</h3>

<pre><code>$ gdb ./vuln
(gdb) run $(python3 -c 'print("A" * 72)')</code></pre>

<blockquote>A quote.</blockquote>

<ul>
  <li>A list item</li>
</ul>

<table>
  <tr><th>key</th><td>value</td></tr>
</table>
```

Inside `<pre>` and `<code>`, escape `<` as `&lt;`, `>` as `&gt;` and `&` as
`&amp;`, otherwise the browser reads them as tags. Start sections at `<h2>`;
the `<h1>` is the post title. No images in the body: the site has none.

### 4. Optional: link-preview image

Put a 1200×627 PNG at `blog/<slug>/cover.png` and add `cover: cover.png` to
the header. It becomes the `og:image` LinkedIn and others show when the link is
shared. Without it, the site-wide `og.png` is used.

### 5. Build, check, publish

```sh
node build.mjs                  # prints "built N post(s), N tag(s)"
python3 -m http.server 8000     # check http://localhost:8000/blog/<slug>/
git add -A
git commit -m "Post: My First Heap Overflow"
git push origin main            # Cloudflare Pages deploys main
```

The build updates the post page, `/blog/`, the tag pages, the front page,
`rss.xml` and `sitemap.xml`. Commit all of it together with the source.

### Renaming or deleting a post

The build writes files but never deletes them. After renaming or removing a
post (or dropping its last use of a tag):

1. Delete the old `blog/<old-slug>/` folder, and `tags/<tag>/` if no post
   uses that tag any more.
2. Add a line to `_redirects` so old links keep working:
   `/blog/<old-slug>/ /blog/<new-slug>/ 301` (or `/blog/` if it is gone).
3. Run `node build.mjs` and commit.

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
One column, 96 characters wide. One font, Atkinson Hyperlegible Mono
(400, italic, 700), self-hosted under `fonts/` with its licence.

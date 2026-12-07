// Builds the site's HTML from content/. Plain Node, no packages: `node build.mjs`.
// The output is committed, so the server never builds anything.
import fs from 'node:fs';
import { SITE, NAME, DESC, MENU, QUOTE } from './content/site.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (file, text) => {
  fs.mkdirSync(file.split('/').slice(0, -1).join('/') || '.', { recursive: true });
  fs.writeFileSync(file, text);
};
// A content file: a leading <!-- key: value --> block, then the HTML body.
const read = (file) => {
  const src = fs.readFileSync(file, 'utf8');
  const [, head, body] = /^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/.exec(src);
  const meta = Object.fromEntries(head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  return { ...meta, body: body.trim() };
};

// ---- the page shell ----
const SOURCE_NOTE = `<!--

          ██████████
        ██████████████
      ██████████████████
        ████    ██    ████
      ████    ██    ████
      ██████████████████
    ██████  ██████
          ██████████
          ██  ██  ██

    you opened the source. good instinct.

    no frameworks, no trackers, no cookies.
    every page is plain html. the only script is /prank.js.
    read it before it reads you.

    found a bug? /.well-known/security.txt

-->`;

const head = ({ title, desc = DESC, route, image = '/og.png', note = false, noindex = false }) => {
  const full = title ? `${title} | ${NAME}` : NAME;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">${noindex ? '\n<meta name="robots" content="noindex, nofollow">' : ''}
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${route}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${NAME}" href="/rss.xml">
<link rel="stylesheet" href="/style.css">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${route}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
</head>${note ? `\n${SOURCE_NOTE}` : ''}`;
};
// The top of every page: the name, and one row of links. The front page adds the tagline.
const header = (route) => `<header>
${route === '/' ? `<h1 class="name"><a href="/">${NAME}</a></h1>\n<p class="tag">${DESC}</p>` : `<p class="name"><a href="/">${NAME}</a></p>`}
<nav aria-label="Menu">
${MENU.map(([l, h]) => `<a href="${h}"${h.startsWith('/') && route.startsWith(h) ? ' aria-current="page"' : ''}>${l}</a>`).join('\n')}
</nav>
</header>`;
const footer = `<footer>
<p>© 2026 ${NAME} · <a href="/rss.xml">rss</a></p>
</footer>`;
const prank = '<div id="pwned" role="dialog" aria-modal="true" aria-label="Site defaced" hidden></div>\n<script src="/prank.js" defer></script>\n';
const page = ({ title, desc, route, image, body, withPrank = true, noindex = false }) => `${head({ title, desc, route, image, noindex })}
<body>
${header(route)}
<main>
${body.trim()}
</main>
${footer}
${withPrank ? prank : ''}</body>
</html>
`;
const hero = (title, sub) => `<h1>${esc(title)}</h1>\n<p class="sub">${esc(sub)}</p>`;
const plain = (route, title, desc, inner, opts = {}) => page({ title, desc, route, ...opts, body: `${hero(title, desc)}\n<article class="post">\n${inner}\n</article>` });

// ---- posts ----
const posts = fs.readdirSync('content/posts').filter((f) => f.endsWith('.html')).map((f) => {
  const p = read(`content/posts/${f}`);
  p.slug = f.replace(/\.html$/, '');
  p.tags = p.tags ? p.tags.split(',').map((t) => t.trim()) : [];
  p.mins = Math.max(1, Math.round(p.body.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length / 200));
  return p;
}).sort((a, b) => b.date.localeCompare(a.date));
const tags = Object.entries(posts.flatMap((p) => p.tags).reduce((c, t) => ({ ...c, [t]: (c[t] || 0) + 1 }), {}))
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const tagLinks = (p) => p.tags.map((t) => `<a href="/tags/${t}/">${t}</a>`).join(', ');
const meta = (p) => `<p class="meta"><time datetime="${p.date}">${p.date}</time> · ${p.mins} min · ${tagLinks(p)}</p>`;
// One line per post: date, then title.
const postList = (list) => `<ul class="list">
${list.map((p) => `<li><time datetime="${p.date}">${p.date}</time><a href="/blog/${p.slug}/">${esc(p.title)}</a></li>`).join('\n')}
</ul>`;

posts.forEach((p, i) => {
  const newer = posts[i - 1], older = posts[i + 1];
  write(`blog/${p.slug}/index.html`, page({
    title: p.title, desc: p.description, route: `/blog/${p.slug}/`,
    image: p.cover ? `/blog/${p.slug}/${p.cover}` : undefined,
    body: `<article class="post">
<h1>${esc(p.title)}</h1>
${meta(p)}
<p class="lede">${esc(p.description)}</p>
${p.body}
</article>
<nav class="pager">
${newer ? `<a href="/blog/${newer.slug}/">← newer</a>` : '<a href="/blog/">← blog</a>'}
${older ? `<a href="/blog/${older.slug}/">older →</a>` : '<span></span>'}
</nav>`,
  }));
});

// ---- blog and tag listings ----
const listing = (route, title, sub, desc, current, list) => write(`${route.slice(1)}index.html`, page({ title, desc, route, body: `${hero(title, sub)}
<p class="filters">${[['all', '/blog/'], ...tags.map(([t]) => [t, `/tags/${t}/`])].map(([t, h]) => `<a href="${h}"${current === t ? ' aria-current="page"' : ''}>${t}</a>`).join(' ')}</p>
${list.length ? postList(list) : '<p class="dim">Nothing here yet.</p>'}` }));

listing('/blog/', 'Blog', 'notes, research and ctf writeups', 'Every post, newest first.', 'all', posts);
for (const [t, c] of tags) listing(`/tags/${t}/`, t, `${c} ${c === 1 ? 'post' : 'posts'} tagged ${t}`, `Posts tagged ${t}.`, t, posts.filter((p) => p.tags.includes(t)));
write('tags/index.html', page({ title: 'Tags', desc: 'Browse posts by tag.', route: '/tags/', body: `${hero('Tags', `${tags.length} topics, most used first`)}
<ul class="tags">
${tags.map(([t, c]) => `<li><a href="/tags/${t}/">${t}</a> <span class="dim">(${c})</span></li>`).join('\n')}
</ul>` }));

// ---- pages ----
// A page with `hidden: true` in its header is still built, but left out of the
// sitemap and marked noindex. Keep it out of MENU in content/site.mjs too.
const hiddenPages = [];
for (const name of ['about']) {
  const p = read(`content/pages/${name}.html`);
  const hidden = p.hidden === 'true';
  if (hidden) hiddenPages.push(`/${name}/`);
  write(`${name}/index.html`, plain(`/${name}/`, p.title, p.description, p.body, { noindex: hidden }));
}
{
  const p = read('content/pages/404.html');
  write('404.html', page({ title: p.title, desc: 'Nothing here.', route: '/404', withPrank: false, body: `${hero(p.title, p.description)}\n<article class="post">\n${p.body}\n</article>` }));
}
// ---- front page ----
write('index.html', `${head({ route: '/', note: true })}
<body>
${header('/')}
<main>
<h2>latest</h2>
${postList(posts.slice(0, 10))}
<blockquote>"${esc(QUOTE[0])}"<cite>${esc(QUOTE[1])}</cite></blockquote>
</main>
${footer}
${prank}</body>
</html>
`);

// ---- feeds ----
write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${NAME}</title>
<link>${SITE}/</link>
<description>${DESC}</description>
<language>en</language>
${posts.map((p) => `<item>
  <title>${esc(p.title)}</title>
  <link>${SITE}/blog/${p.slug}/</link>
  <guid>${SITE}/blog/${p.slug}/</guid>
  <description>${esc(p.description)}</description>
  <pubDate>${new Date(p.date + 'T00:00:00Z').toUTCString()}</pubDate>
${p.tags.map((t) => `  <category>${t}</category>`).join('\n')}
</item>`).join('\n')}
</channel>
</rss>
`);
const routes = ['/', '/blog/', '/tags/', '/about/',
  ...posts.map((p) => `/blog/${p.slug}/`), ...tags.map(([t]) => `/tags/${t}/`)].filter((r) => !hiddenPages.includes(r));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `<url><loc>${SITE}${r}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`built ${posts.length} post(s), ${tags.length} tag(s)`);

// Генерирует статические файлы для поисковиков прямо из FILMS в script.js:
//   index.html — вставляет скрытый <noscript> список тайтлов (то, что видит
//                Googlebot в проиндексированном HTML; людям с включённым JS
//                невидим, потому что отрисовку и так делает script.js)
//   sitemap.xml — корень + по якорю /#<id> на каждый тайтл
//   robots.txt — Allow: / + ссылка на sitemap
//   t/<id>.html — плоские (без папок) страницы-ссылки для шеринга в соцсетях:
//                OG-теги с постером + редирект на /#<id>. Краулер телеги/дискорда
//                якоря не видит, поэтому под каждый тайтл свой URL с тегами.
//
// Запуск: node scripts/build.mjs  (из корня репозитория)
// Готовые файлы коммитятся — деплой остаётся статическим.
// При добавлении новых тайтлов в FILMS просто перезапустить скрипт.

import fs from "node:fs";
import crypto from "node:crypto";

// --- Версии статики: ?v=<sha1> у styles.css и script.js, чтобы браузер
// после каждой правки забирал свежие файлы, а не эвристически кэшированные
// (python http.server шлёт только Last-Modified — без версий CSS может
// залипать на часы, и страница выглядит/ведёт себя по-старому).
function assetTag(file){
  const hash = crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
  return `${file}?v=${hash}`;
}

function readBlock(name){
  const src = fs.readFileSync("script.js", "utf8");
  const match = src.match(new RegExp(`const ${name} = ([\\[\\{][\\s\\S]*?\\n\\]);`));
  if(!match){
    throw new Error(`Не нашёл в script.js блок "const ${name} = ..." — проверьте формат файла.`);
  }
  return Function(`"use strict"; return ${match[1]};`)();
}

const PEOPLE = readBlock("PEOPLE");
const films = readBlock("FILMS").filter(f => f.id);

const SITE = "https://rusub.pages.dev";

function escapeHtml(s){
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function authorsLabel(f){
  if(!f.authors || !f.authors.length) return "";
  return f.authors
    .map(k => (PEOPLE[k] && PEOPLE[k].label) || k)
    .join(", ");
}

// --- sitemap.xml (только реальные URL; якоря /#id в sitemap запрещены) ---
const today = new Date().toISOString().slice(0, 10);
const urlXml = ["/"]
  .map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`)
  .join("\n");
fs.writeFileSync("sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlXml}\n</urlset>\n`);

// --- robots.txt ---
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// --- index.html: вставляем скрытый список перед </body> ---
const items = films.map(f => {
  const year = f.year ? ` (${f.year})` : "";
  const ru = f.titleRu ? `\n    <span lang="ru">${escapeHtml(f.titleRu)}</span>` : "";
  const a = authorsLabel(f);
  const ta = a ? `\n    <span>Перевод: ${escapeHtml(a)}</span>` : "";
  return `  <li><a href="/#${escapeHtml(f.id)}"><h2>${escapeHtml(f.title)}${year}</h2>${ru}${ta}</a></li>`;
}).join("\n");

const noscriptBlock =
`<noscript>
  <h1>Список фильмов и сериалов rusub</h1>
  <ul>
${items}
  </ul>
</noscript>`;

let html = fs.readFileSync("index.html", "utf8");
html = html
  .replace(/(href=")styles\.css(\?v=[0-9a-f]{8})?(")/, `$1${assetTag("styles.css")}$3`)
  .replace(/(href=")holidays\/holidays\.css(\?v=[0-9a-f]{8})?(")/, `$1${assetTag("holidays/holidays.css")}$3`)
  .replace(/(src=")holidays\/snow\.js(\?v=[0-9a-f]{8})?(")/, `$1${assetTag("holidays/snow.js")}$3`)
  .replace(/(src=")holidays\/garland\.js(\?v=[0-9a-f]{8})?(")/, `$1${assetTag("holidays/garland.js")}$3`)
  .replace(/(src=")script\.js(\?v=[0-9a-f]{8})?(")/, `$1${assetTag("script.js")}$3`);
if(/<noscript>[\s\S]*?<\/noscript>/.test(html)){
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, noscriptBlock);
} else {
  html = html.replace(/<\/body>/, `${noscriptBlock}\n</body>`);
}
fs.writeFileSync("index.html", html);

console.log(`OK: ${films.length} тайтлов → index.html, sitemap.xml, robots.txt`);

// --- t/<id>.html: плоские страницы для шеринга (постер в превью + редирект) ---
fs.rmSync("t", { recursive: true, force: true });
fs.mkdirSync("t", { recursive: true });
for(const f of films){
  const year = f.year ? ` (${f.year})` : "";
  const ru = f.titleRu && f.titleRu !== f.title ? ` — ${f.titleRu}` : "";
  const a = authorsLabel(f);
  const by = a ? ` в человеческом переводе: ${a}` : "";
  const ext = f.zip ? ".zip" : ".srt";
  const what = f.type === "series" ? "сериалу" : "фильму";
  const desc = `Русские субтитры к ${what} ${f.title}${year}${by}. Скачать ${ext} бесплатно.`;
  const poster = f.poster ? `${SITE}/${f.poster}` : "";
  const imgTags = poster
    ? `<meta property="og:image" content="${escapeHtml(poster)}">\n<meta property="og:image:alt" content="${escapeHtml(`${f.title}${year}${ru}`)}">\n<meta name="twitter:image" content="${escapeHtml(poster)}">`
    : `<meta name="twitter:card" content="summary">`;
  const page =
`<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>${escapeHtml(`${f.title}${year}${ru}`)} | rusub</title>
<meta name="description" content="${escapeHtml(desc)}">
<link rel="canonical" href="${SITE}/${escapeHtml(f.id)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/${escapeHtml(f.id)}">
<meta property="og:site_name" content="rusub">
<meta property="og:title" content="${escapeHtml(`${f.title}${year}${ru}`)}">
<meta property="og:description" content="${escapeHtml(desc)}">
${imgTags}
<meta property="og:locale" content="ru_RU">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(`${f.title}${year}${ru}`)}">
<meta name="twitter:description" content="${escapeHtml(desc)}">
<meta http-equiv="refresh" content="0;url=/#${escapeHtml(f.id)}">
</head>
<body>
<p><a href="/#${escapeHtml(f.id)}">${escapeHtml(`${f.title}${year}${ru}`)} — скачать русские субтитры</a></p>
<script>location.replace("/#${escapeHtml(f.id)}");</script>
</body>
</html>
`;
  fs.writeFileSync(`t/${f.id}.html`, page);
}

console.log(`OK: ${films.length} страниц → t/*.html`);

// --- _redirects: красивые ссылки /<id> → тихий реврайт на t/<id>.html ---
// (Cloudflare Pages отдаёт страницу под чистым URL; статика не страдает:
// правила срабатывают только там, где нет реального файла)
const redirectRules = films.map(f => `/${f.id}  /t/${f.id}.html  200`).join("\n");
fs.writeFileSync("_redirects", `${redirectRules}\n`);

console.log(`OK: ${films.length} правил → _redirects`);

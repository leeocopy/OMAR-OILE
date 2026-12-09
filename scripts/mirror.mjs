import fs from "node:fs/promises";
import path from "node:path";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const ROOT = path.resolve("c:/Users/PC/Desktop/web/om/site");
const ORIGIN = "https://olioalbori.com";

const PAGES = [
  "/",
  "/i-nostri-prodotti/",
  "/i-nostri-ragazzi/",
  "/le-nostre-olive/",
  "/la-nostra-filiera/",
  "/faq/",
  "/premi/",
  "/contattaci/",
  "/condizioni-generali/",
  "/cookie-policy/",
  "/formato-famiglia/",
  "/olio-extravergine-doliva-monocultivar-peranzana/",
  "/olio-extravergine-doliva-soave/",
  "/olio-extravergine-doliva-grand-cru/",
  "/olio-extravergine-doliva-cofanetto-degustazione/",
  "/albori-ciok/",
  "/en/",
  "/en/our-products/",
  "/en/our-boys/",
  "/en/our-olives/",
  "/en/our-production-process/",
  "/en/faq/",
  "/en/awards/",
  "/en/contact-us/",
  "/en/cookie-policy/",
  "/en/family-size/",
  "/en/monocultivar-peranzana/",
  "/en/soave/",
  "/en/grand-cru/",
  "/en/tasting-kit/",
  "/en/albori-ciok/",
];

const EXTRA_ASSETS = [
  "/wp-content/themes/albori/dist/theme.js",
  "/wp-content/themes/albori/style.css",
  "/wp-includes/js/jquery/jquery.min.js",
  "/wp-includes/js/jquery/jquery-migrate.min.js",
  "/wp-content/themes/albori/images/home-section-1-ulivo.png",
  "/wp-content/themes/albori/images/home-section-1-foglia01.png",
  "/wp-content/themes/albori/images/home-section-1-foglia02.png",
  "/wp-content/themes/albori/images/cesta.png",
  "/wp-content/themes/albori/images/menu-overlay-bg.jpg",
  "/wp-content/themes/albori/images/slick-arrow-left.svg",
  "/wp-content/themes/albori/images/dropdown-arrow.svg",
  "/wp-content/themes/albori/images/svg/poly-gold.svg",
  "/wp-content/themes/albori/images/svg/poly-white.svg",
  "/wp-content/themes/albori/images/svg/arrow-left.svg",
  "/wp-content/themes/albori/fonts/CircularStd-Book.woff2",
  "/wp-content/themes/albori/fonts/CircularStd-Book.woff",
  "/wp-content/uploads/2021/11/albori-logo-verde-desktop.svg",
  "/wp-content/uploads/2021/11/logo-albori-yellow.svg",
  "/wp-content/uploads/2021/12/cropped-android-chrome-512x512-1-32x32.png",
  "/wp-content/uploads/2021/12/cropped-android-chrome-512x512-1-192x192.png",
  "/wp-content/uploads/2021/12/cropped-android-chrome-512x512-1-180x180.png",
];

const assetQueue = new Set(EXTRA_ASSETS);
const downloaded = new Set();

function pageToFile(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "";
  if (!clean) return path.join(ROOT, "index.html");
  return path.join(ROOT, clean.slice(1), "index.html");
}

function urlToLocalPath(url) {
  const u = new URL(url, ORIGIN);
  if (u.origin !== ORIGIN && !u.hostname.includes("typekit.net") && !u.hostname.includes("use.typekit.net")) {
    return null;
  }
  if (u.hostname.includes("typekit.net")) {
    return path.join(ROOT, "_cdn", "typekit", u.pathname.replace(/^\//, "").replace(/[?#].*$/, "").replace(/[^a-zA-Z0-9._/-]/g, "_"));
  }
  let p = u.pathname;
  if (p.endsWith("/")) p += "index.html";
  return path.join(ROOT, p.replace(/^\//, ""));
}

async function ensureDirFor(file) {
  await fs.mkdir(path.dirname(file), { recursive: true });
}

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
      Accept: "*/*",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function downloadAsset(pathnameOrUrl) {
  const abs = pathnameOrUrl.startsWith("http")
    ? pathnameOrUrl
    : ORIGIN + pathnameOrUrl;
  const key = abs.split("?")[0];
  if (downloaded.has(key)) return;
  downloaded.add(key);

  const local = urlToLocalPath(abs);
  if (!local) return;

  try {
    await ensureDirFor(local);
    const buf = await fetchBuffer(abs);
    if (buf.length < 80 && local.endsWith(".svg") === false) {
      // likely error page
    }
    await fs.writeFile(local, buf);
    console.log("asset", key.replace(ORIGIN, ""), "->", buf.length);
    collectUrlsFromText(buf.toString("utf8"), key);
  } catch (err) {
    console.warn("fail asset", key, err.message);
  }
}

function collectUrlsFromText(text, base) {
  const re =
    /(?:https?:)?\/\/olioalbori\.com(\/[^"'\\\s)]+)|url\((['"]?)([^)'"]+)\2\)|(?:src|href|data-lazy-src|data-src|content)=['"]([^'"]+)['"]/gi;
  let m;
  while ((m = re.exec(text))) {
    let raw = m[1] ? ORIGIN + m[1] : m[3] || m[4];
    if (!raw) continue;
    if (raw.startsWith("//")) raw = "https:" + raw;
    if (raw.startsWith("/")) raw = ORIGIN + raw;
    if (!raw.startsWith("http")) {
      try {
        raw = new URL(raw, base).href;
      } catch {
        continue;
      }
    }
    if (!raw.includes("olioalbori.com") && !raw.includes("typekit.net")) continue;
    if (/\.(css|js|png|jpe?g|webp|gif|svg|woff2?|ttf|eot|mp4|webm|mp3|ico)(\?|$)/i.test(raw)) {
      assetQueue.add(raw.split("?")[0].replace(ORIGIN, "") || raw);
      if (raw.includes("typekit.net") || raw.includes("olioalbori.com")) {
        assetQueue.add(raw);
      }
    }
  }
}

function unlazyHtml(html) {
  return html
    .replace(/\sdata-lazy-srcset="([^"]*)"/g, ' srcset="$1"')
    .replace(/\sdata-lazy-sizes="([^"]*)"/g, ' sizes="$1"')
    .replace(
      /(<img\b[^>]*?)\ssrc="data:image\/svg\+xml[^"]*"([^>]*?)\sdata-lazy-src="([^"]+)"/g,
      '$1 src="$3"$2'
    )
    .replace(/\sdata-lazy-src="([^"]+)"/g, ' src="$1"')
    .replace(/\sdata-src="([^"]+)"/g, ' src="$1"')
    .replace(/type="text\/rocketlazyloadscript"/g, 'type="text/javascript"')
    .replace(/\sdata-rocket-src="/g, ' src="')
    .replace(/<noscript>[\s\S]*?<\/noscript>/gi, "");
}

function rewriteHtml(html) {
  let out = unlazyHtml(html);

  // Keep Typekit CDN for fonts (licensed), rewrite site assets to relative roots
  out = out.replaceAll("https://olioalbori.com/", "/");
  out = out.replaceAll("http://olioalbori.com/", "/");
  out = out.replaceAll("//olioalbori.com/", "/");

  // Point theme.js to local non-minified cache path
  out = out.replace(
    /\/wp-content\/cache\/min\/1\/wp-content\/themes\/albori\/dist\/theme\.js[^"']*/g,
    "/wp-content/themes/albori/dist/theme.js"
  );
  out = out.replace(
    /\/wp-includes\/js\/jquery\/jquery\.min\.js[^"']*/g,
    "/wp-includes/js/jquery/jquery.min.js"
  );
  out = out.replace(
    /\/wp-includes\/js\/jquery\/jquery-migrate\.min\.js[^"']*/g,
    "/wp-includes/js/jquery/jquery-migrate.min.js"
  );

  // Strip trackers / third-party noise that breaks local
  out = out
    .replace(/<script[^>]*(gtm|googletagmanager|clarity|iubenda|mailchimp|facebook|hotjar|trustpilot|chimpstatic)[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<script[^>]*src="[^"]*(gtm|googletagmanager|clarity|iubenda|mailchimp|facebook|hotjar|trustpilot|chimpstatic)[^"]*"[^>]*><\/script>/gi, "")
    .replace(/<link[^>]*iubenda[^>]*>/gi, "")
    .replace(/<!--\s*Google Tag Manager[\s\S]*?<!--\s*End Google Tag Manager\s*-->/gi, "");

  // Local bootstrap: ensure jquery + theme load if rocket stripped
  if (!out.includes("/wp-content/themes/albori/dist/theme.js")) {
    out = out.replace(
      "</body>",
      `<script src="/wp-includes/js/jquery/jquery.min.js"></script>\n<script src="/wp-content/themes/albori/dist/theme.js"></script>\n</body>`
    );
  }

  return out;
}

async function downloadPage(pathname) {
  const url = ORIGIN + pathname;
  console.log("page", pathname);
  const buf = await fetchBuffer(url);
  let html = buf.toString("utf8");
  collectUrlsFromText(html, url);
  html = rewriteHtml(html);
  const file = pageToFile(pathname);
  await ensureDirFor(file);
  await fs.writeFile(file, html, "utf8");
}

async function main() {
  await fs.mkdir(ROOT, { recursive: true });

  for (const p of PAGES) {
    try {
      await downloadPage(p);
    } catch (err) {
      console.warn("fail page", p, err.message);
    }
  }

  // Drain asset queue (bounded passes)
  for (let pass = 0; pass < 4; pass++) {
    const batch = [...assetQueue];
    for (const a of batch) {
      const key = a.startsWith("http") ? a : ORIGIN + a;
      if (downloaded.has(key.split("?")[0])) continue;
      await downloadAsset(a);
    }
  }

  // Write a tiny local helper for cart stub + path fixes
  await fs.writeFile(
    path.join(ROOT, "local-fixes.js"),
    `document.documentElement.classList.add('js');
window.wc_add_to_cart_params = window.wc_add_to_cart_params || {ajax_url:'#',wc_ajax_url:'#'};
document.querySelectorAll('a[href^=\"https://olioalbori.com\"]').forEach(a=>{
  a.href = a.href.replace('https://olioalbori.com','');
});
`,
    "utf8"
  );

  console.log("done. pages:", PAGES.length, "assets:", downloaded.size);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

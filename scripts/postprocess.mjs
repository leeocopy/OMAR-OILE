import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("c:/Users/PC/Desktop/web/om/site");

async function walk(dir) {
  const out = [];
  for (const ent of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...(await walk(p)));
    else if (ent.name.endsWith(".html")) out.push(p);
  }
  return out;
}

function fixHtml(html) {
  let out = html;

  // Convert remaining rocket lazy scripts
  out = out.replace(/type="text\/rocketlazyloadscript"/g, 'type="text/javascript"');
  out = out.replace(/\sdata-rocket-src="/g, ' src="');
  out = out.replace(/\sdata-rocket-type="[^"]*"/g, "");

  // Unlazy remaining images
  out = out.replace(
    /(<img\b[^>]*?)\ssrc="data:image\/svg\+xml[^"]*"([^>]*?)\sdata-lazy-src="([^"]+)"/g,
    '$1 src="$3"$2'
  );
  out = out.replace(/\sdata-lazy-src="([^"]+)"/g, ' src="$1"');
  out = out.replace(/\sdata-lazy-srcset="([^"]*)"/g, ' srcset="$1"');

  // Absolute -> root-relative leftovers
  out = out.replaceAll("https://olioalbori.com/", "/");
  out = out.replaceAll("http://olioalbori.com/", "/");

  // Prefer local theme.js / jquery
  out = out.replace(
    /src="\/wp-content\/cache\/min\/1\/wp-content\/themes\/albori\/dist\/theme\.js[^"]*"/g,
    'src="/wp-content/themes/albori/dist/theme.js"'
  );

  // Inject local fixes once
  if (!out.includes("/local-fixes.js")) {
    out = out.replace(
      "</body>",
      '<script src="/local-fixes.js"></script>\n</body>'
    );
  }

  // Soft-disable broken Woo AJAX
  if (!out.includes("wc_add_to_cart_params")) {
    out = out.replace(
      "</head>",
      `<script>window.wc_add_to_cart_params={ajax_url:'#',wc_ajax_url:'#',cart_url:'/carrello/',checkout_url:'/checkout/'};window.woocommerce_params={ajax_url:'#',wc_ajax_url:'#'};</script>\n</head>`
    );
  }

  return out;
}

const files = await walk(ROOT);
for (const f of files) {
  const html = await fs.readFile(f, "utf8");
  const next = fixHtml(html);
  await fs.writeFile(f, next, "utf8");
  console.log("fixed", path.relative(ROOT, f));
}
console.log("html files:", files.length);

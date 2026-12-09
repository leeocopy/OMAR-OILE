# REA findings — olioalbori.com

## Target
- **URL:** https://olioalbori.com/
- **Evidence:** `ev_774163c8f724c32691c0efa887c8c80cb5da3d4fc1c61acd50deb70a11b8b6af` (REA `capture_browser_scenario`, Chromium headless, it-IT, 1440×900)

## Observations (static + scenario)
- WordPress + WooCommerce storefront; child theme **albori** (parent **understrap**, author BigFive).
- Multilingual via WPML (`/en/...` routes).
- Critical CSS inlined by WP Rocket (`#wpr-usedcss`).
- Theme bundle: `/wp-content/themes/albori/dist/theme.js` (Bootstrap + **Slick** carousel + **Rellax** parallax).
- Fonts: Adobe Fonts / Typekit **tenon** + **benton-modern-display**; local **CircularStd**.
- Brand colors from CSS variables: primary `#3d5540`, secondary/gold `#ffd380` / `#f9be00`, light `#f8f7f3` / `#e8f3d9`.
- Media: product stills, award badges, farmer interview MP4s + MP3s, filiera/olive decorative PNGs.

## Mirror coverage (local `site/`)
- Italian + English marketing pages, product pages, FAQ, awards, contact, legal.
- Theme images/fonts/JS, uploads referenced by those pages, interview videos/audio.
- Local cart stub only — live WooCommerce checkout / payments are **not** replicated.

## Inferences
- Animations on home are primarily Rellax scroll parallax + Slick product carousel (not GSAP/Lottie).
- “Shop” nav item maps to products listing (`i-nostri-prodotti` / `en/our-products`), not a separate `/shop` catalog template in the mirrored set.

## Unknowns / limits
- Full WooCommerce cart/checkout/payment flows require the remote backend.
- Individual `rassegna-stampa/*` article URLs currently resolve to the listing page on the live host (same HTML/canonical); listing is mirrored.
- Typekit webfonts still load from Adobe CDN when online (license boundary).
- Pixel-perfect proof needs side-by-side visual compare with the live site after fonts settle (Cursor browser window must be visible for screenshots).

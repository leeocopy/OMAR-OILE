/**
 * Beldi rebrand overlay — keeps Albori layout/CSS/animations, swaps content + images.
 */
(function () {
  "use strict";

  var LANGS = ["ar", "fr", "en"];
  var WA_PHONE = "212638843153";
  var IMG = {
    hero: "/wp-content/uploads/beldi/beldi-oil-jug-unbranded.jpg",
    oilMain: "/wp-content/uploads/beldi/beldi-oil-1l.png?v=3",
    oil5l: "/wp-content/uploads/beldi/beldi-oil-5l.png?v=3",
    honey: "/wp-content/uploads/beldi/beldi-honey-thyme.jpg?v=4",
    honeyThyme: "/wp-content/uploads/beldi/beldi-honey-thyme.jpg?v=4",
    honeySidr: "/wp-content/uploads/beldi/beldi-honey-sidr.jpg?v=4",
    honeyRange: "/wp-content/uploads/beldi/beldi-honey-range.jpg?v=4",
    honeyIcon: "/wp-content/uploads/beldi/beldi-honey-range.jpg?v=4",
    oilJug: "/wp-content/uploads/beldi/beldi-oil-jug-unbranded.jpg",
  };

  function productImage(p) {
    if (p.id === "oil-5l") return IMG.oil5l;
    if (p.id === "honey-thyme") return IMG.honeyThyme;
    if (p.id === "honey-sidr") return IMG.honeySidr;
    if (p.id === "honey-orange" || p.id === "honey-mountain") return IMG.honeyRange;
    if (p.id === "pack-gift") return IMG.honeyRange;
    if (p.cat === "honey" || p.cat === "pack") return IMG.honey;
    return IMG.oilMain;
  }

  var appliedOnce = false;

  function detectLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) >= 0) return q;
    var s = localStorage.getItem("beldi-lang");
    if (LANGS.indexOf(s) >= 0) return s;
    return "ar";
  }

  var lang = detectLang();

  function dict() {
    return (window.BELDI_I18N && window.BELDI_I18N[lang]) || window.BELDI_I18N.ar;
  }

  // Always Latin digits (0-9) as requested
  function money(n) {
    var d = dict();
    return Number(n).toLocaleString("en-US") + " " + d.mad;
  }

  function openWhatsApp(text) {
    var url =
      "https://wa.me/" +
      WA_PHONE +
      "?text=" +
      encodeURIComponent(text || dict().waGreeting);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function orderProduct(productId) {
    var d = dict();
    var p = (d.products || []).find(function (x) {
      return x.id === productId;
    });
    if (!p) {
      openWhatsApp(d.waGreeting);
      return;
    }
    var msg =
      d.waOrderPrefix +
      "\n• " +
      p.name +
      "\n• " +
      money(p.price) +
      "\n• ×1";
    openWhatsApp(msg);
  }

  function setText(el, html) {
    if (!el) return;
    el.innerHTML = html;
  }

  function applyLangAttrs() {
    var d = dict();
    document.documentElement.lang = d.locale;
    document.documentElement.dir = d.dir;
    document.title = d.brand + " — " + d.brandTag + " | " + d.hero.title;
    localStorage.setItem("beldi-lang", lang);
    var url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState({}, "", url.pathname + "?" + url.searchParams.toString() + url.hash);
  }

  function rebrandLogo() {
    document.querySelectorAll(".site-header-logo a, .site-header-logo img").forEach(function (el) {
      if (el.tagName === "A") el.setAttribute("href", "/?lang=" + lang);
      if (el.tagName === "IMG") el.alt = dict().brand;
    });
    var logoWrap = document.querySelector(".site-header-logo");
    if (logoWrap && !logoWrap.querySelector(".beldi-wordmark")) {
      var mark = document.createElement("a");
      mark.className = "beldi-wordmark";
      mark.href = "/?lang=" + lang;
      mark.textContent = dict().brand;
      logoWrap.appendChild(mark);
    } else if (logoWrap) {
      var m = logoWrap.querySelector(".beldi-wordmark");
      if (m) {
        m.textContent = dict().brand;
        m.href = "/?lang=" + lang;
      }
    }
  }

  function rebrandNav() {
    var d = dict();
    document.querySelectorAll('#main-menu a[href="/"], #main-menu a[aria-current="page"]').forEach(function (a) {
      a.textContent = d.brand;
    });
    document.querySelectorAll('a[href="/i-nostri-prodotti/"]').forEach(function (a) {
      a.textContent = d.nav.products;
      a.setAttribute("href", "#products-beldi");
    });
    document.querySelectorAll('a[href="/i-nostri-ragazzi/"]').forEach(function (a) {
      a.textContent = d.nav.story;
      a.setAttribute("href", "#story-beldi");
    });
    document.querySelectorAll('a[href="/le-nostre-olive/"]').forEach(function (a) {
      a.textContent = d.nav.oil;
      a.setAttribute("href", "#oil-beldi");
    });
    document.querySelectorAll('a[href="/la-nostra-filiera/"]').forEach(function (a) {
      a.textContent = d.nav.honey;
      a.setAttribute("href", "#honey-beldi");
    });
    document.querySelectorAll('a[href="/faq/"]').forEach(function (a) {
      a.textContent = d.nav.faq;
      a.setAttribute("href", "#faq");
    });
    document.querySelectorAll(".shop-link a, .main-cta a").forEach(function (a) {
      a.textContent = d.nav.shop;
      a.setAttribute("href", "#products-beldi");
    });
  }

  function rebrandLangSwitcher() {
    document.querySelectorAll(".language-switcher").forEach(function (box) {
      box.innerHTML =
        '<button type="button" class="language-switcher__item text-uppercase' +
        (lang === "ar" ? " active" : "") +
        '" data-beldi-lang="ar">ع</button>' +
        '<button type="button" class="language-switcher__item text-uppercase' +
        (lang === "fr" ? " active" : "") +
        '" data-beldi-lang="fr">FR</button>' +
        '<button type="button" class="language-switcher__item text-uppercase' +
        (lang === "en" ? " active" : "") +
        '" data-beldi-lang="en">EN</button>';
    });
    document.querySelectorAll("[data-beldi-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lang = btn.getAttribute("data-beldi-lang");
        applyAll(true);
      });
    });
  }

  function rebrandHero() {
    var d = dict();
    setText(document.querySelector(".page-hero__title, .page-hero h1"), d.hero.title);
    var desc = document.querySelector(".page-hero__description");
    if (desc) setText(desc, "<p>" + d.hero.lead + "</p>");
    var cta = document.querySelector(".page-hero .btn");
    if (cta) {
      cta.textContent = d.hero.ctaShop;
      cta.setAttribute("href", "#products-beldi");
    }
    var heroImg = document.querySelector(".page-hero__img img");
    if (heroImg) {
      heroImg.src = IMG.hero;
      heroImg.removeAttribute("srcset");
      heroImg.removeAttribute("data-src");
      heroImg.alt = d.hero.title;
      heroImg.style.objectFit = "cover";
      heroImg.style.background = "transparent";
    }
  }

  function rebrandSections() {
    var d = dict();

    var h2s = document.querySelectorAll("#home-section-1 h2, .home-section-1 h2");
    if (h2s[0]) setText(h2s[0], d.trust.title);
    var wrap = document.querySelector("#home-section-1 .wrap-text, .home-section-1 .wrap-text");
    if (wrap) setText(wrap, "<p>" + d.trust.text + "</p>");
    var buy = document.querySelector("#home-section-1 .btn, .home-section-1 .btn");
    if (buy) {
      buy.textContent = d.hero.ctaShop;
      buy.setAttribute("href", "#products-beldi");
    }
    var secImg = document.querySelector(".home-section-1__img-main img");
    if (secImg) {
      secImg.src = IMG.oilMain;
      secImg.alt = d.nav.oil;
      secImg.style.objectFit = "contain";
    }

    var payoff = document.querySelector(".payoff-text");
    if (payoff) {
      if (lang === "ar") payoff.innerHTML = 'أصول <span class="text-secondary">المغرب</span>';
      else if (lang === "fr") payoff.innerHTML = 'Les <span class="text-secondary">origines</span> du Maroc';
      else payoff.innerHTML = 'The <span class="text-secondary">origins</span> of Morocco';
    }

    var areaTitles = document.querySelectorAll(".area-rag-1 h2, .area-rag-1 .t2");
    if (areaTitles[0]) setText(areaTitles[0], d.oilSection.title);
    if (areaTitles[1]) setText(areaTitles[1], d.honeySection.title);
    if (areaTitles[2]) setText(areaTitles[2], d.story.title);

    var paras = [];
    document.querySelectorAll(".area-rag-1 .t4, .area-rag-1 .desc2, .area-rag-1 p").forEach(function (p) {
      if (p.closest("figure")) return;
      paras.push(p);
    });
    if (paras[0]) setText(paras[0], d.oilSection.text);
    if (paras[1]) setText(paras[1], d.honeySection.text);
    if (paras[2]) setText(paras[2], d.story.text);

    // Images: oil photo, HONEY ICON (not oil jugs), story photo
    var figs = document.querySelectorAll(".area-rag-1__item-figure img");
    if (figs[0]) {
      figs[0].src = IMG.oil5l;
      figs[0].alt = d.nav.oil;
    }
    if (figs[1]) {
      figs[1].src = IMG.honeyRange;
      figs[1].alt = d.nav.honey;
      figs[1].style.objectFit = "cover";
      figs[1].style.background = "transparent";
      figs[1].style.padding = "0";
      figs[1].style.borderRadius = "1.25rem";
    }
    if (figs[2]) {
      figs[2].src = IMG.honeyThyme;
      figs[2].alt = d.nav.honey;
      figs[2].style.objectFit = "cover";
    }
    document.querySelectorAll(".area-rag-1 img").forEach(function (img) {
      var block = img.closest(".area-rag-1__item");
      if (!block) return;
      var title = block.querySelector("h2, .t2");
      if (title && /عسل|miel|honey|مناحل|ruchers/i.test(title.textContent)) {
        if (!img.classList.contains("area-rag-1__cesta")) {
          img.src = IMG.honeyRange;
          img.style.objectFit = "cover";
          img.style.background = "transparent";
          img.style.padding = "0";
          img.style.borderRadius = "1.25rem";
        }
      }
    });

    var oilCtas = document.querySelectorAll(".area-rag-1 a.btn, .area-rag-1 .btn");
    if (oilCtas[0]) {
      oilCtas[0].textContent = d.oilSection.cta;
      oilCtas[0].setAttribute("href", "#products-beldi");
    }
    if (oilCtas[1]) {
      oilCtas[1].textContent = d.honeySection.cta;
      oilCtas[1].setAttribute("href", "#products-beldi");
    }
  }

  function rebuildProducts() {
    var d = dict();
    var wrapper = document.querySelector(".product-slider-wrapper");
    if (!wrapper) return;

    // Kill Albori carousel/filters/loader completely — simple visible grid
    try {
      var old = document.querySelector(".product-carousel");
      if (old && window.jQuery && jQuery(old).hasClass("slick-initialized")) {
        jQuery(old).slick("unslick");
      }
    } catch (_) {}

    document.querySelectorAll(".product-carousel-loader").forEach(function (el) {
      el.remove();
    });

    var cards = d.products
      .map(function (p) {
        var img = productImage(p);
        return (
          '<article class="beldi-product-card" data-cat="' +
          p.cat +
          '">' +
          '<div class="beldi-product-card__media">' +
          (p.badge ? '<span class="beldi-badge">' + p.badge + "</span>" : "") +
          '<img src="' +
          img +
          '" alt="' +
          p.name +
          '" loading="lazy">' +
          "</div>" +
          "<h3>" +
          p.name +
          "</h3>" +
          "<p>" +
          p.desc +
          "</p>" +
          '<div class="beldi-product-card__row"><strong>' +
          money(p.price) +
          '</strong><button type="button" class="beldi-add" data-add="' +
          p.id +
          '">' +
          d.addToCart +
          "</button></div>" +
          "</article>"
        );
      })
      .join("");

    wrapper.id = "products-beldi";
    wrapper.innerHTML =
      '<div class="container-fluid">' +
      '<h2 class="t96 text-primary benton-400">' +
      d.productsTitle +
      "</h2>" +
      '<p class="t4 mb-4">' +
      d.productsLead +
      "</p>" +
      '<div class="beldi-filters">' +
      '<button type="button" class="is-active" data-beldi-filter="all">' +
      (lang === "ar" ? "الكل" : lang === "fr" ? "Tous" : "All") +
      "</button>" +
      '<button type="button" data-beldi-filter="oil">' +
      d.nav.oil +
      "</button>" +
      '<button type="button" data-beldi-filter="honey">' +
      d.nav.honey +
      "</button>" +
      "</div>" +
      '<div class="beldi-product-grid">' +
      cards +
      "</div></div>";

    wrapper.querySelectorAll("[data-beldi-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-beldi-filter");
        wrapper.querySelectorAll("[data-beldi-filter]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        wrapper.querySelectorAll(".beldi-product-card").forEach(function (card) {
          var cat = card.getAttribute("data-cat");
          var show = f === "all" || cat === f || (f === "honey" && cat === "pack");
          card.style.display = show ? "" : "none";
        });
      });
    });

    wrapper.querySelectorAll(".beldi-add").forEach(function (btn) {
      btn.addEventListener("click", function () {
        orderProduct(btn.getAttribute("data-add"));
      });
    });
  }

  function injectWhatsAppFab() {
    var d = dict();
    var existing = document.getElementById("beldi-wa-fab");
    if (existing) existing.remove();
    var a = document.createElement("a");
    a.id = "beldi-wa-fab";
    a.href =
      "https://wa.me/" +
      WA_PHONE +
      "?text=" +
      encodeURIComponent(d.waGreeting);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", "WhatsApp +212 638-843153");
    a.title = "WhatsApp +212 638-843153";
    a.innerHTML =
      '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path fill="#fff" d="M16.01 3C9.4 3 4.02 8.37 4.02 14.98c0 2.64.86 5.08 2.33 7.07L4 29l7.16-2.28A11.9 11.9 0 0 0 16.01 27C22.63 27 28 21.63 28 15.02 28 8.4 22.63 3 16.01 3zm6.92 16.98c-.29.82-1.7 1.5-2.38 1.6-.61.08-1.39.12-2.24-.14-.52-.16-1.18-.38-2.04-.75-3.59-1.55-5.93-5.17-6.11-5.41-.18-.24-1.45-1.93-1.45-3.68 0-1.75.92-2.61 1.24-2.97.33-.36.71-.45.95-.45h.68c.22 0 .51-.08.8.61.29.71.99 2.42 1.08 2.6.09.18.15.39.03.63-.12.24-.18.39-.36.6-.18.21-.38.47-.54.63-.18.18-.36.37-.15.72.21.36.93 1.53 2 2.48 1.38 1.22 2.54 1.6 2.9 1.78.36.18.57.15.78-.09.21-.24.89-1.04 1.13-1.4.24-.36.48-.3.8-.18.33.12 2.08.98 2.44 1.16.36.18.6.27.69.42.09.15.09.87-.2 1.69z"/></svg>';
    document.body.appendChild(a);
  }

  function rebrandFooter() {
    var d = dict();
    document.querySelectorAll(".site-footer a").forEach(function (a) {
      var t = (a.textContent || "").trim();
      if (/Albori|Home|بلدي/i.test(t)) a.textContent = d.brand;
      if (/prodotti|products|منتجات/i.test(t)) a.textContent = d.nav.products;
      if (/ragazzi|boys|story|قصة/i.test(t)) a.textContent = d.nav.story;
      if (/olive|olives|زيت/i.test(t)) a.textContent = d.nav.oil;
      if (/filiera|process|عسل|miel|honey/i.test(t)) a.textContent = d.nav.honey;
      if (/FAQ|أسئلة/i.test(t)) a.textContent = d.nav.faq;
      if (/Shop|Vai allo|متجر|Boutique/i.test(t)) a.textContent = d.nav.shop;
    });
  }

  function hideItalianOnly() {
    document.querySelectorAll(".home-video").forEach(function (el) {
      el.style.display = "none";
    });
  }

  function injectStyle() {
    var existing = document.getElementById("beldi-rebrand-css");
    if (existing) existing.remove();
    var s = document.createElement("style");
    s.id = "beldi-rebrand-css";
    s.textContent =
      '[lang="ar"] body{font-family:Cairo,tenon,sans-serif!important}' +
      ".beldi-wordmark{font-family:benton-modern-display,Cairo,serif;font-size:1.75rem;font-weight:700;color:#3d5540;margin-inline-start:.5rem;text-decoration:none;display:inline-block;line-height:1}" +
      ".site-header-logo{display:flex;align-items:center;gap:.35rem}" +
      ".site-header-logo img{max-height:42px;opacity:.35}" +
      ".language-switcher{display:flex!important;align-items:center;gap:6px}" +
      ".language-switcher button,.language-switcher .language-switcher__item{appearance:none;-webkit-appearance:none;border:0!important;outline:0;cursor:pointer;background-color:transparent!important;background-image:url(/wp-content/themes/albori/images/svg/poly-white.svg);background-position:50% 50%;background-repeat:no-repeat;background-size:contain;width:44px;height:38px;padding:0;margin:0;font-size:.95rem;font-weight:700;line-height:38px;text-align:center;color:#2c3d2e!important;box-shadow:none!important;border-radius:0!important}" +
      ".language-switcher button.active,.language-switcher button:hover,.language-switcher .language-switcher__item.active,.language-switcher .language-switcher__item:hover{background-image:url(/wp-content/themes/albori/images/svg/poly-gold.svg);background-color:transparent!important}" +
      ".site-header--sticky .language-switcher button,.site-header--scrolled .language-switcher button,.navbar-dark .language-switcher button{color:#2c3d2e!important}" +
      ".page-hero__img img{object-fit:cover!important;background:transparent}" +
      ".home-section-1__img-main img{object-fit:contain!important;background:transparent}" +
      ".beldi-filters{display:flex;flex-wrap:wrap;gap:.6rem;margin:1.25rem 0 1.75rem}" +
      ".beldi-filters button{border:1px solid #d9e0d4;background:#fff8d8;color:#3d5540;border-radius:999px;padding:.55rem 1rem;font-weight:600;cursor:pointer}" +
      ".beldi-filters button.is-active{background:#3d5540;color:#fff;border-color:#3d5540}" +
      ".beldi-product-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1.25rem;align-items:stretch}" +
      ".beldi-product-card{background:#fff;border-radius:1.1rem;padding:1rem;border:1px solid #e8ece4;box-shadow:0 10px 28px rgba(61,85,64,.06);display:flex;flex-direction:column;gap:.55rem;min-width:0;overflow:hidden;isolation:isolate;position:relative;z-index:1}" +
      ".beldi-product-card__media{position:relative;aspect-ratio:1;border-radius:.9rem;background:#f4f1ea;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}" +
      ".beldi-product-card__media img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:cover;display:block;background:transparent!important}" +
      ".beldi-product-card[data-cat='oil'] .beldi-product-card__media img{max-width:78%;max-height:78%;width:auto;height:auto;object-fit:contain}" +
      ".beldi-badge{position:absolute;top:.7rem;inset-inline-start:.7rem;z-index:2;background:#ffd380;color:#2c3d2e;font-size:.72rem;font-weight:800;border-radius:999px;padding:.25rem .55rem}" +
      ".beldi-product-card h3{margin:0;font-family:benton-modern-display,Cairo,serif;font-size:1.05rem;color:#3d5540;line-height:1.3}" +
      ".beldi-product-card p{margin:0;font-size:.88rem;opacity:.85;flex:1}" +
      ".beldi-product-card__row{display:flex;flex-direction:column;align-items:stretch;gap:.55rem;margin-top:auto;width:100%;min-width:0}" +
      ".beldi-product-card__row strong{font-size:1.15rem;color:#2c3d2e;line-height:1.2}" +
      ".beldi-product-card .beldi-add,.beldi-add.btn{display:block;width:100%;max-width:100%;box-sizing:border-box;margin:0!important;white-space:normal;line-height:1.2;padding:.7rem .85rem!important;border-radius:.75rem!important;font-size:.88rem!important;font-weight:700!important;position:static!important;float:none!important;left:auto!important;right:auto!important;transform:none!important;background:#ffd380!important;color:#2c3d2e!important;border:0!important;box-shadow:none!important;text-align:center}" +
      "#beldi-wa-fab{position:fixed;inset-inline-end:1.1rem;bottom:1.1rem;z-index:9999;width:56px;height:56px;border-radius:50%;background:#25D366;display:grid;place-items:center;box-shadow:0 10px 28px rgba(37,211,102,.45);transition:transform .2s ease,box-shadow .2s ease}" +
      "#beldi-wa-fab:hover{transform:scale(1.06);box-shadow:0 14px 32px rgba(37,211,102,.55)}" +
      "#products-beldi,#oil-beldi,#honey-beldi,#story-beldi{scroll-margin-top:100px}" +
      ".product-carousel-loader,.product-carousel--loading-init{display:none!important;opacity:0!important}";
    document.head.appendChild(s);
    if (!document.querySelector('link[href*="Cairo"]')) {
      var l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap";
      document.head.appendChild(l);
    }
  }

  function applyAll(force) {
    if (!window.BELDI_I18N) return;
    injectStyle();
    applyLangAttrs();
    rebrandLogo();
    rebrandNav();
    rebrandLangSwitcher();
    rebrandHero();
    rebrandSections();
    rebuildProducts();
    injectWhatsAppFab();
    rebrandFooter();
    hideItalianOnly();

    var area = document.querySelector(".area-rag-1");
    if (area) {
      area.id = "oil-beldi";
      var blocks = area.querySelectorAll(".area-rag-1__item");
      if (blocks[1]) blocks[1].id = "honey-beldi";
      if (blocks[2]) blocks[2].id = "story-beldi";
    }
    appliedOnce = true;
  }

  function boot() {
    // Wait for theme.js so we can override its carousel after it runs
    setTimeout(function () {
      applyAll();
    }, 100);
    setTimeout(function () {
      applyAll();
    }, 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("load", function () {
    setTimeout(function () {
      applyAll();
    }, 200);
  });
})();

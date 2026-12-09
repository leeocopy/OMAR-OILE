(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Links + cart stub ----
  document.querySelectorAll('a[href*="olioalbori.com"]').forEach(function (a) {
    try {
      var u = new URL(a.href, location.origin);
      if (u.hostname.replace(/^www\./, "") === "olioalbori.com") {
        a.href = u.pathname + u.search + u.hash;
      }
    } catch (_) {}
  });

  window.wc_add_to_cart_params = window.wc_add_to_cart_params || {
    ajax_url: "#",
    wc_ajax_url: "#",
    cart_url: "/carrello/",
    checkout_url: "/checkout/",
  };

  document.addEventListener(
    "click",
    function (e) {
      var t = e.target.closest(
        ".ajax_add_to_cart, .single_add_to_cart_button, a.add_to_cart_button"
      );
      if (!t) return;
      e.preventDefault();
      t.classList.add("added");
    },
    true
  );

  function killCookies() {
    [
      "#iubenda-cs-banner",
      ".iubenda-cs-container",
      "#iubenda-iframe",
      ".iubenda-cs-overlay",
    ].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.remove();
      });
    });
  }
  killCookies();
  new MutationObserver(killCookies).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // Unstick product carousel if loader left it hidden
  document
    .querySelectorAll(".product-carousel--loading-init, .product-carousel--loading")
    .forEach(function (el) {
      el.classList.remove("product-carousel--loading-init");
      el.classList.remove("product-carousel--loading");
    });
  document.querySelectorAll(".product-carousel-loader").forEach(function (el) {
    el.remove();
  });

  if (reduce) return;

  // ---- Hero entrance ----
  function markHero() {
    var hero = document.querySelector(
      ".home-hero, .page-hero, .hero, section.home-section-hero, .wp-block-cover"
    );
    // Home first viewport: h1 + lead + CTAs inside first content block
    var h1 = document.querySelector("h1");
    if (h1 && !h1.classList.contains("albori-hero-anim")) {
      h1.classList.add("albori-hero-anim");
      var lead = h1.nextElementSibling;
      if (lead && (lead.matches("p") || lead.classList.contains("lead"))) {
        lead.classList.add("albori-hero-anim", "albori-hero-anim--delay-1");
      }
      var cta = document.querySelector(".main-cta, .home-hero__cta, .hero-cta");
      if (cta) cta.classList.add("albori-hero-anim", "albori-hero-anim--delay-2");
      else {
        document
          .querySelectorAll('a[href*="prodotti"], a[href*="shop"], .btn-primary')
          .forEach(function (a, i) {
            if (i > 1) return;
            if (a.closest("header, footer, .site-menu-overlay")) return;
            a.classList.add(
              "albori-hero-anim",
              i === 0 ? "albori-hero-anim--delay-2" : "albori-hero-anim--delay-3"
            );
          });
      }
    }
    if (hero) hero.classList.add("albori-hero-ready");
  }

  // ---- Decorative float (mobile / until Rellax) ----
  function markFloat() {
    [
      ".home-section-1__img-ulivo",
      ".home-section-1__img-foglia1",
      ".home-section-1__img-foglia2",
    ].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.classList.add("albori-float");
    });
  }

  // ---- Scroll reveal ----
  function prepareReveals() {
    var selectors = [
      "h2",
      ".home-section-1__description-text",
      ".home-section-1__img-main",
      ".area-rag-1__item",
      ".area-rag-1__text",
      ".product-carousel",
      ".press-area__block",
      ".woocommerce ul.products li.product",
      "main section",
      "#content section",
      ".entry-content > *",
    ];

    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el, idx) {
        if (el.closest("header, .site-header, .site-menu-overlay, footer")) return;
        if (el.classList.contains("albori-hero-anim")) return;
        if (el.classList.contains("albori-reveal")) return;
        if (el.classList.contains("rellax")) return; // avoid fighting parallax
        if (el.querySelector(".albori-reveal") && el.matches("main section, #content section"))
          return;

        el.classList.add("albori-reveal");
        if (idx % 3 === 1) el.classList.add("albori-reveal--left");
        else if (idx % 3 === 2) el.classList.add("albori-reveal--scale");
      });
    });
  }

  function revealIfVisible(el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.98 && r.bottom > 40) {
      el.classList.add("is-inview");
      return true;
    }
    return false;
  }

  function observeReveals() {
    var nodes = document.querySelectorAll(".albori-reveal");
    if (!nodes.length) return;

    nodes.forEach(revealIfVisible);

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (el) {
        el.classList.add("is-inview");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        });
      },
      { root: null, rootMargin: "0px 0px -5% 0px", threshold: 0.05 }
    );

    nodes.forEach(function (el) {
      if (!el.classList.contains("is-inview")) io.observe(el);
    });
  }

  // ---- Ensure Rellax (theme inits on window.onload if width > 1024) ----
  var rellaxInstance = null;
  function ensureRellax() {
    if (typeof window.Rellax !== "function") return;
    if (window.innerWidth <= 1024) {
      document.documentElement.classList.remove("albori-rellax-on");
      return;
    }
    try {
      if (rellaxInstance && rellaxInstance.destroy) rellaxInstance.destroy();
      rellaxInstance = new window.Rellax(".rellax");
      document.documentElement.classList.add("albori-rellax-on");
    } catch (_) {}
  }

  // ---- Payoff horizontal scrub (mirrors theme.js d()) ----
  function payoffScrub() {
    var el = document.querySelector(".payoff-text");
    if (!el || !window.jQuery) return;
    var $ = window.jQuery;
    var $el = $(el);
    $(window)
      .off("scroll.alboriPayoff")
      .on("scroll.alboriPayoff", function () {
        var t = $el.offset().top;
        var wh = $(window).height();
        var st = $(this).scrollTop();
        if (st + wh > t && st < t + $el.height()) {
          var pct = ((st - (t - wh)) * 100) / wh;
          $el.css({ transform: "translateX(-" + pct / 1.75 + "%)" });
        }
      });
  }

  // ---- Header scrolled class ----
  function headerScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function tick() {
      if (window.scrollY > 24) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    }
    tick();
    window.addEventListener("scroll", tick, { passive: true });
  }

  function ensureCss() {
    if (document.querySelector('link[href*="animations.css"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "/animations.css";
    document.head.appendChild(l);
  }

  function boot() {
    ensureCss();
    markHero();
    markFloat();
    prepareReveals();
    observeReveals();
    headerScroll();
    // Wait a tick for theme.js Rellax / slick
    setTimeout(function () {
      ensureRellax();
      payoffScrub();
      observeReveals();
    }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.addEventListener("load", function () {
    ensureRellax();
    payoffScrub();
    // Re-check reveals that entered while loading
    document.querySelectorAll(".albori-reveal").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) el.classList.add("is-inview");
    });
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(ensureRellax, 200);
  });
})();

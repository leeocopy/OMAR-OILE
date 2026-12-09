(function () {
  "use strict";

  var SUPPORTED = ["ar", "fr", "en"];
  var cart = loadCart();

  function detectLang() {
    var params = new URLSearchParams(location.search);
    var q = params.get("lang");
    if (SUPPORTED.includes(q)) return q;
    var path = location.pathname.split("/").filter(Boolean)[0];
    if (SUPPORTED.includes(path)) return path;
    var saved = localStorage.getItem("beldi-lang");
    if (SUPPORTED.includes(saved)) return saved;
    var nav = (navigator.language || "ar").slice(0, 2).toLowerCase();
    if (nav === "ar" || nav === "fr" || nav === "en") return nav;
    return "ar";
  }

  function t() {
    return window.BELDI_I18N[state.lang] || window.BELDI_I18N.ar;
  }

  var state = {
    lang: detectLang(),
    filter: "all",
  };

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem("beldi-cart") || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem("beldi-cart", JSON.stringify(cart));
    renderCartCount();
  }

  // Eastern Arabic-Indic digits: ٠١٢٣٤٥٦٧٨٩
  function toArabicDigits(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return "٠١٢٣٤٥٦٧٨٩"[d];
    });
  }

  function formatNumber(n) {
    var dict = t();
    var formatted = Number(n).toLocaleString(dict.locale === "ar" ? "ar-MA" : dict.locale);
    if (state.lang === "ar") return toArabicDigits(formatted);
    return formatted;
  }

  function money(n) {
    var dict = t();
    return formatNumber(n) + " " + dict.mad;
  }

  var PRODUCT_IMAGES = {
    "oil-500": "assets/beldi-oil-1l-blank-clean.jpg",
    "oil-1l": "assets/beldi-oil-1l-blank-clean.jpg",
    "oil-5l": "assets/beldi-oil-5l-unbranded.jpg",
    "honey-thyme": "assets/beldi-honey-unbranded.jpg",
    "honey-orange": "assets/beldi-honey-unbranded.jpg",
    "honey-mountain": "assets/beldi-honey-unbranded.jpg",
    "pack-gift": "assets/beldi-oil-5l-unbranded.jpg",
  };

  function productVisual(p) {
    var src = PRODUCT_IMAGES[p.id];
    if (src) {
      return (
        '<img class="card__photo" src="' +
        src +
        '" alt="' +
        p.name +
        '" loading="lazy">'
      );
    }
    if (p.cat === "honey") {
      return '<div class="card__icon honey-jar" aria-hidden="true"></div>';
    }
    return '<div class="card__icon" aria-hidden="true"></div>';
  }

  function renderProducts() {
    var dict = t();
    var list = dict.products.filter(function (p) {
      if (state.filter === "all") return true;
      if (state.filter === "pack") return p.cat === "pack";
      return p.cat === state.filter;
    });

    return list
      .map(function (p) {
        return (
          '<article class="card reveal" data-id="' +
          p.id +
          '">' +
          '<div class="card__media ' +
          (p.cat === "honey" ? "honey" : "") +
          '">' +
          (p.badge
            ? '<span class="card__badge">' + p.badge + "</span>"
            : "") +
          productVisual(p) +
          "</div>" +
          "<h3>" +
          p.name +
          "</h3>" +
          "<p>" +
          p.desc +
          "</p>" +
          '<div class="card__row"><span class="price">' +
          money(p.price) +
          '</span><button class="btn btn-primary" data-add="' +
          p.id +
          '">' +
          dict.addToCart +
          "</button></div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderFaqs() {
    return t()
      .faqs.map(function (f) {
        return (
          '<details class="faq-item reveal"><summary>' +
          f.q +
          "</summary><p>" +
          f.a +
          "</p></details>"
        );
      })
      .join("");
  }

  function render() {
    var dict = t();
    document.documentElement.lang = dict.locale;
    document.documentElement.dir = dict.dir;
    localStorage.setItem("beldi-lang", state.lang);

    document.title =
      dict.brand + " — " + dict.brandTag + " | " + dict.hero.title;

    document.body.innerHTML =
      '<header class="site-header" id="top">' +
      '<div class="site-header__inner">' +
      '<a class="brand" href="#top"><span class="brand__name">' +
      dict.brand +
      '</span><span class="brand__tag">' +
      dict.brandTag +
      "</span></a>" +
      '<nav class="nav" aria-label="main">' +
      '<a href="#top">' +
      dict.nav.home +
      "</a>" +
      '<a href="#products">' +
      dict.nav.products +
      "</a>" +
      '<a href="#oil">' +
      dict.nav.oil +
      "</a>" +
      '<a href="#honey">' +
      dict.nav.honey +
      "</a>" +
      '<a href="#story">' +
      dict.nav.story +
      "</a>" +
      '<a href="#faq">' +
      dict.nav.faq +
      "</a>" +
      '<a href="#contact">' +
      dict.nav.contact +
      "</a>" +
      "</nav>" +
      '<div class="header-actions">' +
      '<div class="lang-switch" role="group" aria-label="language">' +
      '<button type="button" data-lang="ar" class="' +
      (state.lang === "ar" ? "is-active" : "") +
      '">ع</button>' +
      '<button type="button" data-lang="fr" class="' +
      (state.lang === "fr" ? "is-active" : "") +
      '">FR</button>' +
      '<button type="button" data-lang="en" class="' +
      (state.lang === "en" ? "is-active" : "") +
      '">EN</button>' +
      "</div>" +
      '<button class="cart-btn" type="button" data-open-cart>' +
      dict.nav.shop +
      " <span id=\"cart-count\">0</span></button>" +
      '<button class="menu-btn" type="button" data-open-menu>☰</button>' +
      "</div></div></header>" +
      '<div class="mobile-nav" id="mobile-nav">' +
      '<a href="#products" data-close-menu>' +
      dict.nav.products +
      "</a>" +
      '<a href="#oil" data-close-menu>' +
      dict.nav.oil +
      "</a>" +
      '<a href="#honey" data-close-menu>' +
      dict.nav.honey +
      "</a>" +
      '<a href="#story" data-close-menu>' +
      dict.nav.story +
      "</a>" +
      '<a href="#faq" data-close-menu>' +
      dict.nav.faq +
      "</a>" +
      '<a href="#contact" data-close-menu>' +
      dict.nav.contact +
      "</a>" +
      "</div>" +
      '<main>' +
      '<section class="hero">' +
      '<div class="container hero__grid">' +
      '<div class="hero__copy">' +
      '<div class="hero__eyebrow reveal">🇲🇦 ' +
      (state.lang === "ar" ? "١٠٠٪ مغربي · بلدي" : state.lang === "fr" ? "100 % Maroc · Beldi" : "100% Morocco · Beldi") +
      "</div>" +
      "<h1 class=\"reveal\">" +
      dict.hero.title +
      "</h1>" +
      '<p class="hero__lead reveal">' +
      dict.hero.lead +
      "</p>" +
      '<div class="cta-row reveal">' +
      '<a class="btn btn-primary" href="#products">' +
      dict.hero.ctaShop +
      "</a>" +
      '<a class="btn btn-ghost" href="#oil">' +
      dict.hero.ctaStory +
      "</a>" +
      "</div></div>" +
      '<div class="hero__visual reveal">' +
      '<img class="main" src="assets/beldi-oil-5l-unbranded.jpg" alt="' +
      dict.hero.title +
      '">' +
      '<img class="deco deco-ulivo" src="assets/home-section-1-ulivo.png" alt="">' +
      '<img class="deco deco-leaf-1" src="assets/home-section-1-foglia01.png" alt="">' +
      '<img class="deco deco-leaf-2" src="assets/home-section-1-foglia02.png" alt="">' +
      "</div></div></section>" +
      '<section class="section" id="trust">' +
      '<div class="container split">' +
      '<div><p class="eyebrow reveal">' +
      dict.brandTag +
      "</p><h2 class=\"reveal\">" +
      dict.trust.title +
      "</h2><p class=\"reveal\">" +
      dict.trust.text +
      '</p></div>' +
      '<img class="reveal" src="assets/Frangitura_1280x1920-600x800.webp" alt="">' +
      "</div></section>" +
      '<section class="section section--green" id="oil">' +
      '<div class="container split">' +
      '<img class="reveal" src="assets/beldi-oil-5l-unbranded.jpg" alt="">' +
      "<div><p class=\"eyebrow reveal\">" +
      dict.oilSection.eyebrow +
      "</p><h2 class=\"reveal\">" +
      dict.oilSection.title +
      "</h2><p class=\"reveal\">" +
      dict.oilSection.text +
      '</p><a class="btn btn-primary reveal" href="#products" data-filter="oil">' +
      dict.oilSection.cta +
      "</a></div></div></section>" +
      '<section class="section section--honey" id="honey">' +
      '<div class="container split">' +
      "<div><p class=\"eyebrow reveal\" style=\"color:var(--honey)\">" +
      dict.honeySection.eyebrow +
      "</p><h2 class=\"reveal\">" +
      dict.honeySection.title +
      "</h2><p class=\"reveal\">" +
      dict.honeySection.text +
      '</p><a class="btn btn-primary reveal" href="#products" data-filter="honey">' +
      dict.honeySection.cta +
      "</a></div>" +
      '<img class="reveal" src="assets/beldi-honey-unbranded.jpg" alt="">' +
      "</div></section>" +
      '<section class="section" id="products">' +
      '<div class="container">' +
      "<h2 class=\"reveal\">" +
      dict.productsTitle +
      "</h2><p class=\"reveal\">" +
      dict.productsLead +
      "</p>" +
      '<div class="filters reveal">' +
      '<button type="button" data-filter="all" class="' +
      (state.filter === "all" ? "is-active" : "") +
      '">' +
      dict.nav.products +
      "</button>" +
      '<button type="button" data-filter="oil" class="' +
      (state.filter === "oil" ? "is-active" : "") +
      '">' +
      dict.nav.oil +
      "</button>" +
      '<button type="button" data-filter="honey" class="' +
      (state.filter === "honey" ? "is-active" : "") +
      '">' +
      dict.nav.honey +
      "</button>" +
      '<button type="button" data-filter="pack" class="' +
      (state.filter === "pack" ? "is-active" : "") +
      '">🎁</button>' +
      "</div>" +
      '<div class="product-grid" id="product-grid">' +
      renderProducts() +
      "</div></div></section>" +
      '<section class="section" id="story">' +
      '<div class="container split">' +
      '<img class="reveal" src="assets/cesta.png" alt="">' +
      "<div><h2 class=\"reveal\">" +
      dict.story.title +
      "</h2><p class=\"reveal\">" +
      dict.story.text +
      "</p></div></div></section>" +
      '<section class="section" id="faq">' +
      '<div class="container"><h2 class="reveal">' +
      dict.faqTitle +
      '</h2><div class="faq-list">' +
      renderFaqs() +
      "</div></div></section>" +
      '<section class="section" id="contact">' +
      '<div class="container"><h2 class="reveal">' +
      dict.contactTitle +
      '</h2><p class="reveal">' +
      dict.contactLead +
      '</p><form class="contact-box reveal" onsubmit="event.preventDefault(); this.reset(); alert(\'✓\');">' +
      '<input required name="name" placeholder="Name / الاسم / Nom">' +
      '<input required type="email" name="email" placeholder="Email">' +
      '<textarea required name="msg" placeholder="Message"></textarea>' +
      '<button class="btn btn-primary" type="submit">' +
      dict.nav.contact +
      "</button></form></div></section>" +
      "</main>" +
      '<footer class="site-footer"><div class="container">' +
      '<div class="site-footer__grid">' +
      "<div><div class=\"footer-brand\">" +
      dict.brand +
      "</div><div>" +
      dict.footer.tagline +
      "</div></div>" +
      "<div><a href=\"#oil\">" +
      dict.nav.oil +
      "</a><br><a href=\"#honey\">" +
      dict.nav.honey +
      "</a><br><a href=\"#products\">" +
      dict.nav.shop +
      "</a></div>" +
      "<div><a href=\"#faq\">" +
      dict.nav.faq +
      "</a><br><a href=\"#contact\">" +
      dict.nav.contact +
      "</a></div>" +
      "</div><div class=\"footer-copy\">" +
      dict.footer.rights +
      "</div></div></footer>" +
      '<div class="cart-drawer" id="cart-drawer">' +
      '<div class="cart-drawer__backdrop" data-close-cart></div>' +
      '<aside class="cart-drawer__panel" aria-label="cart">' +
      "<h3>" +
      dict.nav.shop +
      '</h3><div id="cart-lines"></div>' +
      '<div id="cart-total" style="font-weight:800;margin-top:auto"></div>' +
      '<button class="btn btn-primary" type="button" data-close-cart>WhatsApp / Order</button>' +
      "</aside></div>";

    bind();
    renderCartCount();
    renderCartLines();
    observeReveal();
    syncUrl();
  }

  function syncUrl() {
    var url = new URL(location.href);
    url.searchParams.set("lang", state.lang);
    history.replaceState({}, "", url.pathname + "?" + url.searchParams.toString() + location.hash);
  }

  function cartCount() {
    return cart.reduce(function (s, l) {
      return s + l.qty;
    }, 0);
  }

  function renderCartCount() {
    var el = document.getElementById("cart-count");
    if (!el) return;
    var n = cartCount();
    el.textContent = state.lang === "ar" ? toArabicDigits(n) : String(n);
  }

  function renderCartLines() {
    var box = document.getElementById("cart-lines");
    var totalEl = document.getElementById("cart-total");
    if (!box) return;
    var dict = t();
    if (!cart.length) {
      box.innerHTML = '<p class="cart-empty">—</p>';
      if (totalEl) totalEl.textContent = "";
      return;
    }
    var total = 0;
    box.innerHTML = cart
      .map(function (line) {
        var p = dict.products.find(function (x) {
          return x.id === line.id;
        });
        if (!p) return "";
        total += p.price * line.qty;
        var qtyLabel = state.lang === "ar" ? toArabicDigits(line.qty) : String(line.qty);
        return (
          '<div class="cart-line"><div>' +
          p.name +
          " × " +
          qtyLabel +
          "</div><div>" +
          money(p.price * line.qty) +
          "</div></div>"
        );
      })
      .join("");
    if (totalEl) totalEl.textContent = money(total);
  }

  function addToCart(id) {
    var line = cart.find(function (l) {
      return l.id === id;
    });
    if (line) line.qty += 1;
    else cart.push({ id: id, qty: 1 });
    saveCart();
    renderCartLines();
  }

  function bind() {
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.lang = btn.getAttribute("data-lang");
        render();
      });
    });

    document.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        var f = btn.getAttribute("data-filter");
        if (!f) return;
        state.filter = f;
        if (btn.tagName === "A") {
          // navigation then re-render products only
          setTimeout(function () {
            var grid = document.getElementById("product-grid");
            if (grid) grid.innerHTML = renderProducts();
            document.querySelectorAll(".filters [data-filter]").forEach(function (b) {
              b.classList.toggle("is-active", b.getAttribute("data-filter") === state.filter);
            });
            observeReveal();
            bindProductAdds();
          }, 0);
          return;
        }
        e.preventDefault();
        var grid = document.getElementById("product-grid");
        if (grid) grid.innerHTML = renderProducts();
        document.querySelectorAll(".filters [data-filter]").forEach(function (b) {
          b.classList.toggle("is-active", b.getAttribute("data-filter") === state.filter);
        });
        observeReveal();
        bindProductAdds();
      });
    });

    bindProductAdds();

    var drawer = document.getElementById("cart-drawer");
    document.querySelectorAll("[data-open-cart]").forEach(function (b) {
      b.addEventListener("click", function () {
        drawer.classList.add("is-open");
        renderCartLines();
      });
    });
    document.querySelectorAll("[data-close-cart]").forEach(function (b) {
      b.addEventListener("click", function () {
        drawer.classList.remove("is-open");
      });
    });

    var menu = document.getElementById("mobile-nav");
    document.querySelectorAll("[data-open-menu]").forEach(function (b) {
      b.addEventListener("click", function () {
        menu.classList.toggle("is-open");
      });
    });
    document.querySelectorAll("[data-close-menu]").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
      });
    });

    var header = document.querySelector(".site-header");
    window.addEventListener(
      "scroll",
      function () {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 20);
      },
      { passive: true }
    );
  }

  function bindProductAdds() {
    document.querySelectorAll("[data-add]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        addToCart(btn.getAttribute("data-add"));
        document.getElementById("cart-drawer").classList.add("is-open");
      });
    });
  }

  function observeReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
    );
    nodes.forEach(function (n) {
      var r = n.getBoundingClientRect();
      if (r.top < innerHeight * 0.95) n.classList.add("is-in");
      else io.observe(n);
    });
  }

  render();
})();

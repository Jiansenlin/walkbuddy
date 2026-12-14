(function () {
  "use strict";

  var LANG = "en";
  var products = window.PRODUCT_DATA.products;
  var dict = window.I18N;
  var WA_NUMBER = "8613713892558"; // digits only, country code 86 + phone, no "+"
  var EMAIL = "walkbuddy@163.com"; // contact email
  var currentSubject = ""; // pre-filled subject for the mailto fallback

  function mailLink(subject) {
    return "mailto:" + EMAIL + (subject ? "?subject=" + encodeURIComponent(subject) : "");
  }

  function t(key) {
    return (dict[LANG] && dict[LANG][key]) || dict.en[key] || key;
  }
  function L(obj) {
    if (obj && typeof obj === "object" && ("zh" in obj || "en" in obj)) {
      return obj[LANG] || obj.en || obj.zh || "";
    }
    return obj || "";
  }
  function waLink(text) {
    var msg = text ? "?text=" + encodeURIComponent(text) : "";
    return "https://wa.me/" + WA_NUMBER + msg;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // ---------- Static i18n ----------
  function applyStaticI18n() {
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (node) {
      node.innerHTML = t(node.getAttribute("data-i18n-html"));
    });
    document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
    document.getElementById("langActive").textContent = LANG === "en" ? "EN" : "中";
    document.getElementById("langOther").textContent = LANG === "en" ? "中" : "EN";

    var waText = t("modal.inquire");
    document.getElementById("contactWhatsapp").href = waLink(
      LANG === "en" ? "Hi! I'm interested in your pet products." : "你好！我想咨询你们的宠物用品。"
    );
    document.getElementById("waFloat").href = waLink();
    document.getElementById("contactPhone").innerHTML =
      (LANG === "en" ? "Or email us at " : "或发邮件至 ") +
      '<button type="button" class="contact-mail js-open-email" data-subject="' +
      (LANG === "en" ? "Hello WalkBuddy" : "你好 WalkBuddy") + '">' + EMAIL + "</button>";
    // set mailto for the fallback link inside email modal
    var em = document.getElementById("emailMailto");
    if (em) em.href = mailLink(currentSubject);
    document.getElementById("year").textContent = new Date().getFullYear();
  }

  // ---------- Product cards ----------
  function renderCards() {
    var grid = document.getElementById("productGrid");
    grid.innerHTML = "";
    products.forEach(function (p, idx) {
      var card = el("article", "product-card reveal");
      card.style.setProperty("--delay", (idx % 3) * 0.08 + "s");
      card.setAttribute("data-id", p.id);

      var features = (p.features || []).slice(0, 3).map(function (f) {
        return '<span class="chip">✓ ' + L(f) + "</span>";
      }).join("");

      card.innerHTML =
        '<div class="card-media">' +
          '<img src="assets/img/' + p.cover + '" alt="' + L(p.name) + '" loading="lazy" />' +
          '<span class="card-cat">' + L(p.cat) + "</span>" +
          '<span class="card-count">📷 ' + p.mains.length + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          '<h3>' + L(p.name) + "</h3>" +
          '<p class="card-tagline">' + L(p.tagline) + "</p>" +
          '<div class="card-chips">' + features + "</div>" +
          '<div class="card-actions">' +
            '<button class="btn btn-primary btn-view" data-i18n="card.view">' + t("card.view") + "</button>" +
            '<a class="btn btn-icon-wa" href="' + waLink("Hi! I'd like to know more about: " + L(p.name)) + '" aria-label="WhatsApp">' +
              '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.8 9.8 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2z"/></svg>' +
            "</a>" +
          "</div>" +
        "</div>";

      card.querySelector(".btn-view").addEventListener("click", function () { openModal(p.id); });
      card.querySelector(".card-media").addEventListener("click", function () { openModal(p.id); });
      grid.appendChild(card);
    });
  }

  // ---------- Modal ----------
  var modal = document.getElementById("modal");
  var modalBody = document.getElementById("modalBody");
  var activeTab = "main";
  var lightboxImg = null;

  function openModal(id) {
    var p = products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    activeTab = "main";
    renderModal(p);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function tabMarkup(p) {
    var tabs = [
      { key: "main", label: t("modal.main"), count: p.mains.length },
      { key: "sku", label: t("modal.sku"), count: p.skus.length },
      { key: "details", label: t("modal.details"), count: p.details.length },
    ].filter(function (x) { return x.count > 0; });
    return tabs.map(function (x) {
      return '<button class="modal-tab' + (activeTab === x.key ? " active" : "") + '" data-tab="' + x.key + '">' + x.label + " <span>(" + x.count + ")</span></button>";
    }).join("");
  }

  function galleryMarkup(p) {
    var imgs, isSku = false;
    if (activeTab === "main") imgs = p.mains.map(function (f) { return { img: f }; });
    else if (activeTab === "sku") { imgs = p.skus; isSku = true; }
    else imgs = p.details.map(function (f) { return { img: f }; });

    if (!imgs.length) return '<p class="modal-empty">' + t("modal.desc") + "</p>";
    return '<div class="gallery-grid">' + imgs.map(function (item, i) {
      var img = item.img;
      var name = isSku && item.name ? L(item.name) : "";
      return '<figure class="gallery-item' + (isSku ? " sku-item" : "") + '" data-src="assets/img/' + img + '">' +
        '<img src="assets/img/' + img + '" alt="' + (name || L(p.name)) + '" loading="lazy" />' +
        (name ? '<figcaption>' + name + "</figcaption>" : "") +
        '<span class="zoom-hint">🔍</span>' +
      "</figure>";
    }).join("") + "</div>";
  }

  function renderModal(p) {
    var features = (p.features || []).map(function (f) {
      return '<li>✓ ' + L(f) + "</li>";
    }).join("");

    modalBody.innerHTML =
      '<div class="modal-head">' +
        '<div class="modal-title-wrap">' +
          '<span class="eyebrow">' + L(p.cat) + "</span>" +
          '<h2>' + L(p.name) + "</h2>" +
          '<p class="modal-tagline">' + L(p.tagline) + "</p>" +
        "</div>" +
        '<div class="modal-cta">' +
          '<a class="btn btn-whatsapp" href="' + waLink(
            LANG === "en" ? "Hi! I'm interested in " + L(p.name) + ". Please send me the price and details." : "你好！我对" + L(p.name) + "感兴趣，请发我价格和详情。"
          ) + '">' +
            '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.8 9.8 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2z"/></svg>' +
            t("modal.inquire") +
          "</a>" +
          '<button class="btn btn-email js-open-email" type="button" data-subject="' +
            (LANG === "en" ? "Product Inquiry: " + L(p.name) : "产品咨询：" + L(p.name)) + '">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 6l10 7 10-7"/></svg>' +
            t("modal.email") +
          "</button>" +
        "</div>" +
      "</div>" +
      '<div class="modal-info">' +
        '<div class="modal-desc">' +
          '<h4>' + t("modal.desc") + "</h4>" +
          "<p>" + L(p.desc) + "</p>" +
          '<h4>' + t("modal.features") + "</h4>" +
          "<ul class='feature-list'>" + features + "</ul>" +
        "</div>" +
      "</div>" +
      '<div class="modal-tabs" id="modalTabs">' + tabMarkup(p) + "</div>" +
      '<div class="modal-gallery" id="modalGallery">' + galleryMarkup(p) + "</div>";

    // Tab handlers
    document.querySelectorAll(".modal-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeTab = btn.getAttribute("data-tab");
        document.querySelectorAll(".modal-tab").forEach(function (b) { b.classList.toggle("active", b === btn); });
        document.getElementById("modalGallery").innerHTML = galleryMarkup(p);
        bindZoom();
      });
    });
    bindZoom();
  }

  function bindZoom() {
    document.querySelectorAll(".gallery-item").forEach(function (fig) {
      fig.addEventListener("click", function () { openLightbox(fig.getAttribute("data-src")); });
    });
  }

  // ---------- Lightbox ----------
  function openLightbox(src) {
    if (!lightboxImg) {
      lightboxImg = el("img");
      lightboxImg.className = "lightbox-img";
      var lb = el("div", "lightbox", "");
      lb.id = "lightbox";
      lb.appendChild(lightboxImg);
      lb.addEventListener("click", function () { lb.classList.remove("show"); });
      document.body.appendChild(lb);
    }
    lightboxImg.src = src;
    document.getElementById("lightbox").classList.add("show");
  }

  // ---------- Events ----------
  document.getElementById("langSwitch").addEventListener("click", function () {
    LANG = LANG === "en" ? "zh" : "en";
    applyStaticI18n();
    renderCards();
    // save preference
    try { localStorage.setItem("walkbuddy-lang", LANG); } catch (e) {}
  });

  modal.querySelectorAll("[data-close]").forEach(function (node) {
    node.addEventListener("click", closeModal);
  });

  // ---------- Email contact modal ----------
  var emailModal = document.getElementById("emailModal");
  function openEmailModal(subject) {
    currentSubject = subject || "";
    var em = document.getElementById("emailMailto");
    if (em) em.href = mailLink(currentSubject);
    document.getElementById("emailCopyTip").textContent = "";
    emailModal.classList.add("open");
    emailModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeEmailModal() {
    emailModal.classList.remove("open");
    emailModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  emailModal.querySelectorAll("[data-email-close]").forEach(function (node) {
    node.addEventListener("click", closeEmailModal);
  });
  // Delegate clicks on all ".js-open-email" elements (including dynamically rendered modal buttons)
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest(".js-open-email");
    if (trigger) {
      e.preventDefault();
      openEmailModal(trigger.getAttribute("data-subject") || "");
    }
  });
  // Copy-to-clipboard with fallback
  document.getElementById("copyEmailBtn").addEventListener("click", function () {
    var btn = this;
    var tip = document.getElementById("emailCopyTip");
    function done() {
      tip.textContent = t("emailModal.copied");
      tip.classList.add("ok");
      var old = btn.textContent;
      btn.textContent = t("emailModal.copied");
      setTimeout(function () { btn.textContent = old; tip.textContent = ""; tip.classList.remove("ok"); }, 2200);
    }
    function fail() {
      tip.textContent = t("emailModal.copyFail");
      tip.classList.remove("ok");
    }
    function legacyCopy() {
      var ta = document.createElement("textarea");
      ta.value = EMAIL;
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, EMAIL.length);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      if (ok) done(); else fail();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done).catch(legacyCopy);
    } else {
      legacyCopy();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
      closeEmailModal();
      var lb = document.getElementById("lightbox");
      if (lb) lb.classList.remove("show");
    }
  });

  // ---------- Reveal on scroll ----------
  function setupReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("visible"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (i) { obs.observe(i); });
  }

  // ---------- Header scroll ----------
  window.addEventListener("scroll", function () {
    document.getElementById("siteHeader").classList.toggle("scrolled", window.scrollY > 30);
  });

  // ---------- Init ----------
  function init() {
    try {
      var saved = localStorage.getItem("walkbuddy-lang");
      if (saved === "zh" || saved === "en") LANG = saved;
    } catch (e) {}
    applyStaticI18n();
    renderCards();
    setupReveal();
  }
  init();
})();

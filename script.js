(function () {
  "use strict";

  var storageKey = "proSewerClientReviewV2";
  var cards = Array.prototype.slice.call(document.querySelectorAll(".review-card"));
  var state = loadState();

  function loadState() {
    try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
    catch (error) { return {}; }
  }

  function saveState() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch (error) {}
  }

  function buildSummary() {
    var lines = ["Pro Sewer Repair Marketing Package Review", "Date: " + new Date().toLocaleDateString(), ""];
    cards.forEach(function (card, index) {
      var id = card.getAttribute("data-review-id");
      var title = card.getAttribute("data-title");
      var item = state[id] || {};
      var decision = item.choice === "approved" ? "APPROVED" : item.choice === "changes" ? "NEEDS CHANGES" : "NOT REVIEWED";
      lines.push((index + 1) + ". " + title + ": " + decision);
      if (item.notes) lines.push("   Notes: " + item.notes.trim());
    });
    lines.push("", "Production PDFs remain locked until final approval.");
    return lines.join("\n");
  }

  function updateEmailLink() {
    var link = document.getElementById("emailSummary");
    if (!link) return;
    link.href = "mailto:babbledllc@gmail.com?subject=" + encodeURIComponent("Pro Sewer Repair marketing package review") + "&body=" + encodeURIComponent(buildSummary());
  }

  function renderReviewState() {
    cards.forEach(function (card) {
      var id = card.getAttribute("data-review-id");
      var item = state[id] || {};
      card.querySelectorAll("[data-choice]").forEach(function (button) {
        var selected = button.getAttribute("data-choice") === item.choice;
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      var notes = card.querySelector("textarea");
      if (notes && notes.value !== (item.notes || "")) notes.value = item.notes || "";
    });
    var reviewed = cards.filter(function (card) {
      var item = state[card.getAttribute("data-review-id")];
      return item && item.choice;
    }).length;
    var counter = document.getElementById("reviewedCount");
    if (counter) counter.textContent = String(reviewed);
    updateEmailLink();
  }

  document.querySelectorAll(".view-switch").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var button = event.target.closest(".view-button");
      if (!button) return;
      var card = group.closest(".review-card");
      var image = card.querySelector(".mockup-image");
      image.src = button.getAttribute("data-src");
      image.alt = button.getAttribute("data-alt");
      group.querySelectorAll(".view-button").forEach(function (candidate) {
        var active = candidate === button;
        candidate.classList.toggle("active", active);
        candidate.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });
  });

  cards.forEach(function (card) {
    var id = card.getAttribute("data-review-id");
    card.querySelectorAll("[data-choice]").forEach(function (button) {
      button.addEventListener("click", function () {
        state[id] = state[id] || {};
        state[id].choice = button.getAttribute("data-choice");
        saveState();
        renderReviewState();
      });
    });
    var notes = card.querySelector("textarea");
    if (notes) notes.addEventListener("input", function () {
      state[id] = state[id] || {};
      state[id].notes = notes.value;
      saveState();
      updateEmailLink();
    });
  });

  var dialog = document.getElementById("imageDialog");
  var dialogImage = document.getElementById("dialogImage");
  var dialogCaption = document.getElementById("dialogCaption");
  document.querySelectorAll(".enlarge-button").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!dialog || !dialogImage) return;
      var image = button.closest(".review-card").querySelector(".mockup-image");
      dialogImage.src = image.src;
      dialogImage.alt = image.alt;
      if (dialogCaption) dialogCaption.textContent = image.alt;
      dialog.showModal();
    });
  });
  var closeButton = document.querySelector(".dialog-close");
  if (closeButton && dialog) closeButton.addEventListener("click", function () { dialog.close(); });
  if (dialog) dialog.addEventListener("click", function (event) { if (event.target === dialog) dialog.close(); });

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var copied = document.execCommand("copy");
    document.body.removeChild(area);
    done(copied ? "Review summary copied." : "Copy was blocked. Use the email review button.");
  }

  var copyButton = document.getElementById("copySummary");
  if (copyButton) copyButton.addEventListener("click", function () {
    var summary = buildSummary();
    var status = document.getElementById("copyStatus");
    function done(message) { if (status) status.textContent = message; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(function () { done("Review summary copied."); }, function () { fallbackCopy(summary, done); });
    } else fallbackCopy(summary, done);
  });

  var resetButton = document.getElementById("resetReview");
  if (resetButton) resetButton.addEventListener("click", function () {
    if (!window.confirm("Clear all review choices and notes?")) return;
    state = {};
    saveState();
    renderReviewState();
    var status = document.getElementById("copyStatus");
    if (status) status.textContent = "Review reset.";
  });

  function addNavigationStyles() {
    if (document.getElementById("marketing-nav-style")) return;
    var style = document.createElement("style");
    style.id = "marketing-nav-style";
    style.textContent =
      '.primary-nav{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap}' +
      '.primary-nav a{position:relative;display:flex;align-items:center;gap:8px;min-height:44px;padding:9px 13px;border:1px solid #5c5c56;background:#181818;color:#fff!important;text-decoration:none!important;text-transform:uppercase;font-size:13px;font-weight:700;line-height:1.05;letter-spacing:.035em;transition:transform .15s ease,border-color .15s ease,background .15s ease}' +
      '.primary-nav a svg{width:17px;height:17px;flex:0 0 auto;color:#fdf300}' +
      '.primary-nav a::after{content:"→";margin-left:2px;color:#fdf300;font-size:15px}' +
      '.primary-nav a:hover,.primary-nav a:focus-visible{background:#262626;border-color:#fdf300;color:#fff!important;transform:translateY(-1px);outline:none}' +
      '.primary-nav a.nav-cta{background:#fdf300;color:#0b0b0b!important;border-color:#fdf300;box-shadow:0 0 0 2px rgba(253,243,0,.12)}' +
      '.primary-nav a.nav-cta svg,.primary-nav a.nav-cta::after{color:#0b0b0b}' +
      '.primary-nav a.nav-cta:hover,.primary-nav a.nav-cta:focus-visible{background:#fff200;color:#0b0b0b!important}' +
      '.review-stage-label{display:inline-block;margin:0 0 12px;padding:7px 10px;background:#fdf300;color:#0b0b0b;font-weight:700;text-transform:uppercase;font-size:13px;letter-spacing:.04em}' +
      '@media(max-width:980px){.header-inner{grid-template-columns:1fr!important;gap:10px!important;padding:12px 0}.primary-nav{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.primary-nav a{justify-content:flex-start;min-height:48px;padding:10px 12px;font-size:12px}.review-count{justify-self:start}}' +
      '@media(max-width:520px){.primary-nav{grid-template-columns:1fr}.primary-nav a{font-size:13px;min-height:50px}.site-header{position:relative!important}}';
    document.head.appendChild(style);
  }

  function clarifyMockupPage() {
    if (!cards.length) return;
    var intro = document.querySelector('.review-intro .intro-inner > div:first-child');
    if (intro && !intro.querySelector('.review-stage-label')) {
      var label = document.createElement('p');
      label.className = 'review-stage-label';
      label.textContent = 'Step 1 · Review Designs';
      intro.insertBefore(label, intro.firstChild);
    }
    var introCopy = document.querySelector('.review-intro .intro-copy');
    if (introCopy) {
      introCopy.innerHTML = 'Review all <strong>8 designs</strong>. For each piece, choose <strong>Approved</strong> or <strong>Needs Changes</strong>, then add notes if needed. Use the front/back or inside/outside controls to inspect each version.';
    }
    var lock = document.querySelector('.review-intro .production-lock span');
    if (lock) lock.innerHTML = '<strong>Review stage</strong> Complete your design choices below. Final production files are prepared after design and image approval.';
  }

  function addPacketNavigation() {
    addNavigationStyles();
    var nav = document.querySelector(".primary-nav");
    var isPricingPage = document.body.classList.contains("pricing-page");
    var isMockupsPage = cards.length > 0;
    var isInvoicePage = /invoice\.html$/i.test(window.location.pathname);

    if (nav && isPricingPage) {
      nav.innerHTML =
        '<a href="index.html#package"><i data-lucide="images"></i><span>Return to Mockups</span></a>' +
        '<a href="invoice.html"><i data-lucide="receipt-text"></i><span>View Invoice</span></a>' +
        '<a class="nav-cta" href="#payment"><i data-lucide="arrow-right-circle"></i><span>Project Terms + Payment</span></a>';
    } else if (nav && isMockupsPage) {
      nav.innerHTML = '<a href="invoice.html"><i data-lucide="receipt-text"></i><span>View Invoice</span></a>';
    } else if (nav && isInvoicePage) {
      nav.innerHTML =
        '<a href="index.html#package"><i data-lucide="images"></i><span>Return to Mockups</span></a>' +
        '<a class="nav-cta" href="pricing.html#payment"><i data-lucide="arrow-right-circle"></i><span>View Terms + Payment</span></a>';
    }

    var actions = document.querySelector("#review-notes .submit-actions");
    if (actions && isMockupsPage) {
      var oldConditions = actions.querySelector('[data-packet-link="conditions"]');
      if (oldConditions) oldConditions.remove();
      if (!actions.querySelector('[data-packet-link="invoice"]')) {
        var invoice = document.createElement("a");
        invoice.href = "invoice.html";
        invoice.className = "button-link";
        invoice.setAttribute("data-packet-link", "invoice");
        invoice.innerHTML = '<i data-lucide="receipt-text"></i>View Invoice';
        actions.insertBefore(invoice, actions.firstChild);
      }
    }
  }

  clarifyMockupPage();
  addPacketNavigation();
  renderReviewState();
  if (window.lucide) window.lucide.createIcons();
}());
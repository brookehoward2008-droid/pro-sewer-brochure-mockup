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

  function addPacketNavigation() {
    var nav = document.querySelector(".primary-nav");
    if (nav) {
      nav.innerHTML = '<a href="index.html#package">Mockups</a><a href="index.html#review-notes">Review</a><a href="invoice.html">Invoice</a><a href="pricing.html#payment">Conditions / Payment / Printers</a>';
    }
    var actions = document.querySelector("#review-notes .submit-actions");
    if (actions && !actions.querySelector('[data-packet-link="invoice"]')) {
      var invoice = document.createElement("a");
      invoice.href = "invoice.html";
      invoice.className = "button-link";
      invoice.setAttribute("data-packet-link", "invoice");
      invoice.innerHTML = '<i data-lucide="receipt-text"></i>Invoice';
      actions.insertBefore(invoice, actions.firstChild);

      var conditions = document.createElement("a");
      conditions.href = "pricing.html#payment";
      conditions.className = "button-link";
      conditions.setAttribute("data-packet-link", "conditions");
      conditions.innerHTML = '<i data-lucide="file-check-2"></i>Conditions / Payment / Printers';
      actions.insertBefore(conditions, actions.children[1] || null);
    }
  }

  function addPricingInvoice() {
    if (!document.body.classList.contains("pricing-page") || document.getElementById("invoice") || !document.getElementById("pricing")) return;
    var pricing = document.getElementById("pricing");
    var invoice = document.createElement("section");
    invoice.id = "invoice";
    invoice.setAttribute("aria-label", "Partial payment invoice");
    invoice.style.cssText = "width:min(var(--max),calc(100% - 40px));margin:0 auto 76px;background:#fff;border:1px solid #c8c8c2;border-top:7px solid var(--yellow);padding:32px;color:var(--ink);";
    invoice.innerHTML = '<div style="display:flex;justify-content:space-between;gap:24px;align-items:flex-start;flex-wrap:wrap;border-bottom:2px solid #0b0b0b;padding-bottom:22px;margin-bottom:24px"><div><p class="eyebrow" style="margin-bottom:8px;color:#6f6900">Project Continuation Invoice</p><h2 style="font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-size:42px;line-height:1;margin:0;font-weight:400">Partial Payment for Completed Services</h2></div><div style="text-align:right;min-width:190px"><strong style="display:block;font-size:30px">$675.00</strong><span>Due before project continuation</span></div></div>' +
      '<p style="font-size:19px;line-height:1.45">BaBBled LLC is requesting a good-faith partial payment of <strong>$675.00</strong> toward professional services already completed. One design of Pro Sewer Repair\'s choice remains complimentary and is excluded from this payment request.</p>' +
      '<p style="color:#55554f">One final revision round is included after payment. Additional client-requested changes are billed at $45/hour in 30-minute increments. Corrections to designer errors are made at no additional charge.</p>' +
      '<p><a href="invoice.html" style="font-weight:700">View original 30-hour professional-services invoice</a></p>' +
      '<a href="https://venmo.com/u/brooke-howard-78" target="_blank" rel="noreferrer" style="display:inline-flex;align-items:center;gap:8px;background:var(--yellow);color:#0b0b0b;padding:13px 18px;text-decoration:none;font-weight:700;text-transform:uppercase">Pay $675 via Venmo · @brooke-howard-78</a>';
    pricing.parentNode.insertBefore(invoice, pricing);
  }

  addPacketNavigation();
  addPricingInvoice();
  renderReviewState();
  if (window.lucide) window.lucide.createIcons();
}());
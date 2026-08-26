(function () {
  "use strict";

  var storageKey = "proSewerClientReviewV2";
  var cards = Array.prototype.slice.call(document.querySelectorAll(".review-card"));
  var state = loadState();

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {};
    } catch (error) {
      return {};
    }
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      // Review still works in memory when browser storage is unavailable.
    }
  }

  function renderReviewState() {
    cards.forEach(function (card) {
      var id = card.getAttribute("data-review-id");
      var item = state[id] || {};
      card.querySelectorAll("[data-choice]").forEach(function (button) {
        button.classList.toggle("selected", button.getAttribute("data-choice") === item.choice);
        button.setAttribute("aria-pressed", button.getAttribute("data-choice") === item.choice ? "true" : "false");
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

  function buildSummary() {
    var lines = [
      "Pro Sewer Repair Marketing Package Review",
      "Date: " + new Date().toLocaleDateString(),
      ""
    ];
    cards.forEach(function (card, index) {
      var id = card.getAttribute("data-review-id");
      var title = card.getAttribute("data-title");
      var item = state[id] || {};
      var decision = item.choice === "approved" ? "APPROVED" : item.choice === "changes" ? "NEEDS CHANGES" : "NOT REVIEWED";
      lines.push((index + 1) + ". " + title + ": " + decision);
      if (item.notes) lines.push("   Notes: " + item.notes.trim());
    });
    lines.push("");
    lines.push("Production PDFs remain locked until final approval.");
    return lines.join("\n");
  }

  function updateEmailLink() {
    var link = document.getElementById("emailSummary");
    if (!link) return;
    link.href = "mailto:babbledllc@gmail.com?subject=" + encodeURIComponent("Pro Sewer Repair marketing package review") + "&body=" + encodeURIComponent(buildSummary());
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
    if (notes) {
      notes.addEventListener("input", function () {
        state[id] = state[id] || {};
        state[id].notes = notes.value;
        saveState();
        updateEmailLink();
      });
    }
  });

  var dialog = document.getElementById("imageDialog");
  var dialogImage = document.getElementById("dialogImage");
  var dialogCaption = document.getElementById("dialogCaption");
  document.querySelectorAll(".enlarge-button").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!dialog || !dialogImage) return;
      var card = button.closest(".review-card");
      var image = card.querySelector(".mockup-image");
      dialogImage.src = image.src;
      dialogImage.alt = image.alt;
      dialogCaption.textContent = image.alt;
      dialog.showModal();
    });
  });
  var closeButton = document.querySelector(".dialog-close");
  if (closeButton && dialog) closeButton.addEventListener("click", function () { dialog.close(); });
  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  var copyButton = document.getElementById("copySummary");
  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var summary = buildSummary();
      var status = document.getElementById("copyStatus");
      function done(message) { if (status) status.textContent = message; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(function () { done("Review summary copied."); }, function () { fallbackCopy(summary, done); });
      } else {
        fallbackCopy(summary, done);
      }
    });
  }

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

  var resetButton = document.getElementById("resetReview");
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      if (!window.confirm("Clear all review choices and notes?")) return;
      state = {};
      saveState();
      renderReviewState();
      var status = document.getElementById("copyStatus");
      if (status) status.textContent = "Review reset.";
    });
  }

  function addDesignFolderLinks() {
    var folderUrl = "https://drive.google.com/drive/folders/1Pbe-hZIfSs5V3Z1s7meEFcyrN1naS5X4";

    var nav = document.querySelector(".primary-nav");
    if (nav && !nav.querySelector('[data-design-folder-link]')) {
      var navLink = document.createElement("a");
      navLink.href = folderUrl;
      navLink.target = "_blank";
      navLink.rel = "noreferrer";
      navLink.setAttribute("data-design-folder-link", "true");
      navLink.textContent = "Design Folder";
      nav.insertBefore(navLink, nav.querySelector('a[href="pricing.html"]'));
    }

    var submitActions = document.querySelector("#review-notes .submit-actions");
    if (submitActions && !submitActions.querySelector('[data-design-folder-link]')) {
      var folderLink = document.createElement("a");
      folderLink.href = folderUrl;
      folderLink.target = "_blank";
      folderLink.rel = "noreferrer";
      folderLink.className = "button-link";
      folderLink.setAttribute("data-design-folder-link", "true");
      folderLink.innerHTML = '<i data-lucide="folder-open"></i>Open marketing design folder';
      submitActions.insertBefore(folderLink, submitActions.firstChild);
    }
  }

  function addPricingInvoice() {
    if (!document.body.classList.contains("pricing-page")) return;
    if (document.getElementById("invoice")) return;
    var pricing = document.getElementById("pricing");
    if (!pricing) return;

    var invoice = document.createElement("section");
    invoice.id = "invoice";
    invoice.setAttribute("aria-label", "Partial payment invoice");
    invoice.style.cssText = "width:min(var(--max),calc(100% - 40px));margin:0 auto 76px;background:#fff;border:1px solid #c8c8c2;border-top:7px solid var(--yellow);padding:32px;color:var(--ink);";
    invoice.innerHTML =
      '<div style="display:flex;justify-content:space-between;gap:24px;align-items:flex-start;flex-wrap:wrap;border-bottom:2px solid #0b0b0b;padding-bottom:22px;margin-bottom:24px">' +
        '<div><p class="eyebrow" style="margin-bottom:8px;color:#6f6900">Invoice</p><h2 style="font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-size:42px;line-height:1;margin:0;font-weight:400">Partial Payment for Completed Services</h2></div>' +
        '<div style="text-align:right;min-width:190px"><strong style="display:block;font-size:30px">$675.00</strong><span>Due before project continuation</span></div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;margin-bottom:26px">' +
        '<div><strong style="display:block;text-transform:uppercase">From</strong>BaBBled LLC<br><a href="mailto:babbledllc@gmail.com">babbledllc@gmail.com</a></div>' +
        '<div><strong style="display:block;text-transform:uppercase">Bill To</strong>Pro Sewer Repair<br>Seattle, Washington</div>' +
        '<div><strong style="display:block;text-transform:uppercase">Invoice Date</strong>August 25, 2026<br><strong style="display:block;text-transform:uppercase;margin-top:8px">Terms</strong>Due before additional project work resumes</div>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse;margin-bottom:24px">' +
        '<thead><tr><th style="background:#0b0b0b;color:#fff;text-align:left;padding:12px">Description</th><th style="background:#0b0b0b;color:#fff;text-align:right;padding:12px">Amount</th></tr></thead>' +
        '<tbody><tr><td style="padding:16px 12px;border-bottom:1px solid #d0d0cb">Good-faith partial payment toward professional services already completed. One design of Pro Sewer Repair\'s choice remains complimentary and is excluded from this payment request. Completed services include research, concept development, copy and messaging exploration, layout development, image sourcing/preparation, revisions, mockups, and review preparation.</td><td style="padding:16px 12px;border-bottom:1px solid #d0d0cb;text-align:right;white-space:nowrap"><strong>$675.00</strong></td></tr>' +
        '<tr><td style="padding:14px 12px;text-align:right"><strong>Amount Due</strong></td><td style="padding:14px 12px;text-align:right;background:var(--yellow);font-size:24px"><strong>$675.00</strong></td></tr></tbody>' +
      '</table>' +
      '<p style="margin:0 0 18px;color:#55554f">This invoice reflects the partial payment request only and is not the full marketing-package balance. One design of Pro Sewer Repair\'s choice remains complimentary. One final revision round is included after payment; additional client-requested changes are billed at $45/hour in 30-minute increments.</p>' +
      '<a href="https://venmo.com/u/brooke-howard-78" target="_blank" rel="noreferrer" style="display:inline-flex;align-items:center;gap:8px;background:var(--yellow);color:#0b0b0b;padding:13px 18px;text-decoration:none;font-weight:700;text-transform:uppercase">Pay $675 via Venmo · @brooke-howard-78</a>';

    pricing.parentNode.insertBefore(invoice, pricing);
  }

  addDesignFolderLinks();
  addPricingInvoice();
  renderReviewState();
  if (window.lucide) window.lucide.createIcons();
}());
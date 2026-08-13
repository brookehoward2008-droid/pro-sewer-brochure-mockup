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

  renderReviewState();
  if (window.lucide) window.lucide.createIcons();
}());

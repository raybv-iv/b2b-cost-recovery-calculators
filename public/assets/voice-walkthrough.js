/* RBVIV Systems — Client-Side Web SpeechSynthesis Calculator Walkthrough (CSP-Safe, Zero Server Audio Cost) */
(function () {
  "use strict";
  function summarizeActiveOutputs() {
    var title = (document.querySelector("h1") || document.title || "Calculator").textContent || document.title;
    title = String(title).replace(/\s+/g, " ").trim();
    var metrics = [];
    var nodes = document.querySelectorAll("[data-kpi], .kpi-value, .result-value, output, .metric-value, .stat-value, td strong");
    for (var i = 0; i < nodes.length && metrics.length < 4; i++) {
      var txt = (nodes[i].textContent || "").replace(/\s+/g, " ").trim();
      if (txt && txt.length >= 2 && txt.length <= 70 && /[0-9$%€£]/.test(txt)) {
        if (metrics.indexOf(txt) === -1) metrics.push(txt);
      }
    }
    var summary = "RBVIV Systems audio walkthrough for " + title + ". ";
    if (metrics.length > 0) {
      summary += "Current calculated figures on screen: " + metrics.join(", ") + ". ";
    } else {
      summary += "Adjust any input field on this page to compute instant statutory exposure, migration ROI, or net after-fee yield. ";
    }
    summary += "All calculations run locally in your browser with zero personal data transmitted.";
    return summary;
  }

  function speakSummary() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var utter = new SpeechSynthesisUtterance(summarizeActiveOutputs());
    utter.rate = 1.03;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
  }

  function stopSummary() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var playBtns = document.querySelectorAll("[data-rbviv-voice='speak']");
    for (var i = 0; i < playBtns.length; i++) {
      playBtns[i].addEventListener("click", speakSummary);
    }
    var stopBtns = document.querySelectorAll("[data-rbviv-voice='stop']");
    for (var j = 0; j < stopBtns.length; j++) {
      stopBtns[j].addEventListener("click", stopSummary);
    }
  });
})();

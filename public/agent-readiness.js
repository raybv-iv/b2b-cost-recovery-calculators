(function () {
  "use strict";
  var SCORES = {
    llmsTxtStatus: { none: 0, basic: 10, full: 16 },
    mcpManifestStatus: { none: 0, static: 10, verified: 18 },
    oauthPkceStatus: { none: 0, optional: 9, s256: 16 },
    openapiSchemaStatus: { none: 0, v30: 8, v31: 14 },
    wcagEaaStatus: { none: 0, partial: 11, wcag22aa: 20 },
    aiActArt50Status: { none: 0, banner: 9, compliant: 16 }
  };
  function fmtEur(n) {
    return "EUR " + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function update() {
    var s1 = SCORES.llmsTxtStatus[document.getElementById("llms-txt-status").value] || 0;
    var s2 = SCORES.mcpManifestStatus[document.getElementById("mcp-manifest-status").value] || 0;
    var s3 = SCORES.oauthPkceStatus[document.getElementById("oauth-pkce-status").value] || 0;
    var s4 = SCORES.openapiSchemaStatus[document.getElementById("openapi-schema-status").value] || 0;
    var s5 = SCORES.wcagEaaStatus[document.getElementById("wcag-eaa-status").value] || 0;
    var s6 = SCORES.aiActArt50Status[document.getElementById("ai-act-art50-status").value] || 0;
    var total = s1 + s2 + s3 + s4 + s5 + s6;
    var rev = Math.max(100000, Number(document.getElementById("annual-revenue-eur").value) || 12000000);
    var pages = Math.max(1, Number(document.getElementById("storefront-pages").value) || 45);
    var eaa = Math.round(((20 - s5) / 20) * (pages * 3200 + Math.min(rev * 0.015, 450000)));
    var cap = Math.max(15000000, Math.round(rev * 0.03));
    document.getElementById("readiness-score-value").textContent = String(total);
    document.getElementById("readiness-grade-badge").textContent = total >= 85 ? "Production Agent-Ready" : (total >= 65 ? "Conditionally Ready" : "High Remediation Priority");
    document.getElementById("eaa-penalty-exposure").textContent = fmtEur(eaa);
    document.getElementById("ai-act-art99-cap").textContent = fmtEur(cap);
    document.getElementById("audit-json-preview").textContent = JSON.stringify({
      studio: "RBVIV Systems",
      contact: "https://github.com/raybv-iv",
      totalScore: total,
      eaaExposureEur: eaa,
      aiActArt99CapEur: cap
    }, null, 2);
  }
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("agent-readiness-form");
    if (form) {
      form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
      form.addEventListener("change", update);
      update();
    }
  });
})();

'use strict';
(function () {
  var VERTICAL_ACTORS = {
    eu_ai_eaa: {
      slug: 'wcag-eaa-storefront-auditor',
      title: 'WCAG 2.2 AA & EU EAA Multi-Page Storefront Auto-Remediator',
      rate: '$0.025 / remediated page',
      samplePayload: { urls: ['https://example-store.eu'], maxPages: 25 }
    },
    forced_migration: {
      slug: 'wcag-eaa-storefront-auditor',
      title: 'Post-Migration Storefront, Schema.org & Accessibility Diff Auditor',
      rate: '$0.025 / audited page',
      samplePayload: { urls: ['https://migrated-app.io'], maxPages: 25 }
    },
    paypercall_commercial: {
      slug: 'cftc-cot-and-event-rule-clashes',
      title: 'Commercial Carrier, Commodity Hedge & Regulatory Permit Data Feed',
      rate: '$0.03 / validated record',
      samplePayload: { maxItems: 50 }
    },
    b2b_cost_recovery: {
      slug: 'sec-edgar-openfda-mcp',
      title: 'SEC EDGAR XBRL CapEx, Tax Footnote & 510(k) Batch Intelligence',
      rate: '$0.015 / normalized query',
      samplePayload: { cik: '0000320193', queryType: 'xbrl_company_facts' }
    },
    state_regulatory: {
      slug: 'ipv4-arin-pre-escrow-hygiene',
      title: 'Pre-Escrow Entity, Registry & Statutory Compliance Batch Verifier',
      rate: '$0.03 / verified record',
      samplePayload: { maxItems: 25 }
    },
    special_situations: {
      slug: 'sec-special-situations-arbitrage',
      title: 'Live SEC Schedule TO-I Odd-Lot, Reverse-Split & Merger Spread Feed',
      rate: '$0.10 / actionable deal record',
      samplePayload: { filingTypes: ['SC TO-I', '8-K'], lookbackDays: 14, onlyActionableDeals: true }
    }
  };

  function mountGate() {
    var host = document.getElementById('rbviv-paid-checkout-mount');
    if (!host || host.getAttribute('data-mounted') === '1') return;
    host.setAttribute('data-mounted', '1');
    var vkey = host.getAttribute('data-rbviv-vertical') || 'eu_ai_eaa';
    var cfg = VERTICAL_ACTORS[vkey] || VERTICAL_ACTORS.eu_ai_eaa;
    var actorStoreUrl = 'https://apify.com/rbviv-systems/' + cfg.slug;
    var actorApiUrl = 'https://api.apify.com/v2/acts/rbviv-systems~' + cfg.slug + '/run-sync-get-dataset-items';
    var x402Url = 'https://x402-edgar-fda-mcp.rbviv-x402.workers.dev/mcp';

    var sec = document.createElement('section');
    sec.className = 'rbviv-paid-gate';
    sec.setAttribute('aria-label', 'Paid Batch Audit and Signed Executive Dossier');

    var h2 = document.createElement('h2');
    h2.textContent = 'Upgrade From Free Single Estimate -> Paid Multi-Record Batch Audit & Signed Dossier';
    sec.appendChild(h2);

    var lead = document.createElement('p');
    lead.textContent = 'Single on-screen calculations above are free. For automated multi-page domain audits, live SEC/FDA/registry batch extraction, or signed board-ready compliance dossiers, run directly via metered Apify Pay-Per-Event, Base USDC x402 micropayments, or B2B invoice.';
    sec.appendChild(lead);

    var grid = document.createElement('div');
    grid.className = 'rbviv-paid-grid';

    var c1 = document.createElement('div');
    c1.className = 'rbviv-paid-card';
    var c1Badge = document.createElement('span');
    c1Badge.className = 'rbviv-paid-price';
    c1Badge.textContent = 'Metered Card / Credits: ' + cfg.rate;
    c1.appendChild(c1Badge);
    var c1Title = document.createElement('h3');
    c1Title.textContent = '1. ' + cfg.title;
    c1.appendChild(c1Title);
    var tokInput = document.createElement('input');
    tokInput.type = 'password';
    tokInput.className = 'rbviv-paid-input';
    tokInput.placeholder = 'Paste Apify credential for instant batch run';
    tokInput.setAttribute('aria-label', 'Apify Credential');
    c1.appendChild(tokInput);

    var runApifyBtn = document.createElement('button');
    runApifyBtn.type = 'button';
    runApifyBtn.className = 'rbviv-paid-btn';
    runApifyBtn.textContent = 'Run Paid Batch Now';
    c1.appendChild(runApifyBtn);

    var openStoreLink = document.createElement('a');
    openStoreLink.className = 'rbviv-paid-btn rbviv-paid-btn-alt';
    openStoreLink.href = actorStoreUrl;
    openStoreLink.target = '_blank';
    openStoreLink.rel = 'noopener';
    openStoreLink.textContent = 'Open Storefront & Pricing ->';
    c1.appendChild(openStoreLink);
    grid.appendChild(c1);

    var c2 = document.createElement('div');
    c2.className = 'rbviv-paid-card';
    var c2Badge = document.createElement('span');
    c2Badge.className = 'rbviv-paid-price';
    c2Badge.textContent = 'On-Chain Base USDC: $0.015 / call';
    c2.appendChild(c2Badge);
    var c2Title = document.createElement('h3');
    c2Title.textContent = '2. Instant x402 Agent & Script Paywall';
    c2.appendChild(c2Title);
    var x402Input = document.createElement('input');
    x402Input.type = 'text';
    x402Input.className = 'rbviv-paid-input';
    x402Input.placeholder = 'Optional X-PAYMENT Base USDC proof (blank = fetch 402 quote)';
    x402Input.setAttribute('aria-label', 'x402 Base USDC Payment Header');
    c2.appendChild(x402Input);

    var probeX402Btn = document.createElement('button');
    probeX402Btn.type = 'button';
    probeX402Btn.className = 'rbviv-paid-btn';
    probeX402Btn.textContent = 'Execute / Fetch Live 402 Quote';
    c2.appendChild(probeX402Btn);
    grid.appendChild(c2);

    var c3 = document.createElement('div');
    c3.className = 'rbviv-paid-card';
    var c3Badge = document.createElement('span');
    c3Badge.className = 'rbviv-paid-price';
    c3Badge.textContent = 'Turnkey B2B Deliverable: $250 - $2,500';
    c3.appendChild(c3Badge);
    var c3Title = document.createElement('h3');
    c3Title.textContent = '3. Signed Executive Audit PDF & Custom Feed';
    c3.appendChild(c3Title);
    var c3Desc = document.createElement('p');
    c3Desc.textContent = 'Order a SHA-256-attested multi-domain remediation packet, custom RL benchmark, or dedicated webhook feed.';
    c3.appendChild(c3Desc);
    var b2bLink = document.createElement('a');
    b2bLink.className = 'rbviv-paid-btn';
    b2bLink.href = 'https://github.com/raybv-iv' + encodeURIComponent('Paid Batch Audit & Executive Dossier Order (' + vkey + ')');
    b2bLink.textContent = 'Order Signed Enterprise Dossier ->';
    c3.appendChild(b2bLink);
    grid.appendChild(c3);

    sec.appendChild(grid);

    var statusBox = document.createElement('div');
    statusBox.className = 'rbviv-paid-output';
    statusBox.textContent = 'Ready: select Paid Apify Batch Run (' + cfg.rate + '), Base USDC x402 ($0.015/call), or Enterprise Dossier.';
    sec.appendChild(statusBox);

    runApifyBtn.addEventListener('click', function () {
      var cred = (tokInput.value || '').trim();
      if (!cred) {
        statusBox.textContent = 'Payment required: enter a funded Apify credential or click "Open Storefront & Pricing" (' + actorStoreUrl + ') to run ' + cfg.slug + ' at ' + cfg.rate + '.';
        return;
      }
      statusBox.textContent = 'Executing paid Apify Actor ' + cfg.slug + '...';
      fetch(actorApiUrl + '?token=' + encodeURIComponent(cred), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cfg.samplePayload)
      }).then(function (r) {
        return r.text().then(function (t) {
          statusBox.textContent = 'HTTP ' + r.status + ': ' + t.slice(0, 600);
        });
      }).catch(function (e) {
        statusBox.textContent = 'Network error: ' + String(e);
      });
    });

    probeX402Btn.addEventListener('click', function () {
      var payHdr = (x402Input.value || '').trim();
      var hdrs = { 'Content-Type': 'application/json' };
      if (payHdr) hdrs['X-PAYMENT'] = payHdr;
      statusBox.textContent = 'Calling live Base USDC x402 gateway...';
      fetch(x402Url, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: { name: 'edgar_submissions_clean', arguments: { cik: '0001726445' } }
        })
      }).then(function (r) {
        return r.text().then(function (t) {
          statusBox.textContent = 'HTTP ' + r.status + ' (x402 Base USDC Gateway): ' + t.slice(0, 600);
        });
      }).catch(function (e) {
        statusBox.textContent = 'Gateway response: ' + String(e);
      });
    });

    host.appendChild(sec);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountGate);
  } else {
    mountGate();
  }
})();

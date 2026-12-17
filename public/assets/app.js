(function () {
  "use strict";
  const E = window.B2bYieldEngine;
  if (!E) return;

  const fmtUsd = (n) => (Number(n) < 0 ? "-$" : "$") + Math.abs(Math.round(Number(n) || 0)).toLocaleString("en-US");
  const state = {};

  function downloadFile(name, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.setAttribute("aria-selected", b === btn ? "true" : "false"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === target));
    });
  });

  function renderAll() {
    // 1. Cost-Seg
    const cs = E.calculateCostSegregation({
      purchasePriceUsd: parseFloat(document.getElementById("csPrice").value) || 3500000,
      landAllocationPct: parseFloat(document.getElementById("csLandPct").value) || 20,
      propertyClass: document.getElementById("csClass").value,
      bonusDepreciationPct: parseFloat(document.getElementById("csBonus").value) ?? 20,
      fiveYrSharePct: parseFloat(document.getElementById("cs5Yr").value) || 18,
      fifteenYrSharePct: parseFloat(document.getElementById("cs15Yr").value) || 10,
      marginalTaxRatePct: parseFloat(document.getElementById("csTax").value) || 37,
      studyFeeUsd: parseFloat(document.getElementById("csFee").value) || 8500
    });
    state.cs = cs;
    document.getElementById("csNetYr1Kpi").textContent = (cs.year1NetCashFlowAfterFeeUsd >= 0 ? "+" : "") + fmtUsd(cs.year1NetCashFlowAfterFeeUsd);
    document.getElementById("csRoiSub").textContent = `${cs.studyRoiMultiple}x Year-1 gross tax ROI over study fee`;
    document.getElementById("cs5YrNpvKpi").textContent = (cs.fiveYearNpvBenefitUsd >= 0 ? "+" : "") + fmtUsd(cs.fiveYearNpvBenefitUsd);
    document.getElementById("csDeductSub").textContent = `Yr-1 incremental deduction: ${fmtUsd(cs.year1IncrementalDeductionUsd)}`;
    document.getElementById("csLiveBody").innerHTML = `
      <tr><td><strong>5-Year MACRS Personal Property</strong></td><td>Dedicated MEP, carpeting, millwork, specialty lighting</td><td class="num">${fmtUsd(cs.fiveYrBasisUsd)}</td><td>200% DB + § 168(k) Bonus</td></tr>
      <tr><td><strong>15-Year MACRS Land Improvements</strong></td><td>Paving, curbing, fencing, storm drainage, landscaping</td><td class="num">${fmtUsd(cs.fifteenYrBasisUsd)}</td><td>150% DB + § 168(k) Bonus</td></tr>
      <tr><td><strong>${cs.straightLineYears}-Year Structural Shell</strong></td><td>Foundation, roof structure, core building envelope</td><td class="num">${fmtUsd(cs.coreBasisUsd)}</td><td>Straight-Line MACRS</td></tr>
    `;

    // 2. Interchange
    const ic = E.calculateInterchangeAudit({
      monthlyVolumeUsd: parseFloat(document.getElementById("icVol").value) || 180000,
      monthlyTxCount: parseInt(document.getElementById("icTx").value, 10) || 1450,
      totalMonthlyStatementFeesUsd: parseFloat(document.getElementById("icFees").value) || 5940,
      b2bCommercialCardSharePct: parseFloat(document.getElementById("icB2bPct").value) || 38,
      missingLevel23Data: document.getElementById("icMissingL23").value === "yes"
    });
    state.ic = ic;
    document.getElementById("icAnnualSaveKpi").textContent = `+${fmtUsd(ic.annualRecoverableSavingsUsd)}/yr`;
    document.getElementById("icBpsSub").textContent = `Effective rate: ${ic.currentEffectiveRatePct}% → ${ic.targetEffectiveRatePct}% (-${ic.rateReductionBps} bps)`;
    document.getElementById("icL23Kpi").textContent = `${fmtUsd(ic.monthlyL23DowngradeLeakageUsd)}/mo`;
    document.getElementById("icMarkupSub").textContent = `Excess processor spread: ${fmtUsd(ic.currentProcessorExcessMarkupUsd)}/mo`;

    // 3. Duty Drawback
    const db = E.calculateDutyDrawback({
      drawbackProvision: document.getElementById("dbProvision").value,
      regularHtsusDutiesUsd: parseFloat(document.getElementById("dbRegular").value) || 0,
      section301ChinaDutiesUsd: parseFloat(document.getElementById("db301").value) || 0,
      eligibleMpfHmfFeesUsd: parseFloat(document.getElementById("dbMpf").value) || 0,
      adCvdDutiesUsd: parseFloat(document.getElementById("dbAdCvd").value) || 0,
      section232SteelAlumUsd: parseFloat(document.getElementById("db232").value) || 0,
      section201OrExcludedIeepaUsd: parseFloat(document.getElementById("db201").value) || 0,
      exportOrSubstitutionRatioPct: parseFloat(document.getElementById("dbExportPct").value) || 42,
      brokerContingencyPct: parseFloat(document.getElementById("dbBrokerPct").value) || 15
    });
    state.db = db;
    document.getElementById("dbNetRefundKpi").textContent = fmtUsd(db.netImporterRefundUsd);
    document.getElementById("dbGrossSub").textContent = `99% Gross CBP Refund: ${fmtUsd(db.grossCbp99PctRefundUsd)} (Broker: ${fmtUsd(db.brokerFeeUsd)})`;
    document.getElementById("dbExcludedKpi").textContent = fmtUsd(db.flaggedExcludedTariffsUsd);
    document.getElementById("dbPoolSub").textContent = `Eligible Duty Pool: ${fmtUsd(db.eligibleDutyPoolUsd)}`;
    document.getElementById("dbFlagsList").innerHTML = db.exclusionFlags.length
      ? db.exclusionFlags.map((f) => `<li>${f}</li>`).join("")
      : "<li>No excluded tariff classes entered — 100% of entered duties are in eligible drawback classes.</li>";

    // 4. Cell Tower Lease NPV
    const ct = E.calculateCellTowerLeaseNpv({
      monthlyBaseRentUsd: parseFloat(document.getElementById("ctRent").value) || 1850,
      monthlyColocationShareUsd: parseFloat(document.getElementById("ctColo").value) || 250,
      lowEscalatorPct: parseFloat(document.getElementById("ctLowEsc").value) || 1.0,
      marketEscalatorPct: parseFloat(document.getElementById("ctMktEsc").value) || 3.0,
      termYears: parseInt(document.getElementById("ctYears").value, 10) || 20,
      discountRatePct: parseFloat(document.getElementById("ctDisc").value) || 7.0
    });
    state.ct = ct;
    document.getElementById("ctNpvGainKpi").textContent = `+${fmtUsd(ct.npvGainFrom3PctUsd)}`;
    document.getElementById("ctNomDeltaSub").textContent = `+${fmtUsd(ct.nominalRentLostOn1PctUsd)} cumulative nominal rent`;
    document.getElementById("ctBuyoutKpi").textContent = fmtUsd(ct.fairEasementBuyout18xUsd);
    document.getElementById("ctLowballSub").textContent = `vs. ${fmtUsd(ct.lowballAggregatorOffer12xUsd)} aggregator 12x lowball`;
    document.getElementById("ctLiveBody").innerHTML = `
      <tr><td>Year-${ct.termYears} Ending Monthly Rent</td><td class="num">${fmtUsd(ct.endingMonthlyLowUsd)}/mo</td><td class="num">${fmtUsd(ct.endingMonthlyMarketUsd)}/mo</td><td class="num">+${fmtUsd(ct.endingMonthlyMarketUsd - ct.endingMonthlyLowUsd)}/mo</td></tr>
      <tr><td>${ct.termYears}-Year Cumulative Nominal Cash</td><td class="num">${fmtUsd(ct.lowNominalTotalUsd)}</td><td class="num">${fmtUsd(ct.marketNominalTotalUsd)}</td><td class="num">+${fmtUsd(ct.nominalRentLostOn1PctUsd)}</td></tr>
      <tr><td><strong>${ct.termYears}-Year Net Present Value (NPV)</strong></td><td class="num"><strong>${fmtUsd(ct.lowNpvUsd)}</strong></td><td class="num"><strong>${fmtUsd(ct.marketNpvUsd)}</strong></td><td class="num"><strong>+${fmtUsd(ct.npvGainFrom3PctUsd)}</strong></td></tr>
    `;

    // 5. IPv4 Yield
    const ip = E.calculateIpv4Yield({
      purchasePricePerIpUsd: parseFloat(document.getElementById("ipCost").value) || 34,
      monthlyLeaseRatePerIpUsd: parseFloat(document.getElementById("ipLease").value) || 0.48,
      occupancyPct: parseFloat(document.getElementById("ipOcc").value) || 92,
      brokerCommissionPct: parseFloat(document.getElementById("ipBroker").value) || 12,
      arinAnnualRspFeeUsd: parseFloat(document.getElementById("ipArinFee").value) || 500,
      ripeAnnualLirFeeEur: parseFloat(document.getElementById("ipRipeFee").value) || 1850
    });
    state.ip = ip;
    document.getElementById("ipArinYieldKpi").textContent = `${ip.arin22.netYieldPct}%`;
    document.getElementById("ipArinSub").textContent = `${fmtUsd(ip.arin22.netAnnualIncomeUsd)}/yr net on ${fmtUsd(ip.arin22.capitalBasisUsd)} (${ip.arin22.paybackYears} yr payback)`;
    document.getElementById("ipRipeYieldKpi").textContent = `${ip.ripe24DedicatedLir.netYieldPct}%`;
    document.getElementById("ipSpreadSub").textContent = `Registry drag: $${ip.ripe24DedicatedLir.registryDragPerIpUsd}/IP vs $${ip.arin22.registryDragPerIpUsd}/IP`;
    document.getElementById("ipLiveBody").innerHTML = [ip.arin22, ip.ripe24DedicatedLir, ip.ripe22PortfolioLir]
      .map(
        (b) => `<tr>
          <td><strong>${b.label}</strong></td>
          <td class="num">${fmtUsd(b.capitalBasisUsd)}</td>
          <td class="num">${fmtUsd(b.annualRegistryUsd)} ($${b.registryDragPerIpUsd}/IP)</td>
          <td class="num">${fmtUsd(b.netAnnualIncomeUsd)}</td>
          <td class="num"><strong>${b.netYieldPct}%</strong></td>
        </tr>`
      )
      .join("");
  }

  document.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("input", renderAll);
    el.addEventListener("change", renderAll);
  });

  document.querySelectorAll("[data-export]").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderAll();
      const key = btn.dataset.export;
      if (key === "cs-md") {
        downloadFile("irs-cost-segregation-audit.md", `# IRS Cost-Segregation Cash-Flow Audit\n- Depreciable Basis: ${fmtUsd(state.cs.depreciableBasisUsd)}\n- Year-1 Net Cash Savings After Fee: ${fmtUsd(state.cs.year1NetCashFlowAfterFeeUsd)}\n- 5-Year NPV Benefit: ${fmtUsd(state.cs.fiveYearNpvBenefitUsd)}`, "text/markdown");
      } else if (key === "cs-csv") {
        downloadFile("irs-cost-segregation.csv", `Depreciable_Basis,FiveYr_Basis,FifteenYr_Basis,Yr1_Net_Savings,FiveYr_NPV\n${state.cs.depreciableBasisUsd},${state.cs.fiveYrBasisUsd},${state.cs.fifteenYrBasisUsd},${state.cs.year1NetCashFlowAfterFeeUsd},${state.cs.fiveYearNpvBenefitUsd}`, "text/csv");
      } else if (key === "ic-md") {
        downloadFile("merchant-interchange-audit.md", `# Merchant Interchange & Level 2/3 Downgrade Audit\n- Current Effective Rate: ${state.ic.currentEffectiveRatePct}%\n- Target IC+ Effective Rate: ${state.ic.targetEffectiveRatePct}%\n- Annual Recoverable Savings: ${fmtUsd(state.ic.annualRecoverableSavingsUsd)}`, "text/markdown");
      } else if (key === "ic-csv") {
        downloadFile("merchant-interchange-audit.csv", `Current_Eff_Pct,Target_Eff_Pct,Monthly_L23_Downgrade_USD,Annual_Savings_USD\n${state.ic.currentEffectiveRatePct},${state.ic.targetEffectiveRatePct},${state.ic.monthlyL23DowngradeLeakageUsd},${state.ic.annualRecoverableSavingsUsd}`, "text/csv");
      } else if (key === "db-md") {
        downloadFile("19-usc-1313-duty-drawback-audit.md", `# 19 U.S.C. § 1313 Duty Drawback Audit\n- Eligible Duty Pool: ${fmtUsd(state.db.eligibleDutyPoolUsd)}\n- Excluded Non-Eligible Tariffs: ${fmtUsd(state.db.flaggedExcludedTariffsUsd)}\n- Net Importer Refund (After Broker): ${fmtUsd(state.db.netImporterRefundUsd)}\n\n## Exclusion Flags\n${state.db.exclusionFlags.map((f) => "- " + f).join("\n")}`, "text/markdown");
      } else if (key === "db-csv") {
        downloadFile("19-usc-1313-duty-drawback.csv", `Gross_Submitted_USD,Excluded_Tariffs_USD,Eligible_Pool_USD,Gross_99Pct_Refund_USD,Net_Importer_Refund_USD\n${state.db.totalGrossDutiesSubmittedUsd},${state.db.flaggedExcludedTariffsUsd},${state.db.eligibleDutyPoolUsd},${state.db.grossCbp99PctRefundUsd},${state.db.netImporterRefundUsd}`, "text/csv");
      } else if (key === "ct-md") {
        downloadFile("cell-tower-lease-npv-audit.md", `# Cell Tower Ground Lease Escalator NPV Audit\n- Term: ${state.ct.termYears} Years\n- Lowball NPV: ${fmtUsd(state.ct.lowNpvUsd)} vs Market NPV: ${fmtUsd(state.ct.marketNpvUsd)}\n- Immediate NPV Gain: +${fmtUsd(state.ct.npvGainFrom3PctUsd)}\n- Fair Perpetual Easement Buyout (18x): ${fmtUsd(state.ct.fairEasementBuyout18xUsd)}`, "text/markdown");
      } else if (key === "ct-csv") {
        downloadFile("cell-tower-lease-npv.csv", `Term_Years,Low_NPV_USD,Market_NPV_USD,NPV_Gain_USD,Fair_Buyout_18x_USD\n${state.ct.termYears},${state.ct.lowNpvUsd},${state.ct.marketNpvUsd},${state.ct.npvGainFrom3PctUsd},${state.ct.fairEasementBuyout18xUsd}`, "text/csv");
      } else if (key === "ip-md") {
        downloadFile("arin-vs-ripe-ipv4-yield-audit.md", `# ARIN /22 vs. RIPE /24 IPv4 Leasing Net-Yield Audit (2027 Registry Schedule)\n- ARIN /22 Net Cap Rate: ${state.ip.arin22.netYieldPct}% (${fmtUsd(state.ip.arin22.netAnnualIncomeUsd)}/yr)\n- Standalone RIPE /24 Net Cap Rate: ${state.ip.ripe24DedicatedLir.netYieldPct}% (${fmtUsd(state.ip.ripe24DedicatedLir.netAnnualIncomeUsd)}/yr)\n- RIPE 4x /24 Portfolio Net Cap Rate: ${state.ip.ripe22PortfolioLir.netYieldPct}%`, "text/markdown");
      } else if (key === "ip-csv") {
        downloadFile("arin-vs-ripe-ipv4-yield.csv", [
          "Block,IP_Count,Capital_Basis_USD,Annual_RIR_Fee_USD,Net_Annual_Income_USD,Net_Yield_Pct",
          ...[state.ip.arin22, state.ip.ripe24DedicatedLir, state.ip.ripe22PortfolioLir].map((b) => `"${b.label}",${b.ipCount},${b.capitalBasisUsd},${b.annualRegistryUsd},${b.netAnnualIncomeUsd},${b.netYieldPct}`)
        ].join("\n"), "text/csv");
      }
    });
  });

  renderAll();
})();

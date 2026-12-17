const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../public/assets/engine.js");

test("IRS Cost-Segregation accelerated MACRS + IRC 168(k) bonus cash-flow math", () => {
  const res20 = E.calculateCostSegregation({
    purchasePriceUsd: 3500000,
    landAllocationPct: 20,
    propertyClass: "commercial_39",
    fiveYrSharePct: 18,
    fifteenYrSharePct: 10,
    bonusDepreciationPct: 20,
    marginalTaxRatePct: 37,
    studyFeeUsd: 8500
  });
  const res100 = E.calculateCostSegregation({
    purchasePriceUsd: 3500000,
    landAllocationPct: 20,
    propertyClass: "commercial_39",
    fiveYrSharePct: 18,
    fifteenYrSharePct: 10,
    bonusDepreciationPct: 100,
    marginalTaxRatePct: 37,
    studyFeeUsd: 8500
  });
  assert.equal(res20.depreciableBasisUsd, 2800000);
  assert.ok(res20.year1NetCashFlowAfterFeeUsd > 50000);
  assert.ok(res100.year1NetCashFlowAfterFeeUsd > res20.year1NetCashFlowAfterFeeUsd);
  assert.ok(res20.fiveYearNpvBenefitUsd > 100000);
});

test("Merchant Credit-Card Interchange Level 2/3 downgrade & effective-rate auditor", () => {
  const res = E.calculateInterchangeAudit({
    monthlyVolumeUsd: 180000,
    monthlyTxCount: 1450,
    totalMonthlyStatementFeesUsd: 5940,
    b2bCommercialCardSharePct: 38,
    missingLevel23Data: true
  });
  assert.equal(res.currentEffectiveRatePct, 3.30);
  assert.ok(res.monthlyL23DowngradeLeakageUsd > 400);
  assert.ok(res.annualRecoverableSavingsUsd > 20000);
});

test("19 U.S.C. 1313 Duty Drawback carves out non-eligible AD/CVD, Section 232 & Section 201 tariffs", () => {
  const unused = E.calculateDutyDrawback({
    drawbackProvision: "1313_j2_unused_substitution",
    regularHtsusDutiesUsd: 240000,
    section301ChinaDutiesUsd: 380000,
    eligibleMpfHmfFeesUsd: 22000,
    adCvdDutiesUsd: 45000,
    section232SteelAlumUsd: 60000,
    section201OrExcludedIeepaUsd: 30000,
    exportOrSubstitutionRatioPct: 50,
    brokerContingencyPct: 15
  });
  // Eligible = 240k + 380k + 22k = 642k; Excluded = 45k + 60k + 30k = 135k
  assert.equal(unused.eligibleDutyPoolUsd, 642000);
  assert.equal(unused.flaggedExcludedTariffsUsd, 135000);
  // 50% export match = 321,000 * 99% = 317,790 gross CBP refund
  assert.equal(unused.grossCbp99PctRefundUsd, 317790);
  assert.equal(unused.exclusionFlags.length, 3);

  // Under 1313(b) manufacturing drawback, MPF/HMF is also excluded from eligible pool
  const mfg = E.calculateDutyDrawback({
    drawbackProvision: "1313_b_mfg_sub",
    regularHtsusDutiesUsd: 240000,
    section301ChinaDutiesUsd: 380000,
    eligibleMpfHmfFeesUsd: 22000,
    adCvdDutiesUsd: 45000,
    section232SteelAlumUsd: 0,
    section201OrExcludedIeepaUsd: 0,
    exportOrSubstitutionRatioPct: 50,
    brokerContingencyPct: 10
  });
  assert.equal(mfg.eligibleDutyPoolUsd, 620000);
  assert.equal(mfg.flaggedExcludedTariffsUsd, 67000);
});

test("Cell Tower Lease 1%-vs-3% escalator 20-year NPV & perpetual easement buyout", () => {
  const ct = E.calculateCellTowerLeaseNpv({
    monthlyBaseRentUsd: 1850,
    monthlyColocationShareUsd: 250,
    lowEscalatorPct: 1.0,
    marketEscalatorPct: 3.0,
    termYears: 20,
    discountRatePct: 7.0
  });
  assert.equal(ct.year1AnnualRentUsd, 25200);
  assert.ok(ct.npvGainFrom3PctUsd > 45000);
  assert.ok(ct.nominalRentLostOn1PctUsd > 115000);
  assert.equal(ct.fairEasementBuyout18xUsd, 453600);
});

test("ARIN /22 vs RIPE /24 IPv4 leasing net-yield & 2027 registry-fee drag", () => {
  const ip = E.calculateIpv4Yield({
    purchasePricePerIpUsd: 34,
    monthlyLeaseRatePerIpUsd: 0.48,
    occupancyPct: 92,
    brokerCommissionPct: 12,
    abuseReservePct: 2,
    eurToUsd: 1.08,
    arinAnnualRspFeeUsd: 500,
    ripeAnnualLirFeeEur: 1850
  });
  assert.equal(ip.arin22.ipCount, 1024);
  assert.equal(ip.ripe24DedicatedLir.ipCount, 256);
  assert.ok(ip.arin22.netYieldPct > 11);
  assert.ok(ip.arin22.registryDragPerIpUsd < 0.55);
  assert.ok(ip.ripe24DedicatedLir.registryDragPerIpUsd > 7.5);
  assert.ok(ip.yieldSpreadArin22VsRipe24Pct > 18);
});

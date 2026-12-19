/**
 * B2B Cost-Recovery & Investor-Yield Calculators Engine v2.0.0
 *
 * Five deterministic B2B & asset-class financial engines:
 *  (a) Commercial Building IRS Cost-Segregation Accelerated Depreciation Cash-Flow Estimator
 *  (b) Merchant Credit-Card Statement Interchange Rate-Downgrade & Effective-Rate Auditor
 *  (c) 19 U.S.C. § 1313 Manufacturing & Wholesale Substitution Duty-Drawback Refund Estimator
 *      (with explicit non-eligible statutory tariff exclusion carve-outs: AD/CVD, Sec 232, Sec 201/IEEPA)
 *  (d) Cell Tower Ground/Rooftop Lease 1%-vs-3% Escalator 20-Year Net Present Value (NPV) Calculator
 *  (e) ARIN /22 (1,024 IPs) vs. RIPE /24 (256 IPs) IPv4 Leasing Net-Yield & 2027 Registry-Fee Calculator
 *
 * Author: RBVIV Systems <290066404+raybv-iv@users.noreply.github.com>
 * Contact: https://github.com/raybv-iv
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.B2bYieldEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function numOr(val, fallback) {
    if (val === undefined || val === null || val === "") return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  // (a) IRS Cost-Segregation Accelerated Depreciation Cash-Flow Estimator
  function calculateCostSegregation(input) {
    input = input || {};
    const purchasePriceUsd = Math.max(100000, numOr(input.purchasePriceUsd, 3500000));
    const landAllocationPct = Math.min(60, Math.max(5, numOr(input.landAllocationPct, 20))) / 100;
    const propertyClass = input.propertyClass === "residential_27_5" ? "residential_27_5" : "commercial_39";
    const fiveYrSharePct = Math.min(45, Math.max(5, numOr(input.fiveYrSharePct, 18))) / 100;
    const fifteenYrSharePct = Math.min(35, Math.max(2, numOr(input.fifteenYrSharePct, 10))) / 100;
    const bonusDepreciationPct = Math.min(100, Math.max(0, numOr(input.bonusDepreciationPct, 20))) / 100;
    const marginalTaxRatePct = Math.min(55, Math.max(10, numOr(input.marginalTaxRatePct, 37))) / 100;
    const studyFeeUsd = Math.max(1500, numOr(input.studyFeeUsd, 8500));
    const discountRate = Math.min(25, Math.max(1, numOr(input.discountRatePct, 8.0))) / 100;

    const depreciableBasisUsd = purchasePriceUsd * (1 - landAllocationPct);
    const straightLineYears = propertyClass === "residential_27_5" ? 27.5 : 39.0;
    const coreBuildingSharePct = Math.max(0, 1 - fiveYrSharePct - fifteenYrSharePct);

    const fiveYrBasis = depreciableBasisUsd * fiveYrSharePct;
    const fifteenYrBasis = depreciableBasisUsd * fifteenYrSharePct;
    const coreBasis = depreciableBasisUsd * coreBuildingSharePct;

    const year1StraightLineDep = depreciableBasisUsd / straightLineYears;

    const fiveYrBonus = fiveYrBasis * bonusDepreciationPct;
    const fiveYrRemainingMacrsYr1 = (fiveYrBasis - fiveYrBonus) * 0.20;
    const fifteenYrBonus = fifteenYrBasis * bonusDepreciationPct;
    const fifteenYrRemainingMacrsYr1 = (fifteenYrBasis - fifteenYrBonus) * 0.05;
    const coreYr1 = coreBasis / straightLineYears;

    const year1CostSegDep =
      fiveYrBonus + fiveYrRemainingMacrsYr1 + fifteenYrBonus + fifteenYrRemainingMacrsYr1 + coreYr1;

    const year1IncrementalDeductionUsd = Math.max(0, year1CostSegDep - year1StraightLineDep);
    const year1GrossTaxSavingsUsd = year1IncrementalDeductionUsd * marginalTaxRatePct;
    const year1NetCashFlowAfterFeeUsd = Math.round(year1GrossTaxSavingsUsd - studyFeeUsd);

    const macrs5 = [0.20, 0.32, 0.192, 0.1152, 0.1152];
    const macrs15 = [0.05, 0.095, 0.0855, 0.077, 0.0693];
    let fiveYearPvTaxAdvantage = -studyFeeUsd;
    for (let yr = 0; yr < 5; yr++) {
      const dep5 = (yr === 0 ? fiveYrBonus : 0) + (fiveYrBasis - fiveYrBonus) * macrs5[yr];
      const dep15 = (yr === 0 ? fifteenYrBonus : 0) + (fifteenYrBasis - fifteenYrBonus) * macrs15[yr];
      const csDep = dep5 + dep15 + coreYr1;
      const deltaTax = (csDep - year1StraightLineDep) * marginalTaxRatePct;
      fiveYearPvTaxAdvantage += deltaTax / Math.pow(1 + discountRate, yr);
    }

    return {
      purchasePriceUsd,
      depreciableBasisUsd: Math.round(depreciableBasisUsd),
      straightLineYears,
      fiveYrBasisUsd: Math.round(fiveYrBasis),
      fifteenYrBasisUsd: Math.round(fifteenYrBasis),
      coreBasisUsd: Math.round(coreBasis),
      year1StraightLineDepUsd: Math.round(year1StraightLineDep),
      year1CostSegDepUsd: Math.round(year1CostSegDep),
      year1IncrementalDeductionUsd: Math.round(year1IncrementalDeductionUsd),
      year1GrossTaxSavingsUsd: Math.round(year1GrossTaxSavingsUsd),
      studyFeeUsd,
      year1NetCashFlowAfterFeeUsd,
      fiveYearNpvBenefitUsd: Math.round(fiveYearPvTaxAdvantage),
      studyRoiMultiple: Number((year1GrossTaxSavingsUsd / studyFeeUsd).toFixed(1))
    };
  }

  // (b) Merchant Credit-Card Statement Interchange Rate-Downgrade & Effective-Rate Auditor
  function calculateInterchangeAudit(input) {
    input = input || {};
    const monthlyVolumeUsd = Math.max(5000, numOr(input.monthlyVolumeUsd, 180000));
    const monthlyTxCount = Math.max(10, Math.round(numOr(input.monthlyTxCount, 1450)));
    const totalMonthlyStatementFeesUsd = Math.max(50, numOr(input.totalMonthlyStatementFeesUsd, 5940));
    const b2bCommercialCardSharePct = Math.min(100, Math.max(0, numOr(input.b2bCommercialCardSharePct, 38))) / 100;
    const missingLevel23Data = input.missingLevel23Data !== false;

    const currentEffectiveRatePct = Number(
      ((totalMonthlyStatementFeesUsd / monthlyVolumeUsd) * 100).toFixed(2)
    );

    const optimizedWholesaleCost =
      monthlyVolumeUsd * (1 - b2bCommercialCardSharePct) * 0.0178 +
      monthlyVolumeUsd * b2bCommercialCardSharePct * 0.0192;

    const monthlyL23DowngradeLeakageUsd = missingLevel23Data
      ? monthlyVolumeUsd * b2bCommercialCardSharePct * 0.0072
      : 0;

    const targetIcPlusMarkupUsd = monthlyVolumeUsd * 0.0018 + monthlyTxCount * 0.08 + 25;
    const targetOptimizedMonthlyFeesUsd = Math.round(optimizedWholesaleCost + targetIcPlusMarkupUsd);

    const currentProcessorExcessMarkupUsd = Math.max(
      0,
      totalMonthlyStatementFeesUsd - optimizedWholesaleCost - monthlyL23DowngradeLeakageUsd - targetIcPlusMarkupUsd
    );

    const monthlyRecoverableSavingsUsd = Math.max(
      0,
      Math.round(totalMonthlyStatementFeesUsd - targetOptimizedMonthlyFeesUsd)
    );
    const targetEffectiveRatePct = Number(
      ((targetOptimizedMonthlyFeesUsd / monthlyVolumeUsd) * 100).toFixed(2)
    );

    return {
      monthlyVolumeUsd,
      monthlyTxCount,
      totalMonthlyStatementFeesUsd,
      currentEffectiveRatePct,
      targetEffectiveRatePct,
      rateReductionBps: Math.round((currentEffectiveRatePct - targetEffectiveRatePct) * 100),
      monthlyL23DowngradeLeakageUsd: Math.round(monthlyL23DowngradeLeakageUsd),
      currentProcessorExcessMarkupUsd: Math.round(currentProcessorExcessMarkupUsd),
      targetOptimizedMonthlyFeesUsd,
      monthlyRecoverableSavingsUsd,
      annualRecoverableSavingsUsd: monthlyRecoverableSavingsUsd * 12
    };
  }

  // (c) 19 U.S.C. § 1313 Manufacturing & Wholesale Substitution Duty-Drawback Refund Estimator
  function calculateDutyDrawback(input) {
    input = input || {};
    const regularHtsusDutiesUsd = Math.max(0, numOr(input.regularHtsusDutiesUsd, 240000));
    const section301ChinaDutiesUsd = Math.max(0, numOr(input.section301ChinaDutiesUsd, 380000));
    const eligibleMpfHmfFeesUsd = Math.max(0, numOr(input.eligibleMpfHmfFeesUsd, 22000));

    // Non-Eligible Statutory Exclusions ($0 Refundable)
    const adCvdDutiesUsd = Math.max(0, numOr(input.adCvdDutiesUsd, 45000));
    const section232SteelAlumUsd = Math.max(0, numOr(input.section232SteelAlumUsd, 60000));
    const section201OrExcludedIeepaUsd = Math.max(0, numOr(input.section201OrExcludedIeepaUsd, 30000));

    const exportOrSubstitutionRatioPct = Math.min(100, Math.max(1, numOr(input.exportOrSubstitutionRatioPct, 42))) / 100;
    const drawbackProvision = input.drawbackProvision || "1313_j2_unused_substitution";
    const brokerContingencyPct = Math.min(35, Math.max(0, numOr(input.brokerContingencyPct, 15))) / 100;

    const includedMpfHmf =
      drawbackProvision === "1313_b_mfg_sub" ? 0 : eligibleMpfHmfFeesUsd;

    const totalGrossDutiesSubmittedUsd =
      regularHtsusDutiesUsd +
      section301ChinaDutiesUsd +
      eligibleMpfHmfFeesUsd +
      adCvdDutiesUsd +
      section232SteelAlumUsd +
      section201OrExcludedIeepaUsd;

    const flaggedExcludedTariffsUsd =
      adCvdDutiesUsd +
      section232SteelAlumUsd +
      section201OrExcludedIeepaUsd +
      (drawbackProvision === "1313_b_mfg_sub" ? eligibleMpfHmfFeesUsd : 0);

    const eligibleDutyPoolUsd =
      regularHtsusDutiesUsd + section301ChinaDutiesUsd + includedMpfHmf;

    const matchedExportEligibleDutiesUsd = eligibleDutyPoolUsd * exportOrSubstitutionRatioPct;
    const grossCbp99PctRefundUsd = Math.round(matchedExportEligibleDutiesUsd * 0.99);
    const brokerFeeUsd = Math.round(grossCbp99PctRefundUsd * brokerContingencyPct);
    const netImporterRefundUsd = grossCbp99PctRefundUsd - brokerFeeUsd;

    const exclusionFlags = [];
    if (adCvdDutiesUsd > 0) {
      exclusionFlags.push(`EXCLUDED: $${adCvdDutiesUsd.toLocaleString("en-US")} Antidumping/Countervailing Duties (AD/CVD) — strictly non-refundable under 19 U.S.C. § 1677h.`);
    }
    if (section232SteelAlumUsd > 0) {
      exclusionFlags.push(`EXCLUDED: $${section232SteelAlumUsd.toLocaleString("en-US")} Section 232 Steel/Aluminum/Auto Tariffs — barred from duty drawback by Presidential Proclamations.`);
    }
    if (section201OrExcludedIeepaUsd > 0) {
      exclusionFlags.push(`EXCLUDED: $${section201OrExcludedIeepaUsd.toLocaleString("en-US")} Section 201 Safeguard / Proclamation-Excluded IEEPA Tariffs — stripped from eligible pool.`);
    }
    if (drawbackProvision === "1313_b_mfg_sub" && eligibleMpfHmfFeesUsd > 0) {
      exclusionFlags.push(`EXCLUDED UNDER § 1313(b): $${eligibleMpfHmfFeesUsd.toLocaleString("en-US")} MPF/HMF — recoverable under § 1313(j) unused drawback, excluded from § 1313(a)/(b) manufacturing calculation.`);
    }

    return {
      drawbackProvision,
      totalGrossDutiesSubmittedUsd: Math.round(totalGrossDutiesSubmittedUsd),
      flaggedExcludedTariffsUsd: Math.round(flaggedExcludedTariffsUsd),
      eligibleDutyPoolUsd: Math.round(eligibleDutyPoolUsd),
      exportOrSubstitutionRatioPct: Math.round(exportOrSubstitutionRatioPct * 100),
      grossCbp99PctRefundUsd,
      brokerFeeUsd,
      netImporterRefundUsd,
      exclusionFlags
    };
  }

  // (d) Cell Tower Ground/Rooftop Lease 1%-vs-3% Escalator 20-Year NPV Calculator
  function calculateCellTowerLeaseNpv(input) {
    input = input || {};
    const monthlyBaseRentUsd = Math.max(200, numOr(input.monthlyBaseRentUsd, 1850));
    const monthlyColocationShareUsd = Math.max(0, numOr(input.monthlyColocationShareUsd, 250));
    const lowEscalatorPct = Math.min(15, Math.max(0, numOr(input.lowEscalatorPct, 1.0))) / 100;
    const marketEscalatorPct = Math.min(15, Math.max(0, numOr(input.marketEscalatorPct, 3.0))) / 100;
    const termYears = Math.min(50, Math.max(5, Math.round(numOr(input.termYears, 20))));
    const discountRate = Math.min(20, Math.max(1, numOr(input.discountRatePct, 7.0))) / 100;

    const year1AnnualRentUsd = (monthlyBaseRentUsd + monthlyColocationShareUsd) * 12;

    let lowNominalTotal = 0;
    let lowNpv = 0;
    let marketNominalTotal = 0;
    let marketNpv = 0;

    for (let yr = 1; yr <= termYears; yr++) {
      const lowYrCash = year1AnnualRentUsd * Math.pow(1 + lowEscalatorPct, yr - 1);
      const mktYrCash = year1AnnualRentUsd * Math.pow(1 + marketEscalatorPct, yr - 1);
      lowNominalTotal += lowYrCash;
      marketNominalTotal += mktYrCash;
      lowNpv += lowYrCash / Math.pow(1 + discountRate, yr);
      marketNpv += mktYrCash / Math.pow(1 + discountRate, yr);
    }

    const endingMonthlyLowUsd = Math.round(
      (monthlyBaseRentUsd + monthlyColocationShareUsd) * Math.pow(1 + lowEscalatorPct, termYears - 1)
    );
    const endingMonthlyMarketUsd = Math.round(
      (monthlyBaseRentUsd + monthlyColocationShareUsd) * Math.pow(1 + marketEscalatorPct, termYears - 1)
    );

    return {
      termYears,
      year1AnnualRentUsd: Math.round(year1AnnualRentUsd),
      endingMonthlyLowUsd,
      endingMonthlyMarketUsd,
      lowNominalTotalUsd: Math.round(lowNominalTotal),
      marketNominalTotalUsd: Math.round(marketNominalTotal),
      nominalRentLostOn1PctUsd: Math.round(marketNominalTotal - lowNominalTotal),
      lowNpvUsd: Math.round(lowNpv),
      marketNpvUsd: Math.round(marketNpv),
      npvGainFrom3PctUsd: Math.round(marketNpv - lowNpv),
      fairEasementBuyout18xUsd: Math.round(year1AnnualRentUsd * 18),
      lowballAggregatorOffer12xUsd: Math.round(year1AnnualRentUsd * 12)
    };
  }

  // (e) ARIN /22 vs. RIPE /24 IPv4 Leasing Net-Yield & 2027 Registry-Fee Calculator
  function calculateIpv4Yield(input) {
    input = input || {};
    const purchasePricePerIpUsd = Math.max(10, numOr(input.purchasePricePerIpUsd, 34));
    const monthlyLeaseRatePerIpUsd = Math.max(0.1, numOr(input.monthlyLeaseRatePerIpUsd, 0.48));
    const occupancyPct = Math.min(100, Math.max(10, numOr(input.occupancyPct, 92))) / 100;
    const brokerCommissionPct = Math.min(40, Math.max(0, numOr(input.brokerCommissionPct, 12))) / 100;
    const abuseReservePct = Math.min(15, Math.max(0, numOr(input.abuseReservePct, 2))) / 100;
    const eurToUsd = Math.max(0.6, numOr(input.eurToUsd, 1.08));
    const arinAnnualRspFeeUsd = Math.max(0, numOr(input.arinAnnualRspFeeUsd, 500));
    const ripeAnnualLirFeeEur = Math.max(0, numOr(input.ripeAnnualLirFeeEur, 1850));

    function evalBlock(ipCount, annualRegistryUsd, label) {
      const capitalBasisUsd = ipCount * purchasePricePerIpUsd;
      const grossAnnualLeaseUsd = ipCount * monthlyLeaseRatePerIpUsd * 12 * occupancyPct;
      const marketplaceFeeUsd = grossAnnualLeaseUsd * brokerCommissionPct;
      const abuseCleanFeeUsd = grossAnnualLeaseUsd * abuseReservePct;
      const netAnnualIncomeUsd = grossAnnualLeaseUsd - marketplaceFeeUsd - abuseCleanFeeUsd - annualRegistryUsd;
      const netYieldPct = Number(((netAnnualIncomeUsd / capitalBasisUsd) * 100).toFixed(2));
      const registryDragPerIpUsd = Number((annualRegistryUsd / ipCount).toFixed(2));
      const paybackYears = netAnnualIncomeUsd > 0 ? Number((capitalBasisUsd / netAnnualIncomeUsd).toFixed(1)) : null;
      return {
        label,
        ipCount,
        capitalBasisUsd: Math.round(capitalBasisUsd),
        grossAnnualLeaseUsd: Math.round(grossAnnualLeaseUsd),
        annualRegistryUsd: Math.round(annualRegistryUsd),
        registryDragPerIpUsd,
        marketplaceAndAbuseUsd: Math.round(marketplaceFeeUsd + abuseCleanFeeUsd),
        netAnnualIncomeUsd: Math.round(netAnnualIncomeUsd),
        netYieldPct,
        paybackYears
      };
    }

    const arin22 = evalBlock(1024, arinAnnualRspFeeUsd, "ARIN /22 Block (1,024 IPv4s)");
    const ripe24DedicatedLir = evalBlock(256, ripeAnnualLirFeeEur * eurToUsd, "RIPE /24 Dedicated LIR (256 IPv4s)");
    const ripe22PortfolioLir = evalBlock(1024, ripeAnnualLirFeeEur * eurToUsd, "RIPE 4x /24 (/22 Equiv, 1,024 IPv4s under 1 LIR)");

    return {
      purchasePricePerIpUsd,
      monthlyLeaseRatePerIpUsd,
      arin22,
      ripe24DedicatedLir,
      ripe22PortfolioLir,
      yieldSpreadArin22VsRipe24Pct: Number((arin22.netYieldPct - ripe24DedicatedLir.netYieldPct).toFixed(2))
    };
  }

  return {
    calculateCostSegregation,
    calculateInterchangeAudit,
    calculateDutyDrawback,
    calculateCellTowerLeaseNpv,
    calculateIpv4Yield
  };
});

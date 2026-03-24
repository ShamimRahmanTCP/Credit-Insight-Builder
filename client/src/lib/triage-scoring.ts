import {
  type TriageState,
  ISSUE_TYPES,
  SCORING,
  DISCREPANCY_ISSUE_TYPES,
  DEROGATORY_ISSUE_TYPES,
  isPossiblyIncorrect,
  isConfidenceStrong,
  isConfidenceMeaningful,
  getAccuracyFieldForScoring,
  getIssueAgeForScoring,
  isRecentAgeOrDuration,
  isMidAgeOrDuration,
} from "./triage-config";

export interface TriageScores {
  urgencyScore: number;
  complexityScore: number;
  quickWinScore: number;
  professionalReviewFitScore: number;
  resultBucket: string;
  bucketLabel: string;
}

export interface PriorityItem {
  label: string;
  reason: string;
  nextSteps?: string[];
}

export interface UrgencyDriver {
  label: string;
  points: number;
}

export interface ScoreContribution {
  key: string;
  label: string;
  value: number;
}

export interface TriageResult {
  scores: TriageScores;
  topPriorityCategory: string;
  likelyQuickWinCategory: string | null;
  likelyLongerTermCategory: string;
  recommendationType: "DIY" | "Mixed" | "Professional Review";
  recommendationExplanation: string;
  reasoningSnippets: string[];
  priorityList: PriorityItem[];
  quickWins: PriorityItem[];
  longerTermItems: PriorityItem[];
  urgencyDrivers: UrgencyDriver[];
  urgencyContributors: ScoreContribution[];
  quickWinContributors: ScoreContribution[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function getIssueLabel(value: string): string {
  return ISSUE_TYPES.find((i) => i.value === value)?.label ?? value;
}

function hasIssue(selected: string[], type: string): boolean {
  return selected.includes(type);
}

function countInSet(selected: string[], types: string[]): number {
  return selected.filter((s) => types.includes(s)).length;
}

function computeUrgencyScore(state: TriageState): number {
  const cfg = SCORING.urgency;
  let score = cfg.base;

  score += cfg.goalWeights[state.goal] ?? 10;
  score += cfg.timelineWeights[state.timeline] ?? 0;

  const count = state.selectedIssues.length;
  if (count >= 5) score += cfg.issueCountPressure["5+"];
  else if (count >= 3) score += cfg.issueCountPressure["3-4"];

  for (const issueType of state.selectedIssues) {
    if (cfg.criticalIssuePressure[issueType]) {
      score += cfg.criticalIssuePressure[issueType];
    }
  }

  return clamp(score, 0, 100);
}

function computeComplexityScore(state: TriageState): number {
  const cfg = SCORING.complexity;
  let score = cfg.base;

  const count = state.selectedIssues.length;
  if (count >= 5) score += cfg.issueCountWeights["5+"];
  else if (count >= 3) score += cfg.issueCountWeights["3-4"];
  else if (count === 2) score += cfg.issueCountWeights[2];
  else if (count === 1) score += cfg.issueCountWeights[1];

  for (const issueType of state.selectedIssues) {
    score += cfg.issueTypeComplexity[issueType] ?? 0;
  }

  score += cfg.errorConfidenceBoost[state.errorConfidence] ?? 0;

  for (const issueType of state.selectedIssues) {
    const detail = state.issueDetails[issueType];
    if (!detail) continue;
    const accuracyField = getAccuracyFieldForScoring(detail);
    if (accuracyField) {
      score += cfg.perIssueAccuracyBoost[accuracyField] ?? 0;
    }
  }

  return clamp(score, 0, 100);
}

function computeQuickWinScore(state: TriageState): number {
  const cfg = SCORING.quickWin;
  let score = 0;

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    score += cfg.utilizationBase;
    const detail = state.issueDetails["high-utilization"];
    if (detail?.utilizationLevel) {
      score += cfg.utilizationBuckets[detail.utilizationLevel] ?? 0;
    }
    if (detail?.payingMinimumOnly === "yes") {
      score += cfg.minimumOnlyBoost;
    }
  }

  for (const issueType of state.selectedIssues) {
    const detail = state.issueDetails[issueType];

    let hasFlag = false;
    if (issueType === "not-mine") {
      hasFlag = isConfidenceMeaningful(detail?.belongsToMeConfidence);
    } else if (issueType === "other-issue") {
      hasFlag = isConfidenceMeaningful(detail?.reportingIncorrectConfidence);
    } else if (issueType === "incorrect-info" || issueType === "duplicates") {
      hasFlag = isPossiblyIncorrect(detail?.reportAccuracy);
    } else if (issueType === "high-utilization") {
      hasFlag = isPossiblyIncorrect(detail?.balanceReportingAccuracy);
    } else {
      hasFlag = isPossiblyIncorrect(detail?.reportAccuracy);
    }

    if (cfg.discrepancyIndicators[issueType] && hasFlag) {
      score += cfg.discrepancyIndicators[issueType];
    }

    if (!detail) continue;
    const age = getIssueAgeForScoring(detail);
    if (!age || !hasFlag) continue;

    if (isRecentAgeOrDuration(age)) {
      score += cfg.ageDiscrepancyBoost.recentInaccurate;
    } else if (isMidAgeOrDuration(age)) {
      score += cfg.ageDiscrepancyBoost.midInaccurate;
    }
  }

  for (const issueType of state.selectedIssues) {
    if (cfg.severePenalties[issueType]) {
      score += cfg.severePenalties[issueType];
    }
  }

  return clamp(score, 0, 100);
}

function computeProfessionalReviewFitScore(
  state: TriageState,
  urgency: number,
  complexity: number,
  quickWin: number
): number {
  const cfg = SCORING.professionalReview;
  const issueCountNormalized = clamp(state.selectedIssues.length * 10, 0, 100);

  let score =
    cfg.blendWeights.urgency * urgency +
    cfg.blendWeights.complexity * complexity +
    cfg.blendWeights.quickWin * quickWin +
    cfg.blendWeights.issueCount * issueCountNormalized;

  if (state.goal === "mortgage" && state.timeline === "asap") {
    score += cfg.boosts.mortgageAsap;
  } else if (state.goal === "mortgage" && state.timeline === "3-6mo") {
    score += cfg.boosts.mortgage36mo;
  }

  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);
  if (discrepancyCount >= 2) {
    score += cfg.boosts.multipleDiscrepancies;
  }

  if (hasIssue(state.selectedIssues, "bankruptcy")) score += cfg.boosts.bankruptcy;
  if (hasIssue(state.selectedIssues, "repossession")) score += cfg.boosts.repossession;
  if (state.selectedIssues.length >= 5) score += cfg.boosts.fivePlusIssues;

  return clamp(score, 0, 100);
}

function computeResultBucket(urgency: number, complexity: number, quickWin: number, state: TriageState): { resultBucket: string; bucketLabel: string } {
  const cfg = SCORING.buckets;

  if (urgency >= cfg.highUrgencyThreshold && complexity >= cfg.highComplexityThreshold) {
    return { resultBucket: "highUrgencyHighComplexity", bucketLabel: "High priority, complex situation" };
  }
  if (urgency >= cfg.highUrgencyThreshold && complexity < cfg.highComplexityThreshold) {
    return { resultBucket: "highUrgencyLowerComplexity", bucketLabel: "High priority, more straightforward" };
  }
  if (urgency < cfg.highUrgencyThreshold && quickWin >= cfg.quickWinThreshold) {
    return { resultBucket: "lowerUrgencyHighQuickWin", bucketLabel: "Potential quick wins available" };
  }
  return { resultBucket: "exploratoryLowerComplexity", bucketLabel: "Exploratory, lower complexity" };
}

function computeRecommendationType(proScore: number, quickWin: number): "DIY" | "Mixed" | "Professional Review" {
  const cfg = SCORING.recommendation;
  if (proScore >= cfg.professionalThreshold) return "Professional Review";
  if (proScore >= cfg.mixedLower) return "Mixed";
  if (proScore < cfg.mixedLower && quickWin >= cfg.diyQuickWinMinimum) return "DIY";
  return "Mixed";
}

function hasPossibleIncorrectReportData(state: TriageState): boolean {
  return state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine" || issueType === "other-issue") return false;
    if (issueType === "high-utilization") return isPossiblyIncorrect(d.balanceReportingAccuracy);
    return isPossiblyIncorrect(d.reportAccuracy);
  });
}

function hasMeaningfulDiscrepancySignal(state: TriageState): boolean {
  return state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine") return isConfidenceMeaningful(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceMeaningful(d.reportingIncorrectConfidence);
    return false;
  });
}

function deriveTopPriorityCategory(state: TriageState, quickWinScore: number): string {
  const hasHighUncertainty = state.errorConfidence === "very-likely" || state.errorConfidence === "maybe";
  const possibleIncorrectData = hasPossibleIncorrectReportData(state);
  const meaningfulDiscrepancy = hasMeaningfulDiscrepancySignal(state);
  const hasStrongDiscrepancyCategorySelected =
    state.selectedIssues.includes("not-mine") || state.selectedIssues.includes("other-issue");

  if (meaningfulDiscrepancy || possibleIncorrectData || (hasHighUncertainty && hasStrongDiscrepancyCategorySelected)) {
    return "Potential reporting review priorities";
  }

  if (hasIssue(state.selectedIssues, "high-utilization") && quickWinScore >= 30) {
    return "Balance & utilization priorities";
  }

  if (state.selectedIssues.some((i) => DEROGATORY_ISSUE_TYPES.includes(i))) {
    return "Derogatory account priorities";
  }

  return "Credit profile cleanup priorities";
}

function deriveQuickWinCategory(state: TriageState, quickWinScore: number): string | null {
  if (quickWinScore < 20) return null;

  const hasUtil = hasIssue(state.selectedIssues, "high-utilization");
  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);

  if (hasUtil && discrepancyCount === 0) return "Balance & utilization actions";
  if (discrepancyCount > 0) return "Potential reporting discrepancy review";
  return "Foundational credit hygiene";
}

function deriveLongerTermCategory(state: TriageState): string {
  if (hasIssue(state.selectedIssues, "bankruptcy") || hasIssue(state.selectedIssues, "repossession")) {
    return "Longer-term derogatory recovery planning";
  }
  if (hasIssue(state.selectedIssues, "collections") || hasIssue(state.selectedIssues, "charge-offs")) {
    return "Account resolution & monitoring priorities";
  }
  return "Ongoing credit behavior & monitoring";
}

function generateReasoningSnippets(state: TriageState, scores: TriageScores): string[] {
  const snippets: string[] = [];

  if (state.goal === "mortgage" && state.timeline === "asap") {
    snippets.push("You indicated a time-sensitive mortgage goal, which may make prioritization especially important.");
  } else if (state.timeline === "asap" || state.timeline === "3-6mo") {
    snippets.push("You indicated a time-sensitive goal, which may make prioritization more important.");
  }

  const meaningfulDiscrepancy = hasMeaningfulDiscrepancySignal(state);
  const possibleIncorrectData = hasPossibleIncorrectReportData(state);

  if (meaningfulDiscrepancy) {
    snippets.push("You flagged items that look unfamiliar or inconsistent. Documenting and verifying these details may be a productive next step.");
  } else if (possibleIncorrectData) {
    snippets.push("Some items may be inaccurate or incomplete based on the details you provided. A closer review may help clarify.");
  } else if (state.errorConfidence === "very-likely" || state.errorConfidence === "maybe") {
    snippets.push("You indicated there may be errors on your report. A review can help clarify what may need attention.");
  }

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    const detail = state.issueDetails["high-utilization"];
    const level = detail?.utilizationLevel;
    if (level === "75+" || level === "50-75") {
      snippets.push("High credit card utilization may be one of the more actionable areas to address, depending on account details.");
    } else {
      snippets.push("Credit card utilization was flagged and may be worth reviewing as part of your overall plan.");
    }
  }

  if (state.selectedIssues.length >= 3) {
    snippets.push("Multiple issue types can increase complexity and may benefit from a structured plan.");
  }

  if (state.selectedIssues.some((i) => DEROGATORY_ISSUE_TYPES.includes(i))) {
    snippets.push("Derogatory items on a credit report can have a significant impact and may warrant careful review for accuracy.");
  }

  if (hasIssue(state.selectedIssues, "not-mine")) {
    snippets.push("Accounts or information you don't recognize may indicate mixed files or identity issues worth investigating.");
  }

  if (scores.professionalReviewFitScore >= 60) {
    snippets.push("The combination of factors you described may benefit from professional review to develop a comprehensive approach.");
  }

  return snippets.slice(0, 6);
}

function getGoalReadinessItem(state: TriageState): PriorityItem {
  const isTimeSensitive = state.timeline === "asap" || state.timeline === "3-6mo";
  if (state.goal === "mortgage") {
    return {
      label: isTimeSensitive ? "Prepare for mortgage readiness" : "Build toward mortgage qualification",
      reason: "Mortgage underwriting reviews credit closely; addressing key items ahead of time may help.",
      nextSteps: [
        "Review your reports and note any derogatory or unfamiliar items.",
        "Avoid opening new accounts or generating new inquiries until after your application.",
        "Stabilize credit card utilization below 30% if possible.",
        "Document any items that appear inaccurate and verify details before taking action.",
      ],
    };
  }
  if (state.goal === "auto") {
    return {
      label: isTimeSensitive ? "Prepare for auto loan readiness" : "Strengthen your profile for auto financing",
      reason: "Auto lenders consider recent delinquencies and utilization; targeted steps may help.",
      nextSteps: [
        "Review your reports for recent delinquencies and high-balance accounts.",
        "Reduce utilization on revolving accounts if feasible before applying.",
        "Avoid new inquiries close to your planned application date.",
        "Note any items that look inconsistent and verify the details.",
      ],
    };
  }
  if (state.goal === "rent") {
    return {
      label: isTimeSensitive ? "Prepare for rental application readiness" : "Strengthen your rental application profile",
      reason: "Landlords often focus on recent delinquencies and overall stability, so avoiding new negative activity and maintaining consistent payment behavior may help strengthen your application.",
      nextSteps: [
        "Focus on any recent delinquencies or collection accounts that may appear on a screening report.",
        "Compile documentation or explanations for items that may need context.",
        "Stabilize credit card utilization and avoid new credit applications before your search.",
        "Review your reports for any unfamiliar items and verify details.",
      ],
    };
  }
  if (state.goal === "credit-card") {
    return {
      label: isTimeSensitive ? "Prepare for credit card application" : "Improve your credit card approval profile",
      reason: "Card issuers weigh utilization, recent history, and overall credit mix.",
      nextSteps: [
        "Review current utilization across all cards; aim to reduce high balances where feasible.",
        "Check for any recent derogatory marks that may impact approval decisions.",
        "Avoid multiple applications in a short window to minimize inquiry impact.",
        "Verify your report details are accurate and consistent across all reports.",
      ],
    };
  }
  return {
    label: isTimeSensitive ? "Take action on the items most relevant to your timeline" : "Build a staged credit improvement plan",
    reason: "A structured, step-by-step approach may help you make steady progress.",
    nextSteps: [
      "List the specific items on your report that you want to address.",
      "Prioritize items by recency and potential impact on your goals.",
      "Set a monitoring cadence (monthly or quarterly) to track changes.",
      "Consider professional guidance if your situation involves multiple complex issues.",
    ],
  };
}

function getDerogatoryNextSteps(state: TriageState): string[] {
  const steps: string[] = [
    "List each derogatory item with creditor name, amount, status, and date last reported.",
    "Confirm whether the status is accurate (paid/unpaid/closed) before deciding next steps.",
  ];
  if (hasIssue(state.selectedIssues, "collections")) {
    steps.push("For collections, note whether the original creditor is different from the collecting agency.");
  }
  if (hasIssue(state.selectedIssues, "charge-offs")) {
    steps.push("For charge-offs, verify the balance and whether any subsequent activity has been reported.");
  }
  if (hasIssue(state.selectedIssues, "medical-collections")) {
    steps.push("For medical collections, document the provider, collector, amount, and dates reported.");
  }
  if (hasIssue(state.selectedIssues, "student-loan-issues")) {
    steps.push("For student loans, note the servicer, current status, and any months marked late or past due.");
  }
  steps.push("If any details look inconsistent, document and verify before taking formal follow-up actions.");
  return steps;
}

function getDiscrepancyPriorityItem(state: TriageState): PriorityItem {
  const meaningfulDiscrepancy = hasMeaningfulDiscrepancySignal(state);
  const possibleIncorrectData = hasPossibleIncorrectReportData(state);
  const hasStrongSignal = meaningfulDiscrepancy || possibleIncorrectData;
  const nextSteps: string[] = [];
  if (hasIssue(state.selectedIssues, "not-mine")) {
    nextSteps.push("Document what you see (reporting source, item name, dates) for each unfamiliar account.");
    nextSteps.push("Verify details before taking formal follow-up actions.");
  }
  if (hasIssue(state.selectedIssues, "other-issue")) {
    nextSteps.push("Note which items appear to be reported incorrectly and what the discrepancy is.");
    nextSteps.push("Gather supporting documentation before contacting the creditor or reporting agency.");
  }
  if (hasIssue(state.selectedIssues, "incorrect-info") || hasIssue(state.selectedIssues, "duplicates")) {
    nextSteps.push("Compare the item details across all reports to identify inconsistencies.");
  }
  if (nextSteps.length === 0) {
    nextSteps.push("Review the items you flagged and document any details that appear inconsistent.");
    nextSteps.push("Verify accuracy before deciding on next steps.");
  }
  nextSteps.push("If you confirm a specific, documented inconsistency, you can consider the formal dispute process as one option for follow-up.");
  return {
    label: "Review potential reporting discrepancies",
    reason: hasStrongSignal
      ? "Items you flagged as potentially inaccurate or unfamiliar should be reviewed and verified first, as they can directly impact how your profile is evaluated."
      : "You selected issue types that may involve reporting discrepancies. Reviewing the details more closely can help determine if follow-up is warranted.",
    nextSteps,
  };
}

function getUtilizationPriorityItem(state: TriageState): PriorityItem {
  const detail = state.issueDetails["high-utilization"];
  const nextSteps: string[] = [
    "Identify which cards carry the highest utilization relative to their limits.",
  ];
  if (detail?.utilizationLevel === "75+" || detail?.utilizationLevel === "50-75") {
    nextSteps.push("Consider options to reduce balances on high-utilization cards if feasible.");
  }
  if (state.timeline === "asap" || state.timeline === "3-6mo") {
    nextSteps.push("Avoid large balance swings month-to-month if your goal is time-sensitive.");
  }
  nextSteps.push("Monitor statement closing dates, as reported balances may differ from current balances.");
  return {
    label: "Prioritize utilization and balance strategy",
    reason: "Credit utilization is a significant scoring factor and may be one of the more actionable areas to address.",
    nextSteps,
  };
}

function getMonitoringFallbackItem(): PriorityItem {
  return {
    label: "Build a staged monitoring and follow-up plan",
    reason: "Tracking changes to your credit report over time may help you measure progress and identify new issues.",
    nextSteps: [
      "Review your credit report details and note items you want to track.",
      "Set a monitoring cadence (monthly or quarterly) to check for changes.",
      "Document any items that shift in status and compare over time.",
    ],
  };
}

function getDocumentationFallbackItem(): PriorityItem {
  return {
    label: "Organize your credit documentation",
    reason: "Having a clear record of your accounts and their details may help when deciding what to address first.",
    nextSteps: [
      "List each account on your report with its current status and balance.",
      "Note which items are most relevant to your stated goal.",
      "Gather any supporting documents (statements, letters) for items you want to review.",
    ],
  };
}

function hasAnyDiscrepancyFlag(state: TriageState): boolean {
  return state.selectedIssues.some((issueType) => {
    if (!DISCREPANCY_ISSUE_TYPES.includes(issueType)) return false;
    const detail = state.issueDetails[issueType];
    if (issueType === "not-mine") return isConfidenceMeaningful(detail?.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceMeaningful(detail?.reportingIncorrectConfidence);
    return isPossiblyIncorrect(detail?.reportAccuracy);
  });
}

function generatePriorityList(state: TriageState, _scores: TriageScores): PriorityItem[] {
  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);
  const meaningfulDiscrepancy = hasMeaningfulDiscrepancySignal(state);
  const possibleIncorrectData = hasPossibleIncorrectReportData(state);
  const hasDiscrepancy = meaningfulDiscrepancy || possibleIncorrectData || (discrepancyCount > 0 && hasAnyDiscrepancyFlag(state));
  const hasUtil = hasIssue(state.selectedIssues, "high-utilization");
  const hasDerogatory = state.selectedIssues.some((i) => DEROGATORY_ISSUE_TYPES.includes(i));

  const slots: PriorityItem[] = [];

  if (hasDiscrepancy) {
    slots.push(getDiscrepancyPriorityItem(state));
  }
  if (hasUtil && slots.length < 2) {
    slots.push(getUtilizationPriorityItem(state));
  }
  if (hasDerogatory && slots.length < 2) {
    slots.push({
      label: "Organize derogatory account details for timeline planning",
      reason: "Understanding the age, status, and accuracy of derogatory items may help you develop an informed strategy.",
      nextSteps: getDerogatoryNextSteps(state),
    });
  }

  const fallbacks = [getMonitoringFallbackItem, getDocumentationFallbackItem];
  let fallbackIdx = 0;
  while (slots.length < 2) {
    slots.push(fallbacks[fallbackIdx]());
    fallbackIdx++;
  }

  const goalItem = getGoalReadinessItem(state);
  slots.push(goalItem);

  return slots.slice(0, 3);
}

function getFallbackQuickWin(state: TriageState): PriorityItem | null {
  const meaningfulDiscrepancy = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine") return isConfidenceMeaningful(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceMeaningful(d.reportingIncorrectConfidence);
    if (issueType === "incorrect-info" || issueType === "duplicates") return isPossiblyIncorrect(d.reportAccuracy);
    return false;
  });

  if (meaningfulDiscrepancy) {
    return {
      label: "Document one specific inconsistency for follow-up",
      reason: "When you can point to a specific, documented inconsistency, it is easier to decide an appropriate next step.",
    };
  }

  const possibleIncorrectData = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    return isPossiblyIncorrect(d.reportAccuracy) || isPossiblyIncorrect(d.balanceReportingAccuracy);
  });

  if (possibleIncorrectData) {
    return {
      label: "Pick one item marked uncertain and verify the details",
      reason: "Focusing on one uncertain item can help you clarify what is accurate before deciding next steps.",
    };
  }

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    return {
      label: "Identify the card with the highest utilization",
      reason: "Knowing which card is driving utilization can help you choose practical next steps.",
    };
  }

  return {
    label: "Write down the most recent item you flagged and confirm status",
    reason: "A single confirmed detail can help you prioritize what to do next.",
  };
}

function generateQuickWins(state: TriageState, quickWinScore: number): PriorityItem[] {
  if (quickWinScore < 20) return [];
  const items: PriorityItem[] = [];

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    const detail = state.issueDetails["high-utilization"];
    const level = detail?.utilizationLevel;
    if (level === "75+" || level === "50-75") {
      items.push({
        label: "Review credit card balances relative to limits",
        reason: "Reducing utilization may be one of the more impactful and relatively quick areas to address, if feasible.",
      });
    } else if (level === "30-50") {
      items.push({
        label: "Reduce utilization below 30% if feasible",
        reason: "Crossing below 30% can be a practical near-term goal depending on balances and timing.",
      });
    }
  }

  for (const issueType of DISCREPANCY_ISSUE_TYPES) {
    if (!hasIssue(state.selectedIssues, issueType)) continue;
    const detail = state.issueDetails[issueType];
    if (!detail) continue;

    let hasFlag = false;
    if (issueType === "not-mine") {
      hasFlag = isConfidenceMeaningful(detail.belongsToMeConfidence);
    } else if (issueType === "other-issue") {
      hasFlag = isConfidenceMeaningful(detail.reportingIncorrectConfidence);
    } else {
      hasFlag = isPossiblyIncorrect(detail.reportAccuracy);
    }

    if (hasFlag) {
      let reason: string;
      if (issueType === "not-mine") {
        reason = "Items that appear unfamiliar may be appropriate to document and follow up on after a closer review of the details.";
      } else if (issueType === "other-issue") {
        reason = "Items that may be reported incorrectly may be appropriate to document and follow up on after a closer review of the details.";
      } else {
        reason = "Items that may contain inaccuracies may be appropriate to document and follow up on after a closer review of the details.";
      }

      if (issueType === "not-mine") {
        items.push({
          label: "Review accounts you don't recognize for potential follow-up",
          reason,
        });
      } else {
        items.push({
          label: `Review ${getIssueLabel(issueType).toLowerCase()} for potential follow-up`,
          reason,
        });
      }
      break;
    }
  }

  const hasRecentAccuracyIssue = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    const age = getIssueAgeForScoring(d);
    if (!isRecentAgeOrDuration(age)) return false;

    if (issueType === "not-mine") return isConfidenceStrong(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceStrong(d.reportingIncorrectConfidence);
    if (issueType === "high-utilization") return isPossiblyIncorrect(d.balanceReportingAccuracy);
    return isPossiblyIncorrect(d.reportAccuracy);
  });

  if (hasRecentAccuracyIssue && items.length < 3) {
    items.push({
      label: "Prioritize recently reported items flagged as potentially inaccurate",
      reason: "More recent items that may be inaccurate could be higher-impact candidates for review.",
    });
  }

  if (quickWinScore >= 20 && items.length === 0) {
    const fallback = getFallbackQuickWin(state);
    if (fallback) items.push(fallback);
  }

  return items.slice(0, 3);
}

function generateLongerTermItems(state: TriageState): PriorityItem[] {
  const items: PriorityItem[] = [];

  if (hasIssue(state.selectedIssues, "bankruptcy")) {
    items.push({
      label: "Develop a post-bankruptcy credit rebuilding timeline",
      reason: "Bankruptcy has a long reporting window, but its impact typically diminishes over time with consistent positive behavior.",
    });
  }

  if (hasIssue(state.selectedIssues, "repossession")) {
    items.push({
      label: "Document repossession details and monitor reporting",
      reason: "Repossession may remain on your report for an extended period; verifying accuracy and monitoring changes is important.",
    });
  }

  if (hasIssue(state.selectedIssues, "collections") || hasIssue(state.selectedIssues, "charge-offs")) {
    items.push({
      label: "Plan a staged approach to outstanding derogatory accounts",
      reason: "Collections and charge-offs may benefit from a structured resolution plan that considers age, amount, and accuracy.",
    });
  }

  if (hasIssue(state.selectedIssues, "late-payments")) {
    const detail = state.issueDetails["late-payments"];
    if (detail?.reportAccuracy === "accurate") {
      items.push({
        label: "Establish consistent on-time payment habits going forward",
        reason: "Accurate late payment records will age over time; building a positive payment history is a key long-term strategy.",
      });
    }
  }

  if (hasIssue(state.selectedIssues, "medical-collections")) {
    items.push({
      label: "Organize medical collection details and monitor reporting",
      reason: "Medical collections may require staged review. Document the creditor, amount, and reporting details before deciding next steps.",
    });
  }

  if (hasIssue(state.selectedIssues, "student-loan-issues")) {
    items.push({
      label: "Map student loan status and payment history across servicers",
      reason: "Student loan reporting can involve multiple servicers and statuses. A clear timeline helps prioritize what to address.",
    });
  }

  if (items.length === 0) {
    items.push({
      label: "Maintain ongoing credit monitoring and healthy behaviors",
      reason: "Regular monitoring and responsible credit use are foundational to long-term credit health.",
    });
  }

  return items.slice(0, 3);
}

function getRecommendationExplanation(type: "DIY" | "Mixed" | "Professional Review"): string {
  switch (type) {
    case "Professional Review":
      return "Based on the combination of factors you described, your situation may benefit from a professional credit review. A specialist can help navigate multiple issues and develop a comprehensive strategy tailored to your goals.";
    case "Mixed":
      return "Your situation may benefit from a combination of self-directed steps and professional guidance. Some items may be suitable for DIY review while others could benefit from expert analysis.";
    case "DIY":
      return "Based on what you've shared, you may be able to start addressing some items on your own. Consider professional help if you encounter challenges or want expert guidance along the way.";
  }
}

function computeUrgencyDrivers(state: TriageState): UrgencyDriver[] {
  const cfg = SCORING.urgency;

  const GOAL_LABELS: Record<string, string> = {
    mortgage: "Mortgage goal",
    auto: "Auto loan goal",
    rent: "Rental goal",
    "credit-card": "Credit card approval goal",
    general: "General credit improvement goal",
    other: "Your goal",
  };

  const TIMELINE_LABELS: Record<string, string> = {
    asap: "ASAP timeline",
    "3-6mo": "3–6 month timeline",
    "6-12mo": "6–12 month timeline",
  };

  const CRITICAL_LABELS: Record<string, string> = {
    collections: "Collections on report",
    "charge-offs": "Charge-offs present",
    bankruptcy: "Bankruptcy on record",
    repossession: "Repossession on record",
  };

  const drivers: UrgencyDriver[] = [];

  const goalPoints = cfg.goalWeights[state.goal] ?? 10;
  if (goalPoints > 0 && GOAL_LABELS[state.goal]) {
    drivers.push({ label: GOAL_LABELS[state.goal], points: goalPoints });
  }

  const timelinePoints = cfg.timelineWeights[state.timeline] ?? 0;
  if (timelinePoints > 0 && TIMELINE_LABELS[state.timeline]) {
    drivers.push({ label: TIMELINE_LABELS[state.timeline], points: timelinePoints });
  }

  const count = state.selectedIssues.length;
  if (count >= 5) {
    drivers.push({ label: "Many issue types selected", points: cfg.issueCountPressure["5+"] });
  } else if (count >= 3) {
    drivers.push({ label: "Multiple issue types selected", points: cfg.issueCountPressure["3-4"] });
  }

  for (const issueType of state.selectedIssues) {
    const pts = cfg.criticalIssuePressure[issueType];
    if (pts && pts > 0 && CRITICAL_LABELS[issueType]) {
      drivers.push({ label: CRITICAL_LABELS[issueType], points: pts });
    }
  }

  return drivers
    .filter(d => d.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);
}

function computeUrgencyContributors(state: TriageState): ScoreContribution[] {
  const cfg = SCORING.urgency;

  const GOAL_LABELS: Record<string, string> = {
    mortgage: "Mortgage goal",
    auto: "Auto loan goal",
    rent: "Rental goal",
    "credit-card": "Credit card approval goal",
    general: "General credit improvement goal",
    other: "Your goal",
  };

  const TIMELINE_LABELS: Record<string, string> = {
    asap: "30–60 day timeline",
    "3-6mo": "3–6 month timeline",
    "6-12mo": "6–12 month timeline",
  };

  const CRITICAL_LABELS: Record<string, string> = {
    collections: "Collections",
    "charge-offs": "Charge-offs",
    bankruptcy: "Bankruptcy",
    repossession: "Repossession",
  };

  const base: ScoreContribution = { key: "base", label: "Baseline urgency", value: cfg.base };
  const contributors: ScoreContribution[] = [];

  const goalPts = cfg.goalWeights[state.goal] ?? 10;
  if (goalPts > 0 && GOAL_LABELS[state.goal]) {
    contributors.push({ key: "goal", label: GOAL_LABELS[state.goal], value: goalPts });
  }

  const timelinePts = cfg.timelineWeights[state.timeline] ?? 0;
  if (timelinePts > 0 && TIMELINE_LABELS[state.timeline]) {
    contributors.push({ key: "timeline", label: TIMELINE_LABELS[state.timeline], value: timelinePts });
  }

  const count = state.selectedIssues.length;
  if (count >= 5) {
    contributors.push({ key: "issueCount", label: "Many issue types selected", value: cfg.issueCountPressure["5+"] });
  } else if (count >= 3) {
    contributors.push({ key: "issueCount", label: "Multiple issue types selected", value: cfg.issueCountPressure["3-4"] });
  }

  for (const issueType of state.selectedIssues) {
    const pts = cfg.criticalIssuePressure[issueType];
    if (pts && pts > 0 && CRITICAL_LABELS[issueType]) {
      contributors.push({ key: `critical_${issueType}`, label: CRITICAL_LABELS[issueType], value: pts });
    }
  }

  const sorted = contributors
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 3);

  if (sorted.length < 3) {
    sorted.push(base);
  }

  return sorted.slice(0, 3);
}

function computeQuickWinContributors(state: TriageState): ScoreContribution[] {
  const cfg = SCORING.quickWin;
  const contributions: ScoreContribution[] = [];

  const UTIL_BUCKET_LABELS: Record<string, string> = {
    "30-50": "Moderate utilization",
    "50-75": "High utilization",
    "75+": "Very high utilization",
  };

  const DISCREPANCY_LABELS: Record<string, string> = {
    "not-mine": "Unrecognized account or inquiry",
    "incorrect-info": "Possible incorrect information",
    duplicates: "Duplicate account reporting",
    "other-issue": "Other reporting issue",
  };

  const PENALTY_LABELS: Record<string, string> = {
    bankruptcy: "Bankruptcy limits quick wins",
    repossession: "Repossession limits quick wins",
  };

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    contributions.push({ key: "utilizationBase", label: "Utilization opportunity", value: cfg.utilizationBase });
    const detail = state.issueDetails["high-utilization"];
    if (detail?.utilizationLevel) {
      const bucketPts = cfg.utilizationBuckets[detail.utilizationLevel] ?? 0;
      if (bucketPts > 0 && UTIL_BUCKET_LABELS[detail.utilizationLevel]) {
        contributions.push({ key: "utilizationBucket", label: UTIL_BUCKET_LABELS[detail.utilizationLevel], value: bucketPts });
      }
    }
    if (detail?.payingMinimumOnly === "yes") {
      contributions.push({ key: "minimumOnlyBoost", label: "Minimum-payment pattern", value: cfg.minimumOnlyBoost });
    }
  }

  for (const issueType of state.selectedIssues) {
    const detail = state.issueDetails[issueType];

    let hasFlag = false;
    if (issueType === "not-mine") {
      hasFlag = isConfidenceMeaningful(detail?.belongsToMeConfidence);
    } else if (issueType === "other-issue") {
      hasFlag = isConfidenceMeaningful(detail?.reportingIncorrectConfidence);
    } else if (issueType === "incorrect-info" || issueType === "duplicates") {
      hasFlag = isPossiblyIncorrect(detail?.reportAccuracy);
    } else if (issueType === "high-utilization") {
      hasFlag = isPossiblyIncorrect(detail?.balanceReportingAccuracy);
    } else {
      hasFlag = isPossiblyIncorrect(detail?.reportAccuracy);
    }

    if (cfg.discrepancyIndicators[issueType] && hasFlag) {
      contributions.push({
        key: `discrepancy_${issueType}`,
        label: DISCREPANCY_LABELS[issueType] ?? issueType,
        value: cfg.discrepancyIndicators[issueType],
      });
    }

    if (!detail) continue;
    const age = getIssueAgeForScoring(detail);
    if (!age || !hasFlag) continue;

    if (isRecentAgeOrDuration(age)) {
      contributions.push({ key: `age_${issueType}_recent`, label: "Recent possible reporting issue", value: cfg.ageDiscrepancyBoost.recentInaccurate });
    } else if (isMidAgeOrDuration(age)) {
      contributions.push({ key: `age_${issueType}_mid`, label: "Older possible reporting issue", value: cfg.ageDiscrepancyBoost.midInaccurate });
    }
  }

  for (const issueType of state.selectedIssues) {
    if (cfg.severePenalties[issueType]) {
      contributions.push({
        key: `penalty_${issueType}`,
        label: PENALTY_LABELS[issueType] ?? `${issueType} limits quick wins`,
        value: cfg.severePenalties[issueType],
      });
    }
  }

  return contributions
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 3);
}

export function computeTriageResults(state: TriageState): TriageResult {
  const urgencyScore = computeUrgencyScore(state);
  const complexityScore = computeComplexityScore(state);
  const quickWinScore = computeQuickWinScore(state);
  const professionalReviewFitScore = computeProfessionalReviewFitScore(state, urgencyScore, complexityScore, quickWinScore);

  const { resultBucket, bucketLabel } = computeResultBucket(urgencyScore, complexityScore, quickWinScore, state);
  const recommendationType = computeRecommendationType(professionalReviewFitScore, quickWinScore);

  const scores: TriageScores = {
    urgencyScore,
    complexityScore,
    quickWinScore,
    professionalReviewFitScore,
    resultBucket,
    bucketLabel,
  };

  return {
    scores,
    topPriorityCategory: deriveTopPriorityCategory(state, quickWinScore),
    likelyQuickWinCategory: deriveQuickWinCategory(state, quickWinScore),
    likelyLongerTermCategory: deriveLongerTermCategory(state),
    recommendationType,
    recommendationExplanation: getRecommendationExplanation(recommendationType),
    reasoningSnippets: generateReasoningSnippets(state, scores),
    priorityList: generatePriorityList(state, scores),
    quickWins: generateQuickWins(state, quickWinScore),
    longerTermItems: generateLongerTermItems(state),
    urgencyDrivers: computeUrgencyDrivers(state),
    urgencyContributors: computeUrgencyContributors(state),
    quickWinContributors: computeQuickWinContributors(state),
  };
}

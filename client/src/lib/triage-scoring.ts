import {
  type TriageState,
  type IssueDetail,
  ISSUE_TYPES,
  SCORING,
  DISCREPANCY_ISSUE_TYPES,
  DEROGATORY_ISSUE_TYPES,
  isPossiblyIncorrect,
  isConfidenceAny,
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
    if (cfg.discrepancyIndicators[issueType]) {
      score += cfg.discrepancyIndicators[issueType];
    }
  }

  for (const issueType of state.selectedIssues) {
    const detail = state.issueDetails[issueType];
    if (!detail) continue;

    const age = getIssueAgeForScoring(detail);
    if (!age) continue;

    let hasFlag = false;
    if (DISCREPANCY_ISSUE_TYPES.includes(issueType)) {
      if (issueType === "not-mine") {
        hasFlag = isConfidenceMeaningful(detail.belongsToMeConfidence);
      } else if (issueType === "other-issue") {
        hasFlag = isConfidenceMeaningful(detail.reportingIncorrectConfidence);
      } else {
        hasFlag = isPossiblyIncorrect(detail.reportAccuracy);
      }
    } else if (issueType === "high-utilization") {
      hasFlag = isPossiblyIncorrect(detail.balanceReportingAccuracy);
    } else {
      hasFlag = isPossiblyIncorrect(detail.reportAccuracy);
    }

    if (!hasFlag) continue;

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
    return { resultBucket: "highUrgencyHighComplexity", bucketLabel: "High priority — complex situation" };
  }
  if (urgency >= cfg.highUrgencyThreshold && complexity < cfg.highComplexityThreshold) {
    return { resultBucket: "highUrgencyLowerComplexity", bucketLabel: "High priority — more straightforward" };
  }
  if (urgency < cfg.highUrgencyThreshold && quickWin >= cfg.quickWinThreshold) {
    return { resultBucket: "lowerUrgencyHighQuickWin", bucketLabel: "Potential quick wins available" };
  }
  return { resultBucket: "exploratoryLowerComplexity", bucketLabel: "Exploratory — lower complexity" };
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

function hasAnyAccuracyFlags(state: TriageState): boolean {
  return state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine") return isConfidenceMeaningful(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceMeaningful(d.reportingIncorrectConfidence);
    if (issueType === "high-utilization") return isPossiblyIncorrect(d.balanceReportingAccuracy);
    return isPossiblyIncorrect(d.reportAccuracy);
  });
}

function deriveTopPriorityCategory(state: TriageState, quickWinScore: number): string {
  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);
  const hasHighUncertainty = state.errorConfidence === "very-likely" || state.errorConfidence === "maybe";
  const possibleIncorrectData = hasPossibleIncorrectReportData(state);
  const meaningfulDiscrepancy = hasMeaningfulDiscrepancySignal(state);

  if (discrepancyCount > 0 && (hasHighUncertainty || possibleIncorrectData || meaningfulDiscrepancy)) {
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
    snippets.push("You flagged items that look unfamiliar or inconsistent — documenting and verifying these details may be a productive next step.");
  } else if (possibleIncorrectData) {
    snippets.push("Some items may be inaccurate or incomplete based on the details you provided — a closer review may help clarify.");
  } else if (state.errorConfidence === "very-likely" || state.errorConfidence === "maybe") {
    snippets.push("You indicated there may be errors on your report — a review can help clarify what may need attention.");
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

function generatePriorityList(state: TriageState, scores: TriageScores): PriorityItem[] {
  const items: PriorityItem[] = [];

  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);
  const meaningfulDiscrepancy = hasMeaningfulDiscrepancySignal(state);
  const possibleIncorrectData = hasPossibleIncorrectReportData(state);

  if (meaningfulDiscrepancy || possibleIncorrectData || discrepancyCount > 0) {
    const hasStrongSignal = meaningfulDiscrepancy || possibleIncorrectData;
    items.push({
      label: "Review potential reporting discrepancies",
      reason: hasStrongSignal
        ? "Items you flagged as potentially inaccurate or unfamiliar may be appropriate to review, document, and verify before deciding next steps."
        : "You selected issue types that may involve reporting discrepancies — reviewing the details more closely can help determine if follow-up is warranted.",
    });
  }

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    items.push({
      label: "Prioritize utilization and balance strategy",
      reason: "Credit utilization is a significant scoring factor and may be one of the more actionable areas to address.",
    });
  }

  if (state.selectedIssues.some((i) => DEROGATORY_ISSUE_TYPES.includes(i))) {
    items.push({
      label: "Organize derogatory account details for timeline planning",
      reason: "Understanding the age, status, and accuracy of derogatory items may help you develop an informed strategy.",
    });
  }

  if (state.timeline === "asap" || state.timeline === "3-6mo") {
    items.push({
      label: "Focus on time-sensitive goal readiness",
      reason: "Your stated timeline suggests prioritizing actions that may have the most near-term relevance.",
    });
  }

  items.push({
    label: "Build a staged monitoring and follow-up plan",
    reason: "Tracking changes to your credit report over time may help you measure progress and identify new issues.",
  });

  return items.slice(0, 3);
}

function generateQuickWins(state: TriageState, quickWinScore: number): PriorityItem[] {
  if (quickWinScore < 20) return [];
  const items: PriorityItem[] = [];

  if (hasIssue(state.selectedIssues, "high-utilization")) {
    const detail = state.issueDetails["high-utilization"];
    const high = detail?.utilizationLevel === "75+" || detail?.utilizationLevel === "50-75";
    if (high) {
      items.push({
        label: "Review credit card balances relative to limits",
        reason: "Reducing utilization may be one of the more impactful and relatively quick areas to address, if feasible.",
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
      if (issueType === "not-mine") {
        items.push({
          label: "Review accounts you don't recognize for potential follow-up",
          reason: "Items that may contain inaccuracies may be appropriate to document and follow up on after a closer review of the details.",
        });
      } else {
        items.push({
          label: `Review ${getIssueLabel(issueType).toLowerCase()} for potential follow-up`,
          reason: "Items that may contain inaccuracies may be appropriate to document and follow up on after a closer review of the details.",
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
  };
}

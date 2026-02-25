import {
  type TriageState,
  type IssueDetail,
  ISSUE_WEIGHTS,
  AMOUNT_WEIGHTS,
  AGE_WEIGHTS,
  ISSUE_TYPES,
  ISSUES_WITH_AMOUNTS,
} from "./triage-config";

export interface TriageScores {
  urgencyScore: number;
  complexityScore: number;
  quickWinScore: number;
  professionalReviewFitScore: number;
  bucket: string;
  bucketLabel: string;
}

export interface TriagePriority {
  issueType: string;
  label: string;
  score: number;
  reasoning: string;
  category: "priority" | "quick-win" | "longer-term";
}

export interface TriageResult {
  scores: TriageScores;
  priorities: TriagePriority[];
  quickWins: TriagePriority[];
  longerTerm: TriagePriority[];
  recommendedApproach: string;
  approachExplanation: string;
  topPriorityExplanation: string;
  quickWinExplanation: string;
  longerTermExplanation: string;
}

function getIssueLabel(value: string): string {
  return ISSUE_TYPES.find((i) => i.value === value)?.label ?? value;
}

function computeTimelineMultiplier(timeline: string): number {
  switch (timeline) {
    case "asap": return 1.5;
    case "3-6mo": return 1.2;
    case "6-12mo": return 1.0;
    case "exploring": return 0.7;
    default: return 1.0;
  }
}

function computeErrorConfidenceBoost(confidence: string): number {
  switch (confidence) {
    case "very-likely": return 20;
    case "maybe": return 10;
    case "not-sure": return 5;
    case "mostly-accurate": return 0;
    default: return 0;
  }
}

function computeGoalComplexity(goal: string): number {
  switch (goal) {
    case "mortgage": return 15;
    case "auto": return 10;
    case "rent": return 8;
    case "credit-card": return 6;
    case "general": return 4;
    default: return 5;
  }
}

function scoreIssue(detail: IssueDetail): number {
  let score = ISSUE_WEIGHTS[detail.issueType] ?? 10;
  score += AGE_WEIGHTS[detail.age] ?? 5;

  if (detail.amount && ISSUES_WITH_AMOUNTS.includes(detail.issueType)) {
    score += AMOUNT_WEIGHTS[detail.amount] ?? 0;
  }

  if (detail.accuracy === "inaccurate") {
    score += 15;
  } else if (detail.accuracy === "not-sure") {
    score += 8;
  }

  if (detail.status === "unpaid") {
    score += 10;
  } else if (detail.status === "open") {
    score += 8;
  }

  return score;
}

function isQuickWin(detail: IssueDetail): boolean {
  if (detail.accuracy === "inaccurate") return true;
  if (detail.issueType === "duplicates") return true;
  if (detail.issueType === "not-mine") return true;
  if (detail.issueType === "hard-inquiries" && (detail.age === "1-2yr" || detail.age === "2-4yr" || detail.age === "4+yr")) return true;
  if (detail.issueType === "aging-negatives" && (detail.age === "4+yr")) return true;
  if (detail.issueType === "incorrect-info") return true;
  return false;
}

function isLongerTerm(detail: IssueDetail): boolean {
  if (detail.issueType === "bankruptcy") return true;
  if (detail.issueType === "repossession" && detail.age === "0-6mo") return true;
  if (detail.accuracy === "accurate" && (detail.issueType === "late-payments" || detail.issueType === "collections" || detail.issueType === "charge-offs")) return true;
  return false;
}

function getIssueReasoning(detail: IssueDetail): string {
  const label = getIssueLabel(detail.issueType);

  if (detail.accuracy === "inaccurate") {
    return `${label} that may contain inaccuracies could potentially be addressed through the dispute process.`;
  }

  if (detail.issueType === "not-mine") {
    return `Accounts that don't belong to you may be disputable and could be a priority to address.`;
  }

  if (detail.issueType === "duplicates") {
    return `Duplicate accounts may be reportable errors that could potentially be corrected.`;
  }

  if (detail.issueType === "high-utilization") {
    return `High credit utilization is one of the most impactful factors and may be addressable relatively quickly.`;
  }

  if (detail.issueType === "hard-inquiries") {
    return `Hard inquiries typically have a diminishing impact over time and may fall off after two years.`;
  }

  if (detail.issueType === "aging-negatives") {
    return `Older negative items may be approaching the point where they age off your report naturally.`;
  }

  if (detail.issueType === "bankruptcy") {
    return `Bankruptcy has a significant long-term impact but its effect typically diminishes over time.`;
  }

  if (detail.age === "0-6mo" || detail.age === "6-12mo") {
    return `Recent ${label.toLowerCase()} may have a more significant current impact on your credit profile.`;
  }

  return `${label} may be worth reviewing for accuracy and exploring available options.`;
}

export function computeTriageResults(state: TriageState): TriageResult {
  const timelineMult = computeTimelineMultiplier(state.timeline);
  const errorBoost = computeErrorConfidenceBoost(state.errorConfidence);
  const goalComplexity = computeGoalComplexity(state.goal);

  const issueScores: { issue: IssueDetail; score: number }[] = [];
  let totalIssueScore = 0;
  let inaccuracyCount = 0;
  let quickWinCount = 0;
  let severeCount = 0;

  for (const issueType of state.selectedIssues) {
    const detail = state.issueDetails[issueType];
    if (!detail) continue;

    const score = scoreIssue(detail);
    issueScores.push({ issue: detail, score });
    totalIssueScore += score;

    if (detail.accuracy === "inaccurate" || detail.accuracy === "not-sure") {
      inaccuracyCount++;
    }
    if (isQuickWin(detail)) quickWinCount++;
    if (["bankruptcy", "repossession", "charge-offs"].includes(detail.issueType)) {
      severeCount++;
    }
  }

  issueScores.sort((a, b) => b.score - a.score);

  const issueCount = state.selectedIssues.length;
  const urgencyScore = Math.min(100, Math.round(
    (totalIssueScore / Math.max(issueCount, 1)) * timelineMult * 0.8 + goalComplexity
  ));

  const complexityScore = Math.min(100, Math.round(
    issueCount * 8 + severeCount * 15 + goalComplexity + (totalIssueScore * 0.3)
  ));

  const quickWinScore = Math.min(100, Math.round(
    (quickWinCount / Math.max(issueCount, 1)) * 60 + errorBoost + inaccuracyCount * 10
  ));

  const professionalReviewFitScore = Math.min(100, Math.round(
    complexityScore * 0.5 + (issueCount > 3 ? 20 : 0) + (severeCount > 0 ? 15 : 0) +
    (state.errorConfidence === "very-likely" ? 10 : 0) + goalComplexity * 0.5
  ));

  let bucket: string;
  let bucketLabel: string;
  if (urgencyScore >= 60 && complexityScore >= 60) {
    bucket = "highUrgencyHighComplexity";
    bucketLabel = "High Priority — Complex Situation";
  } else if (urgencyScore >= 60 && complexityScore < 60) {
    bucket = "highUrgencyLowerComplexity";
    bucketLabel = "High Priority — More Straightforward";
  } else if (urgencyScore < 60 && quickWinScore >= 50) {
    bucket = "lowerUrgencyHighQuickWin";
    bucketLabel = "Potential Quick Wins Available";
  } else {
    bucket = "exploratoryLowerComplexity";
    bucketLabel = "Exploratory — Lower Complexity";
  }

  const allPriorities: TriagePriority[] = issueScores.map(({ issue, score }) => ({
    issueType: issue.issueType,
    label: getIssueLabel(issue.issueType),
    score,
    reasoning: getIssueReasoning(issue),
    category: isQuickWin(issue) ? "quick-win" as const : isLongerTerm(issue) ? "longer-term" as const : "priority" as const,
  }));

  const priorities = allPriorities.filter((p) => p.category === "priority").slice(0, 3);
  const quickWins = allPriorities.filter((p) => p.category === "quick-win");
  const longerTerm = allPriorities.filter((p) => p.category === "longer-term");

  if (priorities.length < 3) {
    const remaining = allPriorities.filter(
      (p) => !priorities.includes(p) && !quickWins.includes(p) && !longerTerm.includes(p)
    );
    priorities.push(...remaining.slice(0, 3 - priorities.length));
  }

  let recommendedApproach: string;
  let approachExplanation: string;

  if (professionalReviewFitScore >= 65) {
    recommendedApproach = "Professional Review Recommended";
    approachExplanation =
      "Based on the complexity of your situation, you may benefit from a professional credit review. A specialist can help navigate multiple issues and develop a comprehensive strategy.";
  } else if (professionalReviewFitScore >= 40) {
    recommendedApproach = "Mixed Approach — DIY + Professional Guidance";
    approachExplanation =
      "Your situation may benefit from a combination of self-directed steps and professional guidance. Some items may be suitable for DIY dispute while others could benefit from expert review.";
  } else {
    recommendedApproach = "DIY May Be a Good Starting Point";
    approachExplanation =
      "Based on what you've shared, you may be able to start addressing some items on your own. Consider professional help if you encounter challenges or want expert guidance.";
  }

  const topPriorityExplanation = priorities.length > 0
    ? `Your top priority area appears to be ${priorities[0].label.toLowerCase()}. This was identified based on its potential impact, recency, and the details you provided.`
    : "Review your credit report for any items that may need attention.";

  const quickWinExplanation = quickWins.length > 0
    ? `You may have ${quickWins.length} potential quick win${quickWins.length > 1 ? "s" : ""} — items that could potentially be addressed more quickly through the dispute process or natural aging.`
    : "Based on your inputs, there don't appear to be obvious quick-win opportunities, but a detailed review may reveal additional options.";

  const longerTermExplanation = longerTerm.length > 0
    ? `${longerTerm.length} item${longerTerm.length > 1 ? "s" : ""} may require a longer-term strategy. These items typically take more time to address but their impact diminishes over time.`
    : "No items were flagged as particularly long-term based on what you shared.";

  return {
    scores: { urgencyScore, complexityScore, quickWinScore, professionalReviewFitScore, bucket, bucketLabel },
    priorities,
    quickWins,
    longerTerm,
    recommendedApproach,
    approachExplanation,
    topPriorityExplanation,
    quickWinExplanation,
    longerTermExplanation,
  };
}

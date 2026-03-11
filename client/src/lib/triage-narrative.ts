import {
  type TriageState,
  GOALS,
  TIMELINES,
  ISSUE_TYPES,
  DISCREPANCY_ISSUE_TYPES,
  DEROGATORY_ISSUE_TYPES,
  CTA_CONFIG,
  isPossiblyIncorrect,
  isConfidenceStrong,
} from "./triage-config";
import type { TriageResult } from "./triage-scoring";

export interface NarrativeOutput {
  summaryParagraph: string;
  nextStepParagraph: string;
  cautionNote: string | null;
  dynamicCTA: {
    primaryText: string;
    secondaryText: string;
    helperText: string;
  };
}

function goalLabel(goal: string): string {
  return GOALS.find((g) => g.value === goal)?.label ?? goal;
}

function timelineLabel(tl: string): string {
  return TIMELINES.find((t) => t.value === tl)?.label ?? tl;
}

function issueLabel(val: string): string {
  return ISSUE_TYPES.find((i) => i.value === val)?.label ?? val;
}

function hasIssue(selected: string[], type: string): boolean {
  return selected.includes(type);
}

function countInSet(selected: string[], types: string[]): number {
  return selected.filter((s) => types.includes(s)).length;
}

function buildSummaryParagraph(state: TriageState, result: TriageResult): string {
  const parts: string[] = [];
  const gLabel = goalLabel(state.goal);
  const tLabel = timelineLabel(state.timeline);
  const issueCount = state.selectedIssues.length;

  if (state.goal === "mortgage" && state.timeline === "asap") {
    parts.push(
      `You indicated a time-sensitive mortgage goal (${tLabel}) with ${issueCount} issue${issueCount !== 1 ? "s" : ""} flagged on your report.`
    );
  } else if (state.goal === "mortgage") {
    parts.push(
      `You're working toward a mortgage goal with a ${tLabel.toLowerCase()} timeline and ${issueCount} issue${issueCount !== 1 ? "s" : ""} to consider.`
    );
  } else if (state.timeline === "asap") {
    parts.push(
      `You have a time-sensitive goal — ${gLabel.toLowerCase()} — with ${issueCount} issue${issueCount !== 1 ? "s" : ""} that may need attention soon.`
    );
  } else if (state.timeline === "exploring") {
    parts.push(
      `You're exploring general credit improvement options and have identified ${issueCount} area${issueCount !== 1 ? "s" : ""} to review.`
    );
  } else {
    parts.push(
      `Based on your goal of ${gLabel.toLowerCase()} within a ${tLabel.toLowerCase()} timeframe, we've organized ${issueCount} flagged issue${issueCount !== 1 ? "s" : ""} for you.`
    );
  }

  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);
  const derogatoryCount = countInSet(state.selectedIssues, DEROGATORY_ISSUE_TYPES);
  const hasUtil = hasIssue(state.selectedIssues, "high-utilization");

  if (discrepancyCount > 0 && derogatoryCount > 0) {
    parts.push(
      "Your report includes both potential reporting discrepancies and derogatory items, which may benefit from a structured review approach."
    );
  } else if (discrepancyCount > 0) {
    parts.push(
      "You flagged potential reporting issues that may be worth reviewing for accuracy."
    );
  } else if (derogatoryCount > 0 && hasUtil) {
    parts.push(
      "Your situation combines derogatory accounts with high utilization, which may benefit from a prioritized approach."
    );
  } else if (derogatoryCount > 0) {
    parts.push(
      "You have derogatory items that may require careful review and staged planning."
    );
  } else if (hasUtil) {
    parts.push(
      "Utilization management may be a practical area to focus on given your inputs."
    );
  }

  return parts.join(" ");
}

function buildNextStepParagraph(state: TriageState, result: TriageResult): string {
  if (result.recommendationType === "Professional Review") {
    if (state.goal === "mortgage" && state.timeline === "asap") {
      return "Given your time-sensitive mortgage goal, a professional review may help you prioritize the most impactful steps and develop a targeted strategy.";
    }
    return "Based on the complexity of your situation, a professional review may help you develop a comprehensive and prioritized approach.";
  }

  if (result.recommendationType === "Mixed") {
    return "Consider starting with the quick wins identified above while exploring whether professional guidance could strengthen your overall plan.";
  }

  if (state.timeline === "exploring") {
    return "When you're ready to take action, the priorities above can serve as a starting point for your credit improvement journey.";
  }

  return "The quick wins and priorities above may be a good starting point for self-directed action, with professional support available if needed.";
}

function buildCautionNote(state: TriageState, result: TriageResult): string | null {
  if (state.goal === "mortgage" && state.timeline === "asap" && result.scores.complexityScore >= 50) {
    return "Time-sensitive mortgage goals with complex credit situations may benefit from professional guidance to avoid potential delays.";
  }

  const hasBankruptcy = hasIssue(state.selectedIssues, "bankruptcy");
  const hasRepo = hasIssue(state.selectedIssues, "repossession");
  if (hasBankruptcy || hasRepo) {
    return "Bankruptcy and repossession have extended reporting windows. Progress is possible, but outcomes depend on individual circumstances and cannot be guaranteed.";
  }

  return null;
}

function buildDynamicCTA(state: TriageState, result: TriageResult): NarrativeOutput["dynamicCTA"] {
  if (state.goal === "mortgage" && state.timeline === "asap") {
    return { ...CTA_CONFIG.mortgageAsap };
  }

  const discrepancyCount = countInSet(state.selectedIssues, DISCREPANCY_ISSUE_TYPES);
  const hasStrongDiscrepancyFlags = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine") return isConfidenceStrong(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceStrong(d.reportingIncorrectConfidence);
    if (DISCREPANCY_ISSUE_TYPES.includes(issueType)) return isPossiblyIncorrect(d.reportAccuracy);
    return false;
  });

  if (discrepancyCount >= 2 || (discrepancyCount > 0 && hasStrongDiscrepancyFlags)) {
    return { ...CTA_CONFIG.discrepancyFocused };
  }

  if (state.timeline === "exploring") {
    return { ...CTA_CONFIG.exploring };
  }

  if (result.recommendationType === "Professional Review") {
    return { ...CTA_CONFIG.professionalReview };
  }

  if (result.recommendationType === "Mixed") {
    return { ...CTA_CONFIG.mixed };
  }

  return { ...CTA_CONFIG.diy };
}

export function buildNarrativeAndPlan(state: TriageState, result: TriageResult): NarrativeOutput {
  return {
    summaryParagraph: buildSummaryParagraph(state, result),
    nextStepParagraph: buildNextStepParagraph(state, result),
    cautionNote: buildCautionNote(state, result),
    dynamicCTA: buildDynamicCTA(state, result),
  };
}

export function buildInputsRecap(state: TriageState): { label: string; value: string }[] {
  const items: { label: string; value: string }[] = [];

  items.push({ label: "Goal", value: goalLabel(state.goal) });
  items.push({ label: "Timeline", value: timelineLabel(state.timeline) });
  items.push({ label: "Issues flagged", value: String(state.selectedIssues.length) });

  const topFlags: string[] = [];

  const utilDetail = state.issueDetails["high-utilization"];
  if (utilDetail?.utilizationLevel) {
    const utilMap: Record<string, string> = {
      "under-30": "Under 30%",
      "30-50": "30–50%",
      "50-75": "50–75%",
      "75+": "75%+",
      "not-sure": "Not sure",
    };
    topFlags.push(`Utilization: ${utilMap[utilDetail.utilizationLevel] ?? utilDetail.utilizationLevel}`);
  }

  const notMineDetail = state.issueDetails["not-mine"];
  if (notMineDetail?.notMineSubtype) {
    const subtypeMap: Record<string, string> = {
      "unrecognized-account": "Unrecognized account",
      "incorrect-personal-info": "Incorrect personal info",
      "unrecognized-inquiry": "Unrecognized inquiry",
      "not-sure": "Not sure",
    };
    topFlags.push(`Not-mine type: ${subtypeMap[notMineDetail.notMineSubtype] ?? notMineDetail.notMineSubtype}`);
  }

  const otherDetail = state.issueDetails["other-issue"];
  if (otherDetail?.reportingIssueType) {
    topFlags.push(`Reporting issue flagged`);
  }

  const derogatorySelected = state.selectedIssues.filter((i) => DEROGATORY_ISSUE_TYPES.includes(i));
  if (derogatorySelected.length > 0) {
    topFlags.push(`Derogatory: ${derogatorySelected.map((i) => issueLabel(i).toLowerCase()).join(", ")}`);
  }

  if (topFlags.length > 0) {
    items.push({ label: "Key flags", value: topFlags.join(" | ") });
  }

  return items;
}

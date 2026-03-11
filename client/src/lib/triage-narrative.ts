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
  next15Minutes: string[];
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

function formatIssueList(selectedIssues: string[]): string {
  const labels = selectedIssues.map((v) => issueLabel(v).toLowerCase());
  if (labels.length <= 3) {
    if (labels.length === 1) return labels[0];
    if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
    return `${labels[0]}, ${labels[1]}, and ${labels[2]}`;
  }
  return `${labels[0]}, ${labels[1]}, ${labels[2]}, and ${labels.length - 3} more`;
}

function buildSummaryParagraph(state: TriageState, result: TriageResult): string {
  const parts: string[] = [];
  const gLabel = goalLabel(state.goal);
  const tLabel = timelineLabel(state.timeline);
  const issueList = formatIssueList(state.selectedIssues);

  if (state.goal === "mortgage" && state.timeline === "asap") {
    parts.push(
      `You indicated a time-sensitive mortgage goal (${tLabel}). You flagged: ${issueList}. Below is a prioritized plan based on your inputs.`
    );
  } else if (state.goal === "mortgage") {
    parts.push(
      `You're working toward a mortgage goal with a ${tLabel.toLowerCase()} timeline. You flagged: ${issueList}. Below is a plan for what to review first.`
    );
  } else if (state.timeline === "asap") {
    parts.push(
      `You have a time-sensitive goal, ${gLabel.toLowerCase()}, and flagged: ${issueList}. Below is a prioritized plan focused on near-term steps.`
    );
  } else if (state.timeline === "exploring") {
    parts.push(
      `You're exploring credit improvement options. You flagged: ${issueList}. Below is a plan to help you decide what to review first.`
    );
  } else {
    parts.push(
      `You're working toward ${gLabel.toLowerCase()} within a ${tLabel.toLowerCase()} timeframe. You flagged: ${issueList}. Below is a prioritized plan based on your goal and timeline.`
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
  const hasQuickWins = result.quickWins.length > 0;
  const qwScore = result.scores.quickWinScore;

  if (result.recommendationType === "Professional Review") {
    if (state.goal === "mortgage" && state.timeline === "asap") {
      return "Given your time-sensitive mortgage goal, a professional review may help you prioritize the most impactful steps and develop a targeted strategy.";
    }
    return "Based on the complexity of your situation, a professional review may help you develop a comprehensive and prioritized approach.";
  }

  if (hasQuickWins) {
    const suffix = result.recommendationType === "Mixed"
      ? " Professional guidance may strengthen your overall plan."
      : "";
    return `Start with the quick wins identified below, then move to the priorities that follow.${suffix}`;
  }

  const noQwLine = qwScore > 0
    ? "No specific quick wins were identified from the inputs provided. Your quick win potential is low, so the plan focuses on the priorities below."
    : "No specific quick wins were identified from the inputs provided. The plan focuses on the priorities below.";

  if (result.recommendationType === "Mixed") {
    return `${noQwLine} Consider whether professional guidance could help.`;
  }

  if (state.timeline === "exploring") {
    return "When you're ready to take action, the priorities below can serve as a starting point for your credit improvement journey.";
  }

  return noQwLine;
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

function buildNext15Minutes(state: TriageState, _result: TriageResult): string[] {
  const isExploring = state.timeline === "exploring";

  const bullet1 = isExploring
    ? "If you want a deeper review, The Credit Pros can review your credit report with you and walk through the items you selected."
    : "Schedule a review with The Credit Pros so we can review your credit report with you and walk through the items you selected here.";

  const bullet2 = "Before the review, write down the goal and timeline you chose so the plan stays focused on what matters most.";

  const bullet3 = "If you remember any specifics (creditor name, approximate amount, or when you first noticed it), note them. It helps the review move faster.";

  return [bullet1, bullet2, bullet3];
}

function runNarrativeGuardrails(output: NarrativeOutput, result: TriageResult): void {
  if (import.meta.env.DEV) {
    const allText = [output.summaryParagraph, output.nextStepParagraph, ...output.next15Minutes].join(" ");
    if (result.quickWins.length === 0 && /quick wins/i.test(allText) && !/no specific quick wins/i.test(allText)) {
      console.warn("[Narrative Guardrail] Summary references 'quick wins' but quickWins.length === 0");
    }
    if (/no.*quick wins/i.test(allText) && result.scores.quickWinScore > 0 && result.quickWins.length > 0) {
      console.warn("[Narrative Guardrail] Summary says 'no quick wins' but quickWinScore > 0 and quickWins exist");
    }
    if (/annualcreditreport|credit\s*karma|bureaus?\b/i.test(allText)) {
      console.warn("[Narrative Guardrail] Narrative contains banned term (third-party site or 'bureau')");
    }
  }
}

export function buildNarrativeAndPlan(state: TriageState, result: TriageResult): NarrativeOutput {
  const output: NarrativeOutput = {
    summaryParagraph: buildSummaryParagraph(state, result),
    nextStepParagraph: buildNextStepParagraph(state, result),
    cautionNote: buildCautionNote(state, result),
    dynamicCTA: buildDynamicCTA(state, result),
    next15Minutes: buildNext15Minutes(state, result),
  };
  runNarrativeGuardrails(output, result);
  return output;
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

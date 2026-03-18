import {
  type TriageState,
  GOALS,
  TIMELINES,
  ISSUE_TYPES,
  DISCREPANCY_ISSUE_TYPES,
  DEROGATORY_ISSUE_TYPES,
  CTA_CONFIG,
  COPY,
  isPossiblyIncorrect,
  isConfidenceStrong,
  isConfidenceMeaningful,
} from "./triage-config";
import type { TriageResult } from "./triage-scoring";

export interface ScoreExplanation {
  urgencyTitle: string;
  urgencyBullets: string[];
  quickWinTitle: string;
  quickWinBullets: string[];
}

export interface NarrativeOutput {
  scoreExplanation: ScoreExplanation;
  nextStepParagraph: string;
  cautionNote: string | null;
  dynamicCTA: {
    primaryText: string;
    secondaryText: string;
    helperText: string;
  };
  nextStepsTitle: string;
  nextStepsBullets: string[];
  optionalHelpLine: string;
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

function formatListWithAnd(items: string[]): string {
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function replaceTokens(template: string, tokens: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(tokens)) {
    result = result.replace(`{${key}}`, value);
  }
  return result;
}

const SEVERE_ISSUE_TYPES = ["collections", "charge-offs", "repossession", "bankruptcy"];

function quickWinLevel(result: TriageResult): "high" | "medium" | "low" {
  if (result.quickWins.length > 0) return "high";
  if (result.scores.quickWinScore >= 20) return "medium";
  return "low";
}

function buildScoreExplanation(state: TriageState, result: TriageResult): ScoreExplanation {
  const r = COPY.results;

  const urgencyTitle = result.scores.urgencyScore >= 50 ? r.urgencyWhyTitleHigh : r.urgencyWhyTitleLow;
  const qwLevel = quickWinLevel(result);
  const quickWinTitle = qwLevel === "high" ? r.quickWinWhyTitleHigh
    : qwLevel === "medium" ? r.quickWinWhyTitleMedium
    : r.quickWinWhyTitleLow;

  const urgencyBullets: string[] = [];

  urgencyBullets.push(replaceTokens(r.urgencyBullets.goalTimeline, {
    GOAL: goalLabel(state.goal).toLowerCase(),
    TIMELINE: timelineLabel(state.timeline).toLowerCase(),
  }));

  if (state.selectedIssues.length === 1) {
    urgencyBullets.push(r.urgencyBullets.issueCountOne);
  } else {
    urgencyBullets.push(replaceTokens(r.urgencyBullets.issueCountMany, {
      ISSUE_COUNT: String(state.selectedIssues.length),
    }));
  }

  const severeItems = state.selectedIssues.filter((i) => SEVERE_ISSUE_TYPES.includes(i));
  if (severeItems.length > 0) {
    const severeList = formatListWithAnd(severeItems.map((i) => issueLabel(i).toLowerCase()));
    const template = severeItems.length === 1 ? r.urgencyBullets.severeItemsOne : r.urgencyBullets.severeItemsMany;
    urgencyBullets.push(replaceTokens(template, { SEVERE_LIST: severeList }));
  }

  const quickWinBullets: string[] = [];

  const utilDetail = state.issueDetails["high-utilization"];
  const utilizationHigh = hasIssue(state.selectedIssues, "high-utilization") &&
    (utilDetail?.utilizationLevel === "50-75" || utilDetail?.utilizationLevel === "75+");

  if (utilizationHigh) {
    const utilLevelMap: Record<string, string> = { "50-75": "50-75%", "75+": "75%+" };
    const utilLevel = utilLevelMap[utilDetail?.utilizationLevel ?? ""] ?? utilDetail?.utilizationLevel ?? "";
    quickWinBullets.push(replaceTokens(r.quickWinBullets.utilHigh, { UTIL_LEVEL: utilLevel }));
  } else {
    quickWinBullets.push(r.quickWinBullets.utilNotHigh);
  }

  const meaningfulDiscrepancy = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine") return isConfidenceMeaningful(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceMeaningful(d.reportingIncorrectConfidence);
    return false;
  });

  if (meaningfulDiscrepancy) {
    quickWinBullets.push(r.quickWinBullets.discrepancyStrong);
  } else {
    quickWinBullets.push(r.quickWinBullets.discrepancyWeak);
  }

  const possibleIncorrectData = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    return isPossiblyIncorrect(d.reportAccuracy) || isPossiblyIncorrect(d.balanceReportingAccuracy);
  });

  if (possibleIncorrectData) {
    quickWinBullets.push(r.quickWinBullets.possibleIncorrect);
  } else {
    quickWinBullets.push(r.quickWinBullets.noPossibleIncorrect);
  }

  return { urgencyTitle, urgencyBullets, quickWinTitle, quickWinBullets };
}

function buildNextStepParagraph(_state: TriageState, result: TriageResult): string {
  const level = quickWinLevel(result);

  if (level === "high") {
    return "Start with the quick wins identified below, then move to the priorities that follow.";
  }

  if (level === "medium") {
    return "Your quick win potential is moderate, but no clear near-term quick wins were surfaced from the inputs provided. The plan focuses on the priorities below.";
  }

  return "Your quick win potential appears low, so the plan focuses on the priorities below.";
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

function runNarrativeGuardrails(output: NarrativeOutput, result: TriageResult): void {
  if (import.meta.env.DEV) {
    if (result.quickWins.length === 0 && /quick wins identified below/i.test(output.nextStepParagraph)) {
      console.warn("[Narrative Guardrail] nextStepParagraph says 'quick wins identified below' but quickWins.length === 0");
    }
    if (result.scores.quickWinScore >= 20 && result.quickWins.length === 0) {
      console.warn("[Narrative Guardrail] quickWinScore >= 20 but quickWins.length === 0. Title will show 'moderate'.");
    }
    const allText = [output.nextStepParagraph, ...output.nextStepsBullets, output.optionalHelpLine].join(" ");
    if (/annualcreditreport|credit\s*karma|bureaus?\b/i.test(allText)) {
      console.warn("[Narrative Guardrail] Narrative contains banned term (third-party site or 'bureau')");
    }
  }
}

export function buildNarrativeAndPlan(state: TriageState, result: TriageResult): NarrativeOutput {
  const r = COPY.results;
  const output: NarrativeOutput = {
    scoreExplanation: buildScoreExplanation(state, result),
    nextStepParagraph: buildNextStepParagraph(state, result),
    cautionNote: buildCautionNote(state, result),
    dynamicCTA: buildDynamicCTA(state, result),
    nextStepsTitle: r.nextStepsTitle,
    nextStepsBullets: [r.nextStepsBullets.b1, r.nextStepsBullets.b2, r.nextStepsBullets.b3],
    optionalHelpLine: r.optionalHelpLine,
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
      "30-50": "30-50%",
      "50-75": "50-75%",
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

export interface PreviewFirstStep {
  title: string;
  reason: string;
}

export function computePreviewFirstSteps(state: TriageState): PreviewFirstStep[] {
  const steps: PreviewFirstStep[] = [];
  const selected = state.selectedIssues;
  const details = state.issueDetails as Record<string, any>;

  // 1. UTILIZATION ACTION
  if (selected.includes("high-utilization") && steps.length < 2) {
    const level: string | undefined = details["high-utilization"]?.utilizationLevel;
    const reason =
      level === "50-75" || level === "75+"
        ? "Your reported utilization is elevated, so lowering the highest-balance card may be the clearest first move."
        : "High utilization appears to be one of the most actionable areas to address based on what you shared.";
    steps.push({ title: "Reduce your highest credit card balance first", reason });
  }

  // 2. DISCREPANCY ACTION
  if (steps.length < 2) {
    let meaningfulFlag = false;
    let hasNotMine = false;
    for (const issueType of selected) {
      if (!DISCREPANCY_ISSUE_TYPES.includes(issueType)) continue;
      const d = details[issueType];
      if (!d) continue;
      if (issueType === "not-mine") {
        if (isConfidenceMeaningful(d.belongsToMeConfidence)) {
          meaningfulFlag = true;
          hasNotMine = true;
        }
      } else if (issueType === "other-issue") {
        if (isConfidenceMeaningful(d.belongsToMeConfidence ?? d.confidence)) {
          meaningfulFlag = true;
        }
      } else if (issueType === "incorrect-info" || issueType === "duplicates") {
        if (isPossiblyIncorrect(d.reportAccuracy)) {
          meaningfulFlag = true;
        }
      }
    }
    if (meaningfulFlag) {
      steps.push(
        hasNotMine
          ? {
              title: "Document the account or item you do not recognize",
              reason:
                "Write down the reporting source, account name, and what looks unfamiliar so you can verify the details clearly.",
            }
          : {
              title: "Document the item that looks most inconsistent",
              reason:
                "Start with the item you feel least confident about and note exactly what looks wrong before deciding next steps.",
            }
      );
    }
  }

  // 3. DEROGATORY ACTION
  if (steps.length < 2) {
    const hasStrongDerog = selected.some((s) => DEROGATORY_ISSUE_TYPES.includes(s));
    const hasLatePayments = selected.includes("late-payments");
    if (hasStrongDerog) {
      steps.push({
        title: "List your highest-priority negative items by age and status",
        reason:
          "Knowing which items are recent, unresolved, or possibly inaccurate helps you decide what to review first.",
      });
    } else if (hasLatePayments) {
      steps.push({
        title: "Review any recent late payment entries first",
        reason:
          "Recent late-payment reporting can have outsized impact, so start by confirming the details are accurate.",
      });
    }
  }

  // 4. FALLBACK — fill to at least 1 item, max 2
  if (steps.length < 2) {
    steps.push({
      title: "Start with the item most tied to your goal",
      reason:
        "Focus first on the account or issue most likely to affect your stated timeline and application goal.",
    });
  }

  return steps.slice(0, 2);
}

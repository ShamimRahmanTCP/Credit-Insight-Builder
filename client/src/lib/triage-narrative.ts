import {
  type TriageState,
  GOALS,
  TIMELINES,
  ISSUE_TYPES,
  DISCREPANCY_ISSUE_TYPES,
  DEROGATORY_ISSUE_TYPES,
  CTA_CONFIG,
  COPY,
  FIRST_STEP_COPY,
  isPossiblyIncorrect,
  isConfidenceStrong,
  isConfidenceMeaningful,
} from "./triage-config";
import type { TriageResult, ScoreContribution } from "./triage-scoring";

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

function quickWinLevel(result: TriageResult): "high" | "medium" | "low" {
  if (result.quickWins.length > 0) return "high";
  if (result.scores.quickWinScore >= 20) return "medium";
  return "low";
}

function getUrgencyBand(score: number): "high" | "moderate" | "low" {
  if (score >= 65) return "high";
  if (score >= 40) return "moderate";
  return "low";
}

function getQuickWinBand(score: number): "high" | "moderate" | "low" {
  if (score >= 45) return "high";
  if (score >= 25) return "moderate";
  return "low";
}

const SAFE_GOAL_LABELS: Record<string, string> = {
  mortgage: "buy a home",
  auto: "buy a car",
  rent: "rent an apartment",
  "credit-card": "get approved for a credit card",
  general: "improve your credit",
};

function getSafeGoalLabel(goal: string): string | null {
  return SAFE_GOAL_LABELS[goal] ?? null;
}

function urgencyPhrase(key: string, label: string, rank: number, band: "high" | "moderate" | "low", goal?: string): string {
  const isGoal = key === "goal";
  const isTimeline = key === "timeline";
  const isIssueCount = key === "issueCount";
  const isBaseline = key === "base";

  const timelineName = isTimeline ? label.replace(/ timeline$/i, "").toLowerCase() : "";

  if (isBaseline) {
    return "Some level of urgency exists when reviewing credit, but your situation appears more manageable overall.";
  }

  if (isGoal) {
    const safeLabel = goal ? getSafeGoalLabel(goal) : null;
    const goalPhrase = safeLabel
      ? `Your goal to ${safeLabel} allows for a more flexible timeline.`
      : "Your goal allows for a more flexible timeline.";
    if (band === "high") {
      return safeLabel
        ? `Your goal to ${safeLabel} makes addressing credit issues a higher priority.`
        : "Your goal makes addressing credit issues a higher priority.";
    }
    if (band === "moderate") {
      return safeLabel
        ? `Your goal to ${safeLabel} means progress on credit issues is worth keeping in mind.`
        : "Your goal means progress on credit issues is worth keeping in mind.";
    }
    return goalPhrase;
  }

  if (isTimeline) {
    if (band === "high") return `A ${timelineName} timeline is a key reason this situation feels time-sensitive.`;
    if (band === "moderate") return `A ${timelineName} timeline means some time sensitivity may be worth keeping in mind.`;
    return `A ${timelineName} timeline suggests there is less immediate pressure to act.`;
  }

  if (isIssueCount) {
    if (band === "high") return `Multiple issue types were flagged, which tends to increase the complexity of a situation.`;
    if (band === "moderate") return `The number of issues flagged suggests some complexity worth keeping in mind.`;
    if (label.toLowerCase().includes("many")) {
      return `You flagged several issue types, though your overall timeline allows for a more measured approach.`;
    }
    return `You flagged a limited number of issues, which suggests a more contained situation.`;
  }

  if (rank === 1) {
    if (band === "high") return `${label} is a significant factor in this situation.`;
    if (band === "moderate") return `${label} may be worth prioritizing as part of your next steps.`;
    return `${label} deserves attention, even though your overall timeline is more flexible.`;
  }
  if (rank === 2) {
    if (band === "high") return `${label} also plays a meaningful role in this situation.`;
    if (band === "moderate") return `${label} is an additional item worth keeping on your radar.`;
    return `${label} is worth noting, though there is no immediate pressure to act.`;
  }
  if (band === "high") return `${label} is another factor worth keeping in mind.`;
  if (band === "moderate") return `${label} is a secondary consideration worth noting.`;
  return `${label} is present, though it does not create significant time pressure right now.`;
}

function quickWinPhrase(label: string, value: number, rank: number, band: "high" | "moderate" | "low"): string {
  if (value < 0) {
    if (band === "high") return `${label}, though the overall setup still supports near-term action.`;
    if (band === "moderate") return `${label}, which may reduce some near-term options.`;
    return `${label}, which is part of why immediate quick wins appear limited.`;
  }
  if (rank === 1) {
    if (band === "high") return `${label} is the most promising area for near-term action.`;
    if (band === "moderate") return `${label} may offer one of the clearest near-term actions.`;
    return `${label} is present, though the overall setup suggests near-term action may be limited.`;
  }
  if (rank === 2) {
    if (band === "high") return `${label} further supports the case for near-term action.`;
    if (band === "moderate") return `${label} may create an additional area to review.`;
    return `${label} is noted, though it may not open up significant near-term opportunities on its own.`;
  }
  if (band === "high") return `${label} also supports the overall near-term outlook.`;
  if (band === "moderate") return `${label} may offer a related area worth reviewing.`;
  return `${label} is present, but is not expected to change the near-term outlook significantly.`;
}

function buildUrgencyExplanation(result: TriageResult, goal: string): { title: string; bullets: string[] } {
  const band = getUrgencyBand(result.scores.urgencyScore);
  const TITLES: Record<typeof band, string> = {
    high: "Why urgency is high",
    moderate: "Why urgency is moderate",
    low: "Why urgency is lower right now",
  };
  const bullets = (result.urgencyContributors ?? []).map((c, i) => urgencyPhrase(c.key, c.label, i + 1, band, goal));
  return { title: TITLES[band], bullets };
}

function buildQuickWinExplanation(result: TriageResult): { title: string; bullets: string[] } {
  const band = getQuickWinBand(result.scores.quickWinScore);
  const TITLES: Record<typeof band, string> = {
    high: "Why quick win potential is strong",
    moderate: "Where near-term actions may exist",
    low: "Why near-term quick wins may be limited",
  };
  const bullets = (result.quickWinContributors ?? []).map((c, i) => quickWinPhrase(c.label, c.value, i + 1, band));
  return { title: TITLES[band], bullets };
}

function buildScoreExplanation(_state: TriageState, result: TriageResult): ScoreExplanation {
  const urgency = buildUrgencyExplanation(result, _state.goal);
  const quickWin = buildQuickWinExplanation(result);
  return {
    urgencyTitle: urgency.title,
    urgencyBullets: urgency.bullets,
    quickWinTitle: quickWin.title,
    quickWinBullets: quickWin.bullets,
  };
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

  // 1. DISCREPANCY ACTION (highest priority)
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
          ? FIRST_STEP_COPY.discrepancy.notMine
          : FIRST_STEP_COPY.discrepancy.generic
      );
    }
  }

  // 2. UTILIZATION ACTION
  if (selected.includes("high-utilization") && steps.length < 2) {
    const level: string | undefined = details["high-utilization"]?.utilizationLevel;
    const copy =
      level === "50-75" || level === "75+"
        ? FIRST_STEP_COPY.utilization.high
        : FIRST_STEP_COPY.utilization.default;
    steps.push(copy);
  }

  // 3. DEROGATORY ACTION
  if (steps.length < 2) {
    const hasDerogOrLate =
      selected.some((s) => DEROGATORY_ISSUE_TYPES.includes(s)) ||
      selected.includes("late-payments");
    if (hasDerogOrLate) {
      steps.push(FIRST_STEP_COPY.derogatory.default);
    }
  }

  // 4. FALLBACK — only if no strong actions exist
  if (steps.length === 0) {
    steps.push(FIRST_STEP_COPY.fallback.goal);
  }

  const result = steps.slice(0, 2);
  if (result.length === 1) {
    return [{ title: `Based on what you shared, ${result[0].title.charAt(0).toLowerCase()}${result[0].title.slice(1)}`, reason: result[0].reason }];
  }
  return result;
}

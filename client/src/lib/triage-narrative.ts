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

const CRITICAL_ISSUE_TYPES = ["collections", "charge-offs", "bankruptcy", "repossession"];

function buildUrgencyExplanation(state: TriageState, scores: { urgencyScore: number }): { title: string; bullets: string[] } {
  const band = getUrgencyBand(scores.urgencyScore);

  const TITLES: Record<typeof band, string> = {
    high: "Why urgency is high",
    moderate: "Why urgency is moderate",
    low: "Why urgency is lower right now",
  };

  const bullets: string[] = [];
  const gl = goalLabel(state.goal).toLowerCase();
  const tl = timelineLabel(state.timeline).toLowerCase();

  if (band === "high") {
    bullets.push(`Your goal is ${gl} with a ${tl} timeline, which increases urgency.`);
  } else if (band === "moderate") {
    bullets.push(`Your goal is ${gl} with a ${tl} timeline, which adds some urgency.`);
  } else {
    bullets.push(`Your goal is ${gl} with a ${tl} timeline, which reduces immediate urgency.`);
  }

  const count = state.selectedIssues.length;
  if (band === "high") {
    bullets.push(`You flagged ${count} issue type${count === 1 ? "" : "s"}. More issues can increase urgency.`);
  } else if (band === "moderate") {
    bullets.push(`You flagged ${count} issue type${count === 1 ? "" : "s"}, which adds some urgency.`);
  } else {
    if (count === 1) {
      bullets.push("You flagged 1 issue type, which suggests a more focused situation.");
    } else {
      bullets.push(`You flagged ${count} issue types, but the overall situation still appears less urgent right now.`);
    }
  }

  const criticalFound = state.selectedIssues.find((i) => CRITICAL_ISSUE_TYPES.includes(i));
  if (criticalFound) {
    const lbl = issueLabel(criticalFound).toLowerCase();
    if (band === "high") {
      bullets.push(`You flagged ${lbl}, which increases urgency and may require staged review.`);
    } else if (band === "moderate") {
      bullets.push(`You flagged ${lbl}, which adds to the importance of prioritizing the right next steps.`);
    } else {
      bullets.push(`You flagged ${lbl}, which still deserves attention even though the overall situation appears less urgent right now.`);
    }
  }

  return { title: TITLES[band], bullets };
}

function buildQuickWinExplanation(state: TriageState, result: TriageResult): { title: string; bullets: string[] } {
  const band = getQuickWinBand(result.scores.quickWinScore);

  const TITLES: Record<typeof band, string> = {
    high: "Why quick win potential is strong",
    moderate: "Where near-term actions may exist",
    low: "Why near-term quick wins may be limited",
  };

  const bullets: string[] = [];

  const utilDetail = state.issueDetails["high-utilization"];
  const utilizationSelected = hasIssue(state.selectedIssues, "high-utilization") &&
    (utilDetail?.utilizationLevel === "50-75" || utilDetail?.utilizationLevel === "75+");

  if (utilizationSelected) {
    const utilLevelMap: Record<string, string> = { "50-75": "50-75%", "75+": "75%+" };
    const utilLevel = utilLevelMap[utilDetail?.utilizationLevel ?? ""] ?? utilDetail?.utilizationLevel ?? "";
    if (band === "high") {
      bullets.push(`You flagged high utilization (${utilLevel}). That may be one of the clearest near-term actions.`);
    } else if (band === "moderate") {
      bullets.push(`You flagged high utilization (${utilLevel}). That may create an opportunity to take action.`);
    } else {
      bullets.push(`You flagged utilization (${utilLevel}), but the overall setup suggests fewer immediate quick wins.`);
    }
  }

  const strongDiscrepancy = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    if (issueType === "not-mine") return isConfidenceMeaningful(d.belongsToMeConfidence);
    if (issueType === "other-issue") return isConfidenceMeaningful(d.reportingIncorrectConfidence);
    return false;
  });

  if (strongDiscrepancy) {
    if (band === "high") {
      bullets.push("You flagged an unfamiliar or inconsistent item with meaningful confidence. That supports stronger quick win potential.");
    } else if (band === "moderate") {
      bullets.push("You flagged an unfamiliar or inconsistent item, which may offer a practical area to review.");
    } else {
      bullets.push("You flagged an unfamiliar or inconsistent item, but the overall situation still suggests limited near-term quick wins.");
    }
  } else {
    if (band === "moderate") {
      bullets.push("You did not identify strong reporting inconsistencies, which limits some near-term follow-up actions.");
    } else if (band === "low") {
      bullets.push("You did not identify strong reporting inconsistencies, which may limit near-term quick wins.");
    }
  }

  const possibleIncorrectData = state.selectedIssues.some((issueType) => {
    const d = state.issueDetails[issueType];
    if (!d) return false;
    return isPossiblyIncorrect(d.reportAccuracy) || isPossiblyIncorrect(d.balanceReportingAccuracy);
  });

  if (possibleIncorrectData) {
    if (band === "high") {
      bullets.push("You marked at least one item as possibly inaccurate or not sure. That may create a near-term follow-up opportunity.");
    } else if (band === "moderate") {
      bullets.push("You marked at least one item as possibly inaccurate or not sure, which may create an opportunity to review details.");
    } else {
      bullets.push("You marked at least one item as uncertain, but the overall situation still suggests fewer immediate quick wins.");
    }
  } else {
    if (band === "moderate") {
      bullets.push("You did not flag any items as possibly inaccurate, which limits certain near-term follow-up actions.");
    } else if (band === "low") {
      bullets.push("You did not flag any items as possibly inaccurate, which may reduce near-term quick wins.");
    }
  }

  return { title: TITLES[band], bullets };
}

function buildScoreExplanation(state: TriageState, result: TriageResult): ScoreExplanation {
  const urgency = buildUrgencyExplanation(state, result.scores);
  const quickWin = buildQuickWinExplanation(state, result);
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

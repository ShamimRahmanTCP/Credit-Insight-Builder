# The Credit Pros — Credit Report Triage & Recovery Planner

## Overview
Compliance-first, front-end-only interactive credit triage tool. Multi-step flow that collects user goals, credit issues, and generates a deterministic priority plan with compliance-safe copy. No AI, no backend data submission — purely client-side demo.

## Architecture
- **Frontend**: React + Vite + TypeScript with Tailwind CSS and shadcn/ui
- **Backend**: Express.js (serves frontend, has leads API but not used by triage tool)
- **Routing**: Wouter — single route (`/` → TriagePage)
- **State**: React useState (all triage state is client-side only)
- **Scoring**: Deterministic rules engine in `client/src/lib/triage-scoring.ts`
- **Narrative**: Deterministic narrative builder in `client/src/lib/triage-narrative.ts`

## Brand Colors (The Credit Pros)
- Primary (Orange): #FF902A → HSL 29 100% 58%
- Secondary/Navy: #0F314B → HSL 206 67% 18%
- Background: #FFFFFE
- Font: Poppins (Google Fonts), base size 17px
- Border Radius: 10px

## UX Design Principles
- **Sentence case everywhere** — No Title Case except proper nouns (The Credit Pros, FICO)
- **All text centralized** — Every visible string lives in COPY object in triage-config.ts
- **Line height** — Body/helper text 1.55, headings 1.3
- **Privacy warning** — Only shown near free-text inputs (other-issue description field), not near dropdown-only cards
- **Collapsible cards** — Step 3 issue cards collapsed by default (first auto-expanded), show completion summary when collapsed
- **Saved indicator** — Brief "Saved" text on field changes for reassurance
- **Step progress** — "Step X of 6" + "Estimated time: ~3 minutes" on steps 1–3
- **Skip gate** — Low urgency (DIY/Mixed) users can skip Step 5 with "Continue without saving" → results marked "Not saved"

## App Flow (7 screens)
1. **Landing** — Headline, trust bullets, Start CTA
2. **Step 1: Goal & timeline** — Goal, timeline, error confidence + microcopy
3. **Step 2: Issue identification** — Multi-select checklist of 12 issue types + guidance microcopy
4. **Step 3: Issue details** — Per-issue collapsible cards with issue-specific fields:
   - **High utilization**: duration, card scope, accuracy, utilization level, paying minimums
   - **Not-mine**: subtype (required), duration, still showing, confidence
   - **Other reporting issue**: issue type (required), optional description (160 chars) + privacy warning, duration, still showing, confidence
   - **Generic issues**: age, status, accuracy, optional amount, optional "multiple accounts" checkbox
5. **Step 4: Ungated preview** — Bucket label, scores, mapped top priority title + action line, quick win/longer-term categories, recommended approach, reasoning snippets. Gate microcopy + optional skip for low urgency
6. **Step 5: Gated info** — Name, email, phone, contact preferences, consent
7. **Step 6: Full results** — Personalized narrative summary, key observations, priorities, quick wins, longer-term items, DIY/Mixed/Professional recommendation, "Your inputs" recap panel, dynamic CTA, diagnostics (demo only), disclaimers

## Key Files
- `client/src/lib/triage-config.ts` — All editable copy, labels, helpers, tooltips, options, display mappings, CTA config, SCORING weights/thresholds, sample profiles, type definitions, buildCollapsedSummary()
- `client/src/lib/triage-scoring.ts` — Deterministic scoring engine, exports TriageResult, PriorityItem, TriageScores interfaces
- `client/src/lib/triage-narrative.ts` — buildNarrativeAndPlan() and buildInputsRecap() functions for personalized output
- `client/src/components/ui/info-tooltip.tsx` — Reusable tooltip component (works on mobile tap + desktop hover/click)
- `client/src/pages/triage.tsx` — Full triage flow with all 7 screens + DiagnosticsPanel + InputsRecapPanel
- `client/src/index.css` — Global styles including base font size (17px), line-height, fade animation

## Config Centralization (triage-config.ts)
All user-facing content is centralized in the COPY object:
- COPY.landing, COPY.step1-step6: titles, subtitles, microcopy
- COPY.badges: badge text (freeEducational, demoMode, planReady)
- COPY.buttons: all button labels
- COPY.labels: form field labels
- COPY.sectionHeadings: all section heading text
- COPY.disclaimers, COPY.consent: legal text
- COPY.estimatedTime, COPY.savedIndicator, COPY.validation: UX copy
- COPY.summaryTitle(name): dynamic title function
- FIELD_LABELS, FIELD_HELPERS: per-issue-type field labels and helper text
- TOOLTIP_TEXT: "Why we ask" tooltip copy keyed by `{issueType}-{fieldName}`
- PREVIEW_DISPLAY_MAPPING: top priority category → { title, actionLine }
- CTA_CONFIG: dynamic CTA text by situation type
- SCORING: all weights, thresholds, boosts
- Option arrays: DURATION_OPTIONS, CARD_SCOPE_OPTIONS, NOT_MINE_SUBTYPE_OPTIONS, etc.

## IssueDetail Type (Discriminated Union)
`IssueDetail = GenericIssueDetail | UtilizationIssueDetail | NotMineIssueDetail | OtherIssueIssueDetail`

Discriminated on `issueType`. Type aliases: `StandardReportAccuracy` ("accurate"|"inaccurate"|"not-sure"), `ConfidenceLevel` ("high"|"medium"|"not-sure"), `StillShowing` ("yes"|"no"|"not-sure").

- **GenericIssueDetail** (late-payments, collections, charge-offs, etc.): `age`, `status`, `reportAccuracy: StandardReportAccuracy`, `amount?`, `multipleAccounts?`
- **UtilizationIssueDetail**: `utilizationDuration`, `cardScope`, `utilizationLevel`, `payingMinimumOnly`, `balanceReportingAccuracy: StandardReportAccuracy`
- **NotMineIssueDetail**: `notMineSubtype`, `noticedDuration`, `stillShowing: StillShowing`, `belongsToMeConfidence: ConfidenceLevel`
- **OtherIssueIssueDetail**: `reportingIssueType`, `description?` (160 chars), `noticedDuration`, `stillShowing: StillShowing`, `reportingIncorrectConfidence: ConfidenceLevel`

Semantic helpers: `isPossiblyIncorrect(v)`, `isConfidenceAny(v)`, `isConfidenceStrong(v)`, `isConfidenceMeaningful(v)`, `getAccuracyFieldForScoring(detail)`, `getIssueAgeForScoring(detail)`, `isRecentAgeOrDuration(v)`, `isMidAgeOrDuration(v)`

Step 5 contact: `contact.fullName` (not firstName). `summaryTitle` derives display name via `fullName.split(" ")[0]`.

## Scoring Engine (triage-scoring.ts)
Computes 4 scores (0–100) using weights from SCORING config:
- **urgencyScore** — goal weight + timeline weight + issue count pressure + critical issue pressure
- **complexityScore** — issue count weight + per-issue type complexity + error confidence boost + per-issue accuracy boost
- **quickWinScore** — utilization base/buckets + discrepancy indicators (GATED by meaningful flag) + age discrepancy boost (GATED) + severe penalties
- **professionalReviewFitScore** — blended (0.30 urgency + 0.40 complexity + 0.20 quickWin + 0.10 issueCount) + situational boosts

Current weight values (SCORING config):
- urgency.goalWeights: mortgage=28, auto=22, rent=18, credit-card=14, general=8, other=10
- urgency.issueCountPressure: 3-4=4, 5+=8
- urgency.criticalIssuePressure: collections=9, charge-offs=9, repossession=10, bankruptcy=12
- complexity.issueTypeComplexity: late-payments=10, collections=9, medical-collections=10, student-loan-issues=10
- quickWin.severePenalties: bankruptcy=-8, repossession=-8
- professionalReview.blendWeights: urgency=0.30, complexity=0.40

Discrepancy indicator gating (computeQuickWinScore): discrepancyIndicators points are only added if the issue has a meaningful flag (hasFlag = true). Single unified loop checks both indicators AND age boosts. "Selecting" a discrepancy type alone (without flagging it) adds 0 to quickWinScore.

"Recent" definition (tightened): isRecentAge = only "0-6mo" (NOT 6-12mo). isRecentDuration = only "0-1mo","1-3mo","3-6mo" (NOT 6-12mo). Mid still ["1-2yr"] / ["12+mo"].

Priority list gating: hasAnyDiscrepancyFlag(state) checks if any DISCREPANCY_ISSUE_TYPES issue has a meaningful flag. generatePriorityList hasDiscrepancy = meaningfulDiscrepancy || possibleIncorrectData || (discrepancyCount > 0 && hasAnyDiscrepancyFlag). Selecting a discrepancy type with "seems accurate" no longer adds discrepancy priority.

Quick wins (generateQuickWins):
- Utilization 30-50%: "Reduce utilization below 30% if feasible" (new)
- Utilization 50-75% or 75+: "Review credit card balances relative to limits" (existing)
- Discrepancy loop: requires meaningful flag (existing gating)
- Fallback (quickWinScore >= 20, items still empty): getFallbackQuickWin

New issue types: "medical-collections" (category: negative, DEROGATORY, ISSUES_WITH_AMOUNTS) and "student-loan-issues" (category: negative, DEROGATORY, NOT in ISSUES_WITH_AMOUNTS). Both complexity=10.
- getDerogatoryNextSteps: adds specific bullets for each
- generateLongerTermItems: adds specific items for each

Confidence gating: `isConfidenceMeaningful` ("high"/"medium") gates quick win age boosts and quick win items for not-mine/other-issue. `isConfidenceStrong` ("high" only) gates "recently reported items" quick win for not-mine/other-issue. "Not sure" does NOT inflate discrepancy or quick win signals.

Split signal functions:
- `hasPossibleIncorrectReportData(state)` — generic/high-util issues with reportAccuracy/balanceReportingAccuracy in {inaccurate, not-sure}
- `hasMeaningfulDiscrepancySignal(state)` — not-mine/other-issue with high/medium confidence
- `hasAnyDiscrepancyFlag(state)` — any DISCREPANCY_ISSUE_TYPES issue with any meaningful flag

`deriveTopPriorityCategory` triggers "Potential reporting review priorities" only when:
- meaningfulDiscrepancy OR possibleIncorrectData OR (hasHighUncertainty AND (not-mine or other-issue selected))
- Does NOT use discrepancyCount — "maybe errors" alone with incorrect-info/duplicates won't over-trigger

Quick win reason copy per issue type:
- not-mine → "Items that appear unfamiliar…" (no "inaccuracies" language)
- other-issue → "Items that may be reported incorrectly…"
- all others → "Items that may contain inaccuracies…"

Reasoning snippets split three ways:
1. meaningfulDiscrepancy → "unfamiliar or inconsistent… document and verify"
2. possibleIncorrectData → "may be inaccurate or incomplete… closer review"
3. errorConfidence only → "you indicated there may be errors… review can help clarify"

## Narrative Builder (triage-narrative.ts)
NarrativeOutput now contains:
- scoreExplanation: { urgencyTitle, urgencyBullets[], quickWinTitle, quickWinBullets[] } - deterministic, template-driven from COPY.results
  - urgencyBullets: always goal+timeline, issue count (singular/plural grammar), optional severe items with formatListWithAnd
  - quickWinBullets: always exactly 3 (utilization, discrepancy, possible-incorrect), each with positive/negative variant
  - Titles: "Why urgency is high/low" and "Why quick win potential is high/moderate/low"
  - Quick win title derived from quickWinLevel(result): high (quickWins.length > 0), medium (score >= 20, no items), low (score < 20)
- nextStepParagraph: deterministic, no creative writing, uses quickWinLevel:
  - high: "Start with the quick wins identified below..."
  - medium: "Your quick win potential is moderate, but no clear near-term quick wins were surfaced..."
  - low: "Your quick win potential appears low, so the plan focuses on the priorities below."
- cautionNote: shown for mortgage+ASAP+complex or bankruptcy/repo
- dynamicCTA: { primaryText, secondaryText, helperText } varies by situation
- nextStepsTitle: "Your next steps" (from COPY.results)
- nextStepsBullets: 3 fixed bullets (write down items, note reporter/status, compare across reports)
- optionalHelpLine: TCP mention (from COPY.results)
- Dev-only guardrails: warn if "quick wins identified below" but quickWins.length === 0; warn if banned terms appear

Helper functions:
- quickWinLevel(result): "high" (items > 0), "medium" (score >= 20, no items), "low" (score < 20)
- formatListWithAnd(items): 1="x", 2="x and y", 3+="x, y, and z"
- replaceTokens(template, tokens): deterministic {TOKEN} replacement

## Quick Win Fallback (triage-scoring.ts)
When quickWinScore >= 20 but existing logic produces 0 quick wins, getFallbackQuickWin() adds ONE safe item:
Priority order: (A) meaningful discrepancy → document inconsistency, (B) possible incorrect data → verify uncertain item, (C) high-utilization selected → identify highest card, (D) generic → write down most recent flagged item.
Result: quickWinScore >= 20 always yields at least 1 quick win item.

## Priority Items (PriorityItem)
Exactly 3 priorities always returned. Goal readiness is always the 3rd item.
Slots 1-2 filled in priority order: discrepancy > utilization > derogatory.
If fewer than 2 issue-driven items apply, monitoring/documentation fallback items fill remaining slots.
Each priority includes `nextSteps?: string[]` with 2-4 concrete action bullets:
- Discrepancy items: document, verify, compare, plus formal dispute option as final bullet
- Utilization: identify highest cards, reduce if feasible, monitor statement dates
- Derogatory: list creditor/amount/status/date, confirm accuracy, document inconsistencies
- Goal readiness: goal-specific checklists (mortgage/auto/rent/credit-card/general) vary by timeline
- Monitoring fallback: review report details, set cadence, document changes
- Documentation fallback: list accounts, note relevance to goal, gather supporting docs

## Results Page Layout (Step 6, top to bottom)
1. Summary card (bucket label with commas, urgency/quick win scores as number+label only, helper text when no quick wins)
2. Score explanation (urgency bullets + quick win bullets + nextStepParagraph)
3. Your next steps (3 fixed bullets + optional help line mentioning TCP)
4. Priorities (exactly 3, with sub-step checklists)
5. Quick wins (hidden when empty)
6. Longer-term items (matching styling: p-4 bg-muted/30 rounded-lg)
7. DIY vs professional guidance
8. Inputs recap
9. CTA
10. Can/can't do panel + disclaimers

REMOVED from results page:
- "How to use this plan" section (deleted)
- "Personalized summary" narrative card (replaced by score explanation)
- "Key observations" reasoning snippets section (removed)
- "Your next 15 minutes" (replaced by "Your next steps")
- "Below is a plan" text (removed from all copy)

## Copy Rules
- **No em dashes** anywhere in user-facing text (use periods or commas instead)
- No third-party sites/products (annualcreditreport.com, Credit Karma, "bureau")
- No score increase promises, removal guarantees, or timeline commitments
- Uses "may", "potential", "based on information entered"
- "What this tool can and can't do" panel
- Privacy note only near free-text inputs
- Educational/not-legal-advice disclaimers throughout
- No default "dispute" language. Actions framed as review, document, verify, decide next steps
- "Dispute" appears only: (1) in neutral educational context on education page, (2) as "formal dispute process as one option" in discrepancy priority nextSteps
- Developer comment in triage-config.ts lists terms to avoid (guarantee, remove, delete, fix fast, instant, dispute everything)
- COPY.results contains all deterministic template strings (no creative generation)
- Grammar-safe: singular/plural for issue counts and severe items handled by template selection

## Demo Mode
- Toggle in navbar enables sample profile prefill on landing page (3 profiles: Mortgage urgency, Rental urgency, General improvement)
- When demo mode is active on Step 6, a collapsible DiagnosticsPanel shows all raw scores, bucket, recommendation type, categories, and reasoning snippets

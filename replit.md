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
- Font: Poppins (Google Fonts)
- Border Radius: 10px

## App Flow (7 screens)
1. **Landing** — Headline, trust bullets, Start CTA
2. **Step 1: Goal & Timeline** — Goal, timeline, error confidence
3. **Step 2: Issue Identification** — Multi-select checklist of 12 issue types
4. **Step 3: Issue Details** — Per-issue cards with issue-specific fields:
   - **High Utilization**: duration, card scope, accuracy, utilization level, paying minimums
   - **Not-Mine**: subtype (required), duration, still showing, confidence + privacy note
   - **Other Reporting Issue**: issue type (required), optional description (160 chars), duration, still showing, confidence
   - **Generic Issues**: age, status, accuracy, optional amount, optional "multiple accounts" checkbox
5. **Step 4: Ungated Preview** — Bucket label, scores, mapped top priority title + action line, quick win/longer-term categories, recommended approach, reasoning snippets
6. **Step 5: Gated Info** — Name, email, phone, contact preferences, consent
7. **Step 6: Full Results** — Personalized narrative summary, key observations, priorities, quick wins, longer-term items, DIY/Mixed/Professional recommendation, "Your Inputs" recap panel, dynamic CTA, diagnostics (demo only), disclaimers

## Key Files
- `client/src/lib/triage-config.ts` — All editable copy, labels, helpers, tooltips, options, display mappings, CTA config, SCORING weights/thresholds, sample profiles, type definitions
- `client/src/lib/triage-scoring.ts` — Deterministic scoring engine, exports TriageResult, PriorityItem, TriageScores interfaces
- `client/src/lib/triage-narrative.ts` — buildNarrativeAndPlan() and buildInputsRecap() functions for personalized output
- `client/src/components/ui/info-tooltip.tsx` — Reusable tooltip component (works on mobile tap + desktop hover/click)
- `client/src/pages/triage.tsx` — Full triage flow with all 7 screens + DiagnosticsPanel + InputsRecapPanel

## Config Centralization (triage-config.ts)
All user-facing content is centralized:
- COPY: all step titles, subtitles, disclaimers, consent text
- FIELD_LABELS, FIELD_HELPERS: per-issue-type field labels and helper text
- TOOLTIP_TEXT: "Why we ask" tooltip copy keyed by `{issueType}-{fieldName}`
- PREVIEW_DISPLAY_MAPPING: top priority category → { title, actionLine }
- CTA_CONFIG: dynamic CTA text by situation type
- SCORING: all weights, thresholds, boosts
- Option arrays: DURATION_OPTIONS, CARD_SCOPE_OPTIONS, NOT_MINE_SUBTYPE_OPTIONS, etc.

## IssueDetail Type
```
issueType, age, status, accuracy (required base fields)
amount?, utilization?, minimumOnly? (utilization-specific)
notMineSubtype? (not-mine specific, required when present)
reportingIssueType? (other-issue specific, required when present)
description? (other-issue optional, max 160 chars)
multipleAccounts? (generic issues optional checkbox)
```

## Scoring Engine (triage-scoring.ts)
Computes 4 scores (0–100) using weights from SCORING config:
- **urgencyScore** — goal weight + timeline weight + issue count pressure + critical issue pressure
- **complexityScore** — issue count weight + per-issue type complexity + error confidence boost + per-issue accuracy boost
- **quickWinScore** — utilization base/buckets + discrepancy indicators + age discrepancy boost + severe penalties
- **professionalReviewFitScore** — blended (0.35 urgency + 0.35 complexity + 0.20 quickWin + 0.10 issueCount) + situational boosts

Accuracy helpers: isLikelyInaccurate() handles both "inaccurate" and "high" values; hasAccuracyFlag() handles all uncertainty values; isRecentAge()/isMidAge() handle both old and new duration option values.

## Narrative Builder (triage-narrative.ts)
buildNarrativeAndPlan(state, result) returns:
- summaryParagraph: varies by goal+timeline+issue mix
- nextStepParagraph: varies by recommendation type + goal
- cautionNote: shown for mortgage+ASAP+complex or bankruptcy/repo
- dynamicCTA: { primaryText, secondaryText, helperText } — varies by situation

## Compliance
- No score increase promises
- No removal guarantees
- No timeline commitments
- Uses "may", "potential", "based on information entered"
- "What this tool can and can't do" panel
- Privacy note on not-mine section
- Educational/not-legal-advice disclaimers throughout

## Demo Mode
- Toggle in navbar enables sample profile prefill on landing page (3 profiles: Mortgage Urgency, Rental Urgency, General Improvement)
- When demo mode is active on Step 6, a collapsible DiagnosticsPanel shows all raw scores, bucket, recommendation type, categories, and reasoning snippets

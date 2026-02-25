# The Credit Pros — Credit Report Triage & Recovery Planner

## Overview
Compliance-first, front-end-only interactive credit triage tool. Multi-step flow that collects user goals, credit issues, and generates a deterministic priority plan with compliance-safe copy. No AI, no backend data submission — purely client-side demo.

## Architecture
- **Frontend**: React + Vite + TypeScript with Tailwind CSS and shadcn/ui
- **Backend**: Express.js (serves frontend, has leads API but not used by triage tool)
- **Routing**: Wouter — single route (`/` → TriagePage)
- **State**: React useState (all triage state is client-side only)
- **Scoring**: Deterministic rules engine in `client/src/lib/triage-scoring.ts`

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
4. **Step 3: Issue Details** — Per-issue cards with age, status, accuracy, amount, utilization
5. **Step 4: Ungated Preview** — Bucket label, urgency/quickWin scores, top priority category, quick win category, longer-term category, recommended approach, reasoning snippets
6. **Step 5: Gated Info** — Name, email, phone, contact preferences, consent (no real submission)
7. **Step 6: Full Results** — Full triage summary with reasoning snippets, priority list (PriorityItem[]), quick wins, longer-term items, DIY/Mixed/Professional recommendation, CTAs, diagnostics panel (demo mode only), disclaimers

## Key Files
- `client/src/lib/triage-config.ts` — All editable copy, labels, options, SCORING config object with urgency/complexity/quickWin/professionalReview/buckets/recommendation weights and thresholds
- `client/src/lib/triage-scoring.ts` — Deterministic scoring engine, exports TriageResult, PriorityItem, TriageScores interfaces
- `client/src/pages/triage.tsx` — Full triage flow with all 7 screens + DiagnosticsPanel component

## Compliance
- No score increase promises
- No removal guarantees
- No timeline commitments
- Uses "may", "potential", "based on information entered"
- Includes "What this tool can and can't do" panel
- Educational/not-legal-advice disclaimers throughout

## Scoring Engine (triage-scoring.ts)
Computes 4 scores (0–100) using weights from SCORING config in triage-config.ts:
- **urgencyScore** — goal weight + timeline weight + issue count pressure + critical issue pressure
- **complexityScore** — issue count weight + per-issue type complexity + error confidence boost + per-issue accuracy boost
- **quickWinScore** — utilization base/buckets + discrepancy indicators + age discrepancy boost + severe penalties
- **professionalReviewFitScore** — blended (urgency * 0.35 + complexity * 0.35 + quickWin * 0.20 + issueCount * 0.10) + situational boosts

Result bucket: highUrgencyHighComplexity, highUrgencyLowerComplexity, lowerUrgencyHighQuickWin, exploratoryLowerComplexity

## TriageResult Output Shape
```
scores: { urgencyScore, complexityScore, quickWinScore, professionalReviewFitScore, resultBucket, bucketLabel }
topPriorityCategory: string
likelyQuickWinCategory: string | null
likelyLongerTermCategory: string
recommendationType: "DIY" | "Mixed" | "Professional Review"
recommendationExplanation: string
reasoningSnippets: string[]
priorityList: PriorityItem[]  // { label, reason }
quickWins: PriorityItem[]
longerTermItems: PriorityItem[]
```

## Demo Mode
- Toggle in navbar enables sample profile prefill on landing page (3 profiles: Mortgage Urgency, Rental Urgency, General Improvement)
- When demo mode is active on Step 6, a collapsible DiagnosticsPanel shows all raw scores, bucket, recommendation type, categories, and reasoning snippets

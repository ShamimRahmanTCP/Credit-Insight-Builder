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
5. **Step 4: Ungated Preview** — Scores preview, top priority, quick wins, approach
6. **Step 5: Gated Info** — Name, email, phone, contact preferences, consent (no real submission)
7. **Step 6: Full Results** — Detailed triage summary, priorities, quick wins, longer-term, DIY vs pro, CTAs, disclaimers

## Key Files
- `client/src/lib/triage-config.ts` — All editable copy, labels, options, weights, thresholds
- `client/src/lib/triage-scoring.ts` — Deterministic scoring engine (urgency, complexity, quickWin, professionalReviewFit)
- `client/src/pages/triage.tsx` — Full triage flow with all 7 screens

## Compliance
- No score increase promises
- No removal guarantees
- No timeline commitments
- Uses "may", "potential", "based on information entered"
- Includes "What this tool can and can't do" panel
- Educational/not-legal-advice disclaimers throughout

## Scoring Engine
Computes 4 scores (0–100):
- urgencyScore — Based on issue weights, timeline multiplier, goal complexity
- complexityScore — Based on issue count, severity, goal complexity
- quickWinScore — Based on inaccuracy flags, error types, aging items
- professionalReviewFitScore — Based on complexity, issue count, severity

Assigns result bucket: highUrgencyHighComplexity, highUrgencyLowerComplexity, lowerUrgencyHighQuickWin, exploratoryLowerComplexity

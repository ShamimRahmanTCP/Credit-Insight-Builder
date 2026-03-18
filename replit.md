# The Credit Pros — Credit Report Triage & Recovery Planner

## Overview
This project is a compliance-first, front-end-only interactive credit triage tool. It guides users through a multi-step flow to collect their financial goals and credit issues, then generates a deterministic, prioritized recovery plan. The tool is designed to be purely client-side, operating without AI or a backend for data submission, ensuring compliance and privacy. The vision is to provide a valuable resource for individuals seeking to understand and improve their credit health, empowering them with clear, actionable steps.

## User Preferences
I prefer communication that is clear and concise, avoiding jargon where possible.
I like an iterative development approach, with regular check-ins and opportunities for feedback.
I want to be asked before any major architectural changes or significant feature removals are implemented.
Do not use em dashes in any user-facing text; use periods or commas instead.
Avoid using terms that promise score increases, removal guarantees, or specific timeline commitments. Instead, use cautious language like "may," "potential," and "based on information entered."
The tool should not mention third-party sites or products like "annualcreditreport.com" or "Credit Karma."
The term "dispute" should only appear in a neutral educational context or as an "option" within next steps, not as a primary action.
Ensure grammatical safety for singular/plural forms in dynamic text.

## System Architecture
The application is built with React, Vite, and TypeScript, styled using Tailwind CSS and shadcn/ui. All routing is handled client-side with Wouter, and state management utilizes React's `useState` hook, keeping all triage state local to the client.

**UI/UX Design:**
- **Typography:** Poppins font from Google Fonts, base size 17px, with a line height of 1.55 for body text and 1.3 for headings.
- **Color Scheme:** Primary orange (#FF902A), secondary navy (#0F314B), and a light background (#FFFFFE).
- **Styling:** Border-radius of 10px for elements.
- **Text Standards:** All user-facing text is in sentence case (except proper nouns) and centralized in a `COPY` object within `triage-config.ts`.
- **Interactive Elements:** Info-tooltips are reusable and work on both mobile (tap) and desktop (hover/click). Collapsible cards are used for issue details, showing a completion summary when collapsed.
- **User Feedback:** Brief "Saved" text appears on field changes, and step progress is indicated (e.g., "Step X of 6" with an estimated time).
- **Privacy:** Privacy warnings are displayed only near free-text input fields.

**Technical Implementations:**
- **Scoring Engine:** A deterministic rules engine in `client/src/lib/triage-scoring.ts` calculates four scores (urgency, complexity, quick win, professional review fit) based on configurable weights and thresholds.
- **Narrative Builder:** A deterministic narrative builder in `client/src/lib/triage-narrative.ts` generates personalized summaries, next steps, and action plans.
- **Configuration:** All editable copy, labels, tooltips, options, display mappings, CTA configurations, and scoring parameters are centralized in `client/src/lib/triage-config.ts`.
- **Issue Detail Typing:** Issue details are modeled as a discriminated union (`IssueDetail`) to handle various issue types and their specific fields (e.g., `GenericIssueDetail`, `UtilizationIssueDetail`).

**Feature Specifications:**
The application follows a 7-screen flow:
1.  **Landing:** Introduction and call to action.
2.  **Step 1: Goal & Timeline:** Collects user's primary goal and timeframe.
3.  **Step 2: Issue Identification:** Allows users to select from a checklist of 12 credit issue types.
4.  **Step 3: Issue Details:** Provides detailed input fields for each selected issue type.
5.  **Step 4: Ungated Preview:** Offers a preliminary view of the credit analysis and recommendations.
6.  **Step 5: Gated Info:** Collects user contact information and consent.
7.  **Step 6: Full Results:** Presents a personalized narrative summary, prioritized action plan, quick wins, longer-term items, and a recommendation (DIY/Mixed/Professional).

## External Dependencies
-   **Frontend Libraries:** React, Vite, TypeScript
-   **Styling:** Tailwind CSS, shadcn/ui
-   **Routing:** Wouter
-   **Fonts:** Google Fonts (Poppins)
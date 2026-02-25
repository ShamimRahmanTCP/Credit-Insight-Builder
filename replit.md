# The Credit Pros - Credit Repair Platform

## Overview
Conversion-optimized credit repair ecommerce platform inspired by The Credit Pros (thecreditpros.com) branding. Features interactive credit tools, educational content, subscription pricing, and lead capture.

## Architecture
- **Frontend**: React + Vite + TypeScript with Tailwind CSS and shadcn/ui components
- **Backend**: Express.js server with in-memory storage
- **Routing**: Wouter (client-side), Express (API routes)
- **State Management**: TanStack React Query v5
- **Styling**: Tailwind CSS with CSS custom properties for theming

## Brand Colors (The Credit Pros)
- Primary (Orange): #FF902A → HSL 29 100% 58%
- Secondary/Accent (Navy): #0F314B → HSL 206 67% 18%
- Background: #FFFFFE (near-white)
- Font: Poppins (Google Fonts)
- Border Radius: 10px (0.625rem)

## Pages
- `/` — Home (hero, stats, features, tools preview, testimonials, process, CTA)
- `/calculators` — Credit Tools (Score Simulator, Utilization Calculator, Credit Report Explainer)
- `/education` — Education Center (situational guides, credit score factors, dispute process)
- `/pricing` — 3-tier pricing (Basic $69, Professional $119, Premium $149)
- `/contact` — Multi-step lead capture form (3 steps: info, credit profile, review)

## API Endpoints
- `POST /api/leads` — Submit lead capture form
- `GET /api/leads` — Retrieve all leads

## Key Components
- `client/src/components/navbar.tsx` — Sticky nav with mobile menu
- `client/src/components/footer.tsx` — Site footer with links
- `client/src/components/cta-banner.tsx` — Reusable CTA section

## Schema
- `users` table (id, username, password) — default from template
- `leads` table (id, firstName, lastName, email, phone, creditScore, creditGoal, createdAt)

## Not Yet Implemented
- Stripe checkout integration
- Database persistence (currently using in-memory storage)
- User authentication flow

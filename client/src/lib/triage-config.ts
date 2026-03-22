export const COPY = {
  siteName: "The Credit Pros",
  toolName: "Credit report triage & recovery planner",

  landing: {
    headline: "See What May Be Affecting Your Credit and What to Tackle First",
    subhead:
      "Answer a few quick questions to get personalized insights, understand potential credit issues, and see suggested next steps. No credit pull required. No obligation.",
    cta: "Start my free credit analysis",
    bullets: [
      "No credit pull required",
      "Takes about 3–5 minutes",
      "Personalized action plan",
    ],
  },

  step1: {
    title: "What's your goal & timeline?",
    subtitle: "Help us understand what you're working toward so we can prioritize accordingly.",
  },

  step2: {
    title: "What issues are on your report?",
    subtitle:
      "Select all that apply. Don't worry if you're not sure. You can mark items as uncertain in the next step.",
    microcopy: "Not sure? Just pick your best guess.",
  },

  step3: {
    title: "Tell us more about each issue",
    subtitle:
      "The more detail you provide, the more tailored your action plan will be.",
    microcopy: "Answer for the account you're most concerned about. Best estimate is fine.",
    completeAllNudge: "Please complete all selected issues to continue.",
  },

  step4: {
    title: "Your credit analysis preview",
    subtitle: "Based on the information you entered, here's a high-level look at your credit situation.",
    gateHeadline: "Want the full plan and recommended next steps? Enter your email to unlock it.",
    gateMicrocopy: "Unlock your full plan, next steps, and recommended options.",
  },

  step5: {
    title: "Get your detailed recovery plan",
    subtitle: "Enter your information below to view your full personalized triage plan.",
  },

  step6: {
    title: "Your credit triage summary",
    subtitle:
      "Based on the information you provided, here is your personalized priority plan.",
  },

  results: {
    scoreExplanationTitle: "Score explanation",

    urgencyWhyTitleHigh: "Why urgency is high",
    urgencyWhyTitleLow: "Why urgency is low",

    quickWinWhyTitleHigh: "Why quick win potential is high",
    quickWinWhyTitleMedium: "Why quick win potential is moderate",
    quickWinWhyTitleLow: "Why quick win potential is low",

    urgencyBullets: {
      goalTimeline: "Your goal is {GOAL} and your timeline is {TIMELINE}. That increases urgency.",
      issueCountOne: "You flagged 1 issue type. More issues can increase urgency.",
      issueCountMany: "You flagged {ISSUE_COUNT} issue types. More issues can increase urgency.",
      severeItemsOne: "You flagged {SEVERE_LIST}. This item often requires staged review.",
      severeItemsMany: "You flagged {SEVERE_LIST}. These items often require staged review.",
    },

    quickWinBullets: {
      utilHigh: "You flagged high utilization ({UTIL_LEVEL}). That can create near-term actions.",
      utilNotHigh: "Utilization was not flagged as high. That reduces near-term quick wins.",
      discrepancyStrong: "You flagged an unfamiliar or inconsistent item with meaningful confidence. That can create follow-up actions.",
      discrepancyWeak: "No high-confidence unfamiliar or inconsistent items were flagged. That reduces near-term quick wins.",
      possibleIncorrect: "You marked at least one item as possibly inaccurate or not sure. That can create follow-up actions.",
      noPossibleIncorrect: "You did not flag any items as possibly inaccurate. That reduces near-term quick wins.",
    },

    nextStepsTitle: "Your next steps",
    nextStepsBullets: {
      b1: "Write down the exact item or items you flagged and what you believe is accurate versus uncertain.",
      b2: "For each flagged item, note who is reporting it, the status, and when you first noticed it.",
      b3: "Compare the details across your reports and save notes of anything inconsistent.",
    },
    optionalHelpLine: "If you want help, The Credit Pros can review your credit report with you and walk through what you are seeing.",
  },

  // TERMS TO AVOID in all user-facing copy:
  // Do not use: "guarantee," "remove," "delete," "fix fast," "instant,"
  // "dispute everything," or any language implying default disputing or promises.
  // "Dispute" may only appear in neutral educational context (e.g., "there is a formal dispute process").
  disclaimers: {
    educational:
      "This tool is for educational and informational purposes only. It is not legal advice, financial advice, or a guarantee of any outcome. Results are based solely on the information you entered and use general prioritization logic.",
    notLegalAdvice:
      "This is not legal advice. Consult a licensed attorney or credit counselor for advice specific to your situation.",
    noGuarantees:
      "This tool does not guarantee credit score increases, item removals, or specific timelines. Outcomes vary based on individual circumstances.",
    canAndCant: {
      title: "What this tool can and can't do",
      can: [
        "Help you understand which credit report issues may deserve attention first",
        "Provide general educational information about common credit report items",
        "Suggest whether your situation may benefit from professional review",
        "Organize your self-reported issues into a prioritized action framework",
      ],
      cant: [
        "Guarantee any specific credit score increase or outcome",
        "Remove accurate negative information from your credit report",
        "Replace professional legal or financial advice",
        "Access or analyze your actual credit report data",
      ],
    },
    privacyNote: "Do not enter SSN, full account numbers, or date of birth in this tool.",
  },

  consent: {
    marketing:
      "I agree to receive educational communications about credit repair options. I understand I can opt out at any time.",
    terms:
      "I understand this tool provides educational information only and does not constitute legal or financial advice.",
  },

  estimatedTime: "About 3 minutes",
  reassurance: {
    step1: "You're just 2 steps away from your preview.",
    step2: "One more step until your preview.",
    step3: "Next: your preview.",
  },
  savedIndicator: "Saved",

  validation: {
    selectOption: "Please select an option to continue.",
    completeRequired: "Please complete all required fields to continue.",
  },

  skipGateLabel: "Continue without saving",
  notSavedBadge: "Not saved",

  progressLabels: ["Goal", "Issues", "Details", "Preview", "Plan"],
  badges: {
    freeEducational: "Free credit analysis tool",
    demoMode: "Demo mode, sample profiles",
    planReady: "Your plan is ready",
  },
  buttons: {
    continue: "Continue",
    back: "Back",
    goBack: "Go back",
    seePreview: "See my preview",
    getDetailedPlan: "Get My Full Action Plan",
    getDetailedRecoveryPlan: "Get my detailed recovery plan",
    continueToPlan: "Continue to my plan",
    startOver: "Start over",
  },
  labels: {
    primaryGoal: "What is your primary goal?",
    timeline: "What is your timeline?",
    errorConfidenceQuestion: "How confident are you that there may be errors on your report?",
    errorConfidenceHelper: "This helps us gauge whether a verification-focused review may be relevant.",
    preferredContact: "Preferred contact method (optional)",
    bestTime: "Best time to contact (optional)",
    firstName: "First name *",
    lastName: "Last name *",
    emailAddress: "Email address *",
    phoneOptional: "Phone (optional)",
    approximateAmount: "Approximate amount",
    urgencyScore: "Urgency score",
    quickWinPotential: "Quick win potential",
    urgency: "Urgency",
  },
  sectionHeadings: {
    topPriority: "Top priority area",
    quickWin: "Likely quick win area",
    longerTermFocus: "Longer-term focus",
    recommendedApproach: "Recommended approach",
    personalizedSummary: "Personalized summary",
    keyObservations: "Key observations",
    prioritizeFirst: "What to prioritize first",
    potentialQuickWins: "Potential quick wins",
    longerTermItems: "Likely longer-term items",
    diyVsProfessional: "DIY vs professional review guidance",
    yourInputs: "Your inputs",
    recommendedNextStep: "Recommended next step",
    canAndCantDo: "What this tool can and can't do",
  },
  summaryTitle: (name: string) => `${name ? `${name}'s` : "Your"} Credit Analysis Summary`,
};

export const GOALS = [
  { value: "mortgage", label: "Buy a home / mortgage" },
  { value: "auto", label: "Buy a car / auto loan" },
  { value: "rent", label: "Rent an apartment" },
  { value: "credit-card", label: "Get approved for a credit card" },
  { value: "general", label: "General credit improvement" },
  { value: "other", label: "Other" },
] as const;

export const TIMELINES = [
  { value: "asap", label: "ASAP (30–60 days)" },
  { value: "3-6mo", label: "3–6 months" },
  { value: "6-12mo", label: "6–12 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

export const ERROR_CONFIDENCE = [
  { value: "very-likely", label: "Very likely there are errors" },
  { value: "maybe", label: "Maybe" },
  { value: "not-sure", label: "Not sure" },
  { value: "mostly-accurate", label: "I think it's mostly accurate" },
] as const;

export const ISSUE_TYPES = [
  { value: "late-payments", label: "Late payments", category: "negative" },
  { value: "collections", label: "Collections", category: "negative" },
  { value: "charge-offs", label: "Charge-offs", category: "negative" },
  { value: "repossession", label: "Repossession", category: "negative" },
  { value: "bankruptcy", label: "Bankruptcy", category: "negative" },
  { value: "high-utilization", label: "High credit card balances / utilization", category: "utilization" },
  { value: "hard-inquiries", label: "Hard inquiries", category: "inquiry" },
  { value: "not-mine", label: "Accounts you don't recognize (possible mixed/identity issue)", category: "error" },
  { value: "incorrect-info", label: "Incorrect balances/status", category: "error" },
  { value: "duplicates", label: "Duplicate accounts", category: "error" },
  { value: "aging-negatives", label: "Old negative items (may be aging off)", category: "aging" },
  { value: "medical-collections", label: "Medical collections", category: "negative" },
  { value: "student-loan-issues", label: "Student loan issues (late/payments/status)", category: "negative" },
  { value: "other-issue", label: "Other reporting issue", category: "other" },
] as const;

export const ISSUE_TOOLTIPS: Record<string, string> = {
  "collections": "A bill was sent to a collection agency because it was not paid.",
  "charge-offs": "A lender marked a debt as unlikely to be collected after missed payments.",
  "high-utilization": "You are using a large portion of your available credit.",
  "hard-inquiries": "A lender checked your credit when you applied for new credit.",
  "aging-negatives": "A negative item may be close to the time limit for falling off your report.",
};

export const AGE_OPTIONS = [
  { value: "0-6mo", label: "0–6 months" },
  { value: "6-12mo", label: "6–12 months" },
  { value: "1-2yr", label: "1–2 years" },
  { value: "2-4yr", label: "2–4 years" },
  { value: "4+yr", label: "4+ years" },
] as const;

export const STATUS_OPTIONS = [
  { value: "open", label: "Open / active" },
  { value: "closed", label: "Closed" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const ACCURACY_OPTIONS = [
  { value: "accurate", label: "Seems accurate" },
  { value: "inaccurate", label: "Might be inaccurate / incomplete" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const AMOUNT_OPTIONS = [
  { value: "under-500", label: "Under $500" },
  { value: "500-2k", label: "$500 – $2,000" },
  { value: "2k-10k", label: "$2,000 – $10,000" },
  { value: "10k+", label: "$10,000+" },
] as const;

export const UTILIZATION_OPTIONS = [
  { value: "under-30", label: "Under 30%" },
  { value: "30-50", label: "30–50%" },
  { value: "50-75", label: "50–75%" },
  { value: "75+", label: "75%+" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const MINIMUM_PAYMENT_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "text", label: "Text message" },
] as const;

export const CONTACT_TIMES = [
  { value: "morning", label: "Morning (9am–12pm)" },
  { value: "afternoon", label: "Afternoon (12pm–5pm)" },
  { value: "evening", label: "Evening (5pm–8pm)" },
  { value: "anytime", label: "Anytime" },
] as const;

export const DURATION_OPTIONS = [
  { value: "0-1mo", label: "0–1 month" },
  { value: "1-3mo", label: "1–3 months" },
  { value: "3-6mo", label: "3–6 months" },
  { value: "6-12mo", label: "6–12 months" },
  { value: "12+mo", label: "12+ months" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const CARD_SCOPE_OPTIONS = [
  { value: "one-card", label: "One card" },
  { value: "multiple-cards", label: "Multiple cards" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const UTILIZATION_ACCURACY_OPTIONS = [
  { value: "accurate", label: "Confident it's accurate" },
  { value: "inaccurate", label: "Might be inaccurate" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const NOT_MINE_SUBTYPE_OPTIONS = [
  { value: "unrecognized-account", label: "Account(s) I don't recognize" },
  { value: "incorrect-personal-info", label: "Personal information incorrect (name/address/employer)" },
  { value: "unrecognized-inquiry", label: "Inquiry I don't recognize" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const STILL_SHOWING_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const CONFIDENCE_OPTIONS = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const REPORTING_ISSUE_TYPE_OPTIONS = [
  { value: "incorrect-balance-limit", label: "Incorrect balance/limit" },
  { value: "incorrect-payment-status", label: "Incorrect payment status (paid vs unpaid, current vs late)" },
  { value: "duplicate-listing", label: "Duplicate listing of the same account" },
  { value: "wrong-dates", label: "Wrong dates (opened/closed/last reported)" },
  { value: "incorrect-account-type", label: "Incorrect account type/ownership" },
  { value: "other-not-sure", label: "Other / not sure" },
] as const;

export const FIELD_LABELS = {
  "high-utilization": {
    utilizationDuration: "How long has your utilization been high?",
    cardScope: "Is this affecting one card or multiple cards?",
    balanceReportingAccuracy: "How confident are you the balances/utilization shown are accurate?",
    utilizationLevel: "Highest utilization level you're seeing (across cards)",
    payingMinimumOnly: "Paying minimums only?",
  },
  "not-mine": {
    notMineSubtype: "What best describes what you're seeing?",
    noticedDuration: "How long have you noticed this issue?",
    stillShowing: "Is it still showing on your report?",
    belongsToMeConfidence: "How confident are you it does NOT belong to you?",
  },
  "other-issue": {
    reportingIssueType: "What type of reporting issue is it?",
    description: "Optional: Describe briefly (no sensitive info)",
    noticedDuration: "How long have you noticed this issue?",
    stillShowing: "Is it still appearing on your report?",
    reportingIncorrectConfidence: "How confident are you the reporting is incorrect?",
  },
  generic: {
    age: "Approximate age",
    status: "Current status",
    reportAccuracy: "Accuracy confidence",
  },
} as const;

export const FIELD_HELPERS = {
  "high-utilization": {
    utilizationDuration: "This refers to how long balances have been relatively high, not the age of the card.",
    cardScope: "If multiple cards, answer based on the highest utilization you're seeing.",
    balanceReportingAccuracy: "If you haven't checked recently, choose 'Not sure.'",
    utilizationLevel: "Choose the highest level you're seeing across your cards.",
    payingMinimumOnly: "This helps estimate whether balances may be changing month to month.",
  },
  "not-mine": {
    notMineSubtype: "",
    noticedDuration: "If you're unsure, choose 'Not sure.'",
    stillShowing: "If you haven't checked recently, choose 'Not sure.'",
    belongsToMeConfidence: "This helps decide whether a closer review may be useful.",
  },
  "other-issue": {
    reportingIssueType: "",
    description: "Avoid sensitive info (no SSN, full account numbers, DOB).",
    noticedDuration: "If you're unsure, choose 'Not sure.'",
    stillShowing: "If you haven't checked recently, choose 'Not sure.'",
    reportingIncorrectConfidence: "This helps decide whether a closer review may be useful.",
  },
  generic: {
    age: "This refers to how long ago it first occurred or was reported (best estimate).",
    status: "Choose the closest match (best estimate).",
    reportAccuracy: "Your confidence the information is accurate as shown on your report.",
  },
} as const;

export const TOOLTIP_TEXT: Record<string, string> = {
  "high-utilization-utilizationDuration":
    "We ask this to understand whether the issue looks like a short-term pattern or an ongoing situation, which can affect prioritization.",
  "high-utilization-cardScope":
    "We ask this to determine whether a targeted or broader approach may be more appropriate for your situation.",
  "high-utilization-balanceReportingAccuracy":
    "We ask this to understand whether a reporting review may also be relevant alongside balance strategy.",
  "high-utilization-utilizationLevel":
    "We ask this because utilization level is a significant factor in credit scoring and helps us prioritize recommendations.",
  "not-mine-notMineSubtype":
    "We ask this to understand the nature of the issue, which can affect what type of review may be most helpful.",
  "not-mine-belongsToMeConfidence":
    "We ask this to determine whether a closer review may be helpful. This tool does not guarantee outcomes.",
  "other-issue-reportingIssueType":
    "We ask this to understand what's being reported incorrectly, which can affect how the issue is prioritized.",
  "other-issue-description":
    "A brief description helps clarify the issue for prioritization. This tool does not store or transmit sensitive information.",
};

export const PREVIEW_DISPLAY_MAPPING: Record<string, { title: string; actionLine: string }> = {
  "Potential reporting review priorities": {
    title: "Possible reporting issues to review",
    actionLine: "You flagged items that may be incorrect or unfamiliar. A careful review can help determine what may need follow-up.",
  },
  "Balance & utilization priorities": {
    title: "Balances & utilization to prioritize",
    actionLine: "High utilization may be a practical area to evaluate first, depending on your accounts and timeline.",
  },
  "Derogatory account priorities": {
    title: "Derogatory accounts to organize and prioritize",
    actionLine: "Items like collections or charge-offs can require staged planning. Start by organizing what's current, what's resolved, and what needs review.",
  },
  "Credit profile cleanup priorities": {
    title: "Foundational credit profile cleanup",
    actionLine: "Based on your inputs, the focus is on foundational steps and monitoring.",
  },
};

export const CTA_CONFIG = {
  professionalReview: {
    primaryText: "Get a professional review of this plan",
    secondaryText: "Talk to The Credit Pros",
    helperText: "Based on your triage results, a professional review may help you develop a comprehensive strategy.",
  },
  mixed: {
    primaryText: "Explore professional guidance options",
    secondaryText: "Talk to The Credit Pros",
    helperText: "Your situation may benefit from a combination of self-directed steps and professional guidance.",
  },
  diy: {
    primaryText: "Get expert tips to strengthen your plan",
    secondaryText: "Talk to The Credit Pros",
    helperText: "Consider professional help if you encounter challenges or want expert guidance along the way.",
  },
  exploring: {
    primaryText: "Learn more about your options",
    secondaryText: "Talk to The Credit Pros",
    helperText: "When you're ready to take action, professional guidance may help you build a stronger plan.",
  },
  mortgageAsap: {
    primaryText: "Get urgent mortgage-readiness review",
    secondaryText: "Talk to The Credit Pros",
    helperText: "With a time-sensitive mortgage goal, a professional review may help you prioritize the most impactful steps.",
  },
  discrepancyFocused: {
    primaryText: "Get a reporting accuracy review",
    secondaryText: "Talk to The Credit Pros",
    helperText: "You flagged potential reporting issues. A professional review can help determine what may warrant follow-up.",
  },
} as const;

export const PLACEHOLDERS = {
  descriptionInput: "Example: 'Account shows paid but marked unpaid'",
  multipleAccountsLabel: "This may apply to multiple accounts",
} as const;

export const QUICK_WIN_DISPLAY_THRESHOLD = 20;

export type IssueValue = typeof ISSUE_TYPES[number]["value"];

export type StandardReportAccuracy = "accurate" | "inaccurate" | "not-sure";
export type ConfidenceLevel = "high" | "medium" | "not-sure";
export type StillShowing = "yes" | "no" | "not-sure";

export interface GenericIssueDetail {
  issueType: Exclude<IssueValue, "high-utilization" | "not-mine" | "other-issue">;
  multipleAccounts?: boolean;
  age?: string;
  status?: string;
  reportAccuracy?: StandardReportAccuracy;
  amount?: string;
}

export interface UtilizationIssueDetail {
  issueType: "high-utilization";
  multipleAccounts?: boolean;
  utilizationDuration?: string;
  cardScope?: string;
  utilizationLevel?: string;
  payingMinimumOnly?: string;
  balanceReportingAccuracy?: StandardReportAccuracy;
}

export interface NotMineIssueDetail {
  issueType: "not-mine";
  multipleAccounts?: boolean;
  notMineSubtype?: string;
  noticedDuration?: string;
  stillShowing?: StillShowing;
  belongsToMeConfidence?: ConfidenceLevel;
}

export interface OtherIssueIssueDetail {
  issueType: "other-issue";
  multipleAccounts?: boolean;
  reportingIssueType?: string;
  description?: string;
  noticedDuration?: string;
  stillShowing?: StillShowing;
  reportingIncorrectConfidence?: ConfidenceLevel;
}

export type IssueDetail = GenericIssueDetail | UtilizationIssueDetail | NotMineIssueDetail | OtherIssueIssueDetail;

export interface TriageState {
  goal: string;
  timeline: string;
  errorConfidence: string;
  selectedIssues: IssueValue[];
  issueDetails: Record<string, IssueDetail>;
  contact: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    preferredContact: string;
    bestTime: string;
    consentMarketing: boolean;
    consentTerms: boolean;
  };
}

export const INITIAL_STATE: TriageState = {
  goal: "",
  timeline: "",
  errorConfidence: "",
  selectedIssues: [],
  issueDetails: {},
  contact: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    preferredContact: "",
    bestTime: "",
    consentMarketing: false,
    consentTerms: false,
  },
};

export const SCORING = {
  urgency: {
    base: 10,
    goalWeights: {
      mortgage: 28,
      auto: 22,
      rent: 18,
      "credit-card": 14,
      general: 8,
      other: 10,
    } as Record<string, number>,
    timelineWeights: {
      asap: 30,
      "3-6mo": 20,
      "6-12mo": 10,
      exploring: 0,
    } as Record<string, number>,
    issueCountPressure: { "3-4": 4, "5+": 8 },
    criticalIssuePressure: {
      repossession: 10,
      bankruptcy: 12,
      "charge-offs": 9,
      collections: 9,
    } as Record<string, number>,
  },

  complexity: {
    base: 5,
    issueCountWeights: { 1: 5, 2: 10, "3-4": 20, "5+": 30 },
    issueTypeComplexity: {
      "late-payments": 10,
      collections: 9,
      "charge-offs": 12,
      repossession: 15,
      bankruptcy: 20,
      "high-utilization": 5,
      "hard-inquiries": 4,
      "not-mine": 12,
      "incorrect-info": 10,
      duplicates: 8,
      "aging-negatives": 4,
      "other-issue": 8,
      "medical-collections": 10,
      "student-loan-issues": 10,
    } as Record<string, number>,
    errorConfidenceBoost: {
      "very-likely": 8,
      maybe: 5,
      "not-sure": 6,
      "mostly-accurate": 0,
    } as Record<string, number>,
    perIssueAccuracyBoost: {
      inaccurate: 4,
      high: 4,
      "not-sure": 3,
      medium: 3,
    } as Record<string, number>,
  },

  quickWin: {
    utilizationBase: 20,
    utilizationBuckets: {
      "30-50": 8,
      "50-75": 14,
      "75+": 20,
      "under-30": 0,
      "not-sure": 0,
    } as Record<string, number>,
    minimumOnlyBoost: 8,
    discrepancyIndicators: {
      "not-mine": 20,
      "incorrect-info": 18,
      duplicates: 16,
      "other-issue": 10,
    } as Record<string, number>,
    ageDiscrepancyBoost: {
      recentInaccurate: 4,
      midInaccurate: 2,
    },
    severePenalties: {
      bankruptcy: -8,
      repossession: -8,
    } as Record<string, number>,
  },

  professionalReview: {
    blendWeights: {
      urgency: 0.30,
      complexity: 0.40,
      quickWin: 0.20,
      issueCount: 0.10,
    },
    boosts: {
      mortgageAsap: 12,
      mortgage36mo: 8,
      multipleDiscrepancies: 10,
      bankruptcy: 8,
      repossession: 6,
      fivePlusIssues: 8,
    },
  },

  buckets: {
    highUrgencyThreshold: 65,
    highComplexityThreshold: 55,
    quickWinThreshold: 45,
    exploratoryComplexityCap: 50,
  },

  recommendation: {
    professionalThreshold: 70,
    mixedLower: 45,
    diyQuickWinMinimum: 25,
  },
};

export const DISCREPANCY_ISSUE_TYPES = ["not-mine", "incorrect-info", "duplicates", "other-issue"];

export const DEROGATORY_ISSUE_TYPES = ["collections", "charge-offs", "repossession", "bankruptcy", "medical-collections", "student-loan-issues"];

export const ISSUES_WITH_AMOUNTS = ["collections", "charge-offs", "repossession", "bankruptcy", "medical-collections"];

export function isPossiblyIncorrect(v: string | undefined): boolean {
  return v === "inaccurate" || v === "not-sure";
}

export function isConfidenceAny(v: string | undefined): boolean {
  return v === "high" || v === "medium" || v === "not-sure";
}

export function isConfidenceStrong(v: string | undefined): boolean {
  return v === "high";
}

export function isConfidenceMeaningful(v: string | undefined): boolean {
  return v === "high" || v === "medium";
}

export function getAccuracyFieldForScoring(detail: IssueDetail): string | undefined {
  switch (detail.issueType) {
    case "high-utilization": return detail.balanceReportingAccuracy;
    case "not-mine": return detail.belongsToMeConfidence;
    case "other-issue": return detail.reportingIncorrectConfidence;
    default: return detail.reportAccuracy;
  }
}

export function getIssueAgeForScoring(detail: IssueDetail): string {
  switch (detail.issueType) {
    case "high-utilization": return detail.utilizationDuration ?? "";
    case "not-mine": return detail.noticedDuration ?? "";
    case "other-issue": return detail.noticedDuration ?? "";
    default: return detail.age ?? "";
  }
}

export function isRecentAge(age: string): boolean {
  return ["0-6mo"].includes(age);
}

export function isMidAge(age: string): boolean {
  return ["1-2yr"].includes(age);
}

export function isRecentDuration(value: string): boolean {
  return ["0-1mo", "1-3mo", "3-6mo"].includes(value);
}

export function isMidDuration(value: string): boolean {
  return ["12+mo"].includes(value);
}

export function isRecentAgeOrDuration(value: string): boolean {
  return isRecentAge(value) || isRecentDuration(value);
}

export function isMidAgeOrDuration(value: string): boolean {
  return isMidAge(value) || isMidDuration(value);
}

export function buildCollapsedSummary(d: IssueDetail | undefined): string | null {
  if (!d) return null;
  const parts: string[] = [];

  switch (d.issueType) {
    case "high-utilization": {
      if (d.utilizationDuration) {
        const opt = DURATION_OPTIONS.find(o => o.value === d.utilizationDuration);
        parts.push(`Duration: ${opt?.label ?? d.utilizationDuration}`);
      }
      if (d.utilizationLevel) {
        const opt = UTILIZATION_OPTIONS.find(o => o.value === d.utilizationLevel);
        parts.push(`Utilization: ${opt?.label ?? d.utilizationLevel}`);
      }
      if (d.cardScope) {
        const opt = CARD_SCOPE_OPTIONS.find(o => o.value === d.cardScope);
        parts.push(`Scope: ${opt?.label ?? d.cardScope}`);
      }
      if (d.balanceReportingAccuracy) {
        const opt = UTILIZATION_ACCURACY_OPTIONS.find(o => o.value === d.balanceReportingAccuracy);
        parts.push(`Accuracy: ${opt?.label?.toLowerCase() ?? d.balanceReportingAccuracy}`);
      }
      break;
    }
    case "not-mine": {
      if (d.notMineSubtype) {
        const opt = NOT_MINE_SUBTYPE_OPTIONS.find(o => o.value === d.notMineSubtype);
        parts.push(`Type: ${opt?.label ?? d.notMineSubtype}`);
      }
      if (d.noticedDuration) {
        const opt = DURATION_OPTIONS.find(o => o.value === d.noticedDuration);
        parts.push(`Noticed: ${opt?.label ?? d.noticedDuration}`);
      }
      if (d.stillShowing) {
        const opt = STILL_SHOWING_OPTIONS.find(o => o.value === d.stillShowing);
        parts.push(`Still showing: ${opt?.label?.toLowerCase() ?? d.stillShowing}`);
      }
      if (d.belongsToMeConfidence) {
        const opt = CONFIDENCE_OPTIONS.find(o => o.value === d.belongsToMeConfidence);
        parts.push(`Confidence: ${opt?.label?.toLowerCase() ?? d.belongsToMeConfidence}`);
      }
      break;
    }
    case "other-issue": {
      if (d.reportingIssueType) {
        const opt = REPORTING_ISSUE_TYPE_OPTIONS.find(o => o.value === d.reportingIssueType);
        parts.push(`Issue: ${opt?.label ?? d.reportingIssueType}`);
      }
      if (d.noticedDuration) {
        const opt = DURATION_OPTIONS.find(o => o.value === d.noticedDuration);
        parts.push(`Noticed: ${opt?.label ?? d.noticedDuration}`);
      }
      if (d.reportingIncorrectConfidence) {
        const opt = CONFIDENCE_OPTIONS.find(o => o.value === d.reportingIncorrectConfidence);
        parts.push(`Confidence: ${opt?.label?.toLowerCase() ?? d.reportingIncorrectConfidence}`);
      }
      break;
    }
    default: {
      if (d.age) {
        const opt = AGE_OPTIONS.find(o => o.value === d.age);
        parts.push(`Age: ${opt?.label ?? d.age}`);
      }
      if (d.status) {
        const opt = STATUS_OPTIONS.find(o => o.value === d.status);
        parts.push(`Status: ${opt?.label?.toLowerCase() ?? d.status}`);
      }
      if (d.reportAccuracy) {
        const opt = ACCURACY_OPTIONS.find(o => o.value === d.reportAccuracy);
        parts.push(`Accuracy: ${opt?.label?.toLowerCase() ?? d.reportAccuracy}`);
      }
      break;
    }
  }

  return parts.length > 0 ? parts.join(" • ") : null;
}

export interface SampleProfile {
  name: string;
  description: string;
  state: TriageState;
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    name: "Mortgage urgency",
    description: "Collections + high utilization + possible inaccuracies. Wants to buy a home ASAP",
    state: {
      goal: "mortgage",
      timeline: "asap",
      errorConfidence: "very-likely",
      selectedIssues: ["collections", "high-utilization", "incorrect-info"],
      issueDetails: {
        "collections": {
          issueType: "collections",
          age: "1-2yr",
          status: "unpaid",
          reportAccuracy: "inaccurate",
          amount: "2k-10k",
        },
        "high-utilization": {
          issueType: "high-utilization",
          utilizationDuration: "1-3mo",
          cardScope: "multiple-cards",
          balanceReportingAccuracy: "accurate",
          utilizationLevel: "75+",
          payingMinimumOnly: "yes",
        },
        "incorrect-info": {
          issueType: "incorrect-info",
          age: "0-6mo",
          reportAccuracy: "inaccurate",
        },
      },
      contact: {
        firstName: "Alex",
        lastName: "Johnson",
        email: "alex.demo@example.com",
        phone: "(555) 100-2000",
        preferredContact: "email",
        bestTime: "morning",
        consentMarketing: true,
        consentTerms: true,
      },
    },
  },
  {
    name: "Rental urgency",
    description: "Late payments + duplicate account. Needs to rent an apartment in 3-6 months",
    state: {
      goal: "rent",
      timeline: "3-6mo",
      errorConfidence: "maybe",
      selectedIssues: ["late-payments", "duplicates"],
      issueDetails: {
        "late-payments": {
          issueType: "late-payments",
          age: "0-6mo",
          reportAccuracy: "accurate",
        },
        "duplicates": {
          issueType: "duplicates",
          age: "1-2yr",
          reportAccuracy: "inaccurate",
        },
      },
      contact: {
        firstName: "Jordan",
        lastName: "Rivera",
        email: "jordan.demo@example.com",
        phone: "",
        preferredContact: "text",
        bestTime: "evening",
        consentMarketing: false,
        consentTerms: true,
      },
    },
  },
  {
    name: "General improvement",
    description: "High utilization only. Exploring general credit improvement",
    state: {
      goal: "general",
      timeline: "6-12mo",
      errorConfidence: "mostly-accurate",
      selectedIssues: ["high-utilization"],
      issueDetails: {
        "high-utilization": {
          issueType: "high-utilization",
          utilizationDuration: "6-12mo",
          balanceReportingAccuracy: "accurate",
          utilizationLevel: "50-75",
        },
      },
      contact: {
        firstName: "Taylor",
        lastName: "Chen",
        email: "taylor.demo@example.com",
        phone: "(555) 300-4000",
        preferredContact: "phone",
        bestTime: "afternoon",
        consentMarketing: true,
        consentTerms: true,
      },
    },
  },
];

export const FIRST_STEP_COPY = {
  utilization: {
    default: {
      title: "Reduce your highest credit card balance first",
      reason: "High utilization is one of the clearest areas to address first based on what you shared.",
    },
    high: {
      title: "Reduce your highest credit card balance first",
      reason: "Your reported utilization is elevated, so lowering the highest-balance card is likely the clearest first move.",
    },
  },
  discrepancy: {
    notMine: {
      title: "Document the account or item you do not recognize",
      reason: "Write down the reporting source, account name, and what looks unfamiliar so you can verify the details clearly.",
    },
    generic: {
      title: "Document the account or entry that looks most inconsistent",
      reason: "Start with the account you feel least confident about and note exactly what looks wrong in the reporting so you can verify the details clearly.",
    },
  },
  derogatory: {
    default: {
      title: "Start with any recent or still-open negative items on your report",
      reason: "These tend to carry more weight and are the most practical place to focus first.",
    },
  },
  fallback: {
    goal: {
      title: "Pull up your credit report and review the details for this item",
      reason: "Confirm the account status, balance, and reporting history so you know exactly what needs follow-up.",
    },
  },
};

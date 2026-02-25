export const COPY = {
  siteName: "The Credit Pros",
  toolName: "Credit Report Triage & Recovery Planner",

  landing: {
    headline: "See What's Hurting Your Credit Most — and What to Fix First",
    subhead:
      "Our free educational triage tool helps you understand your credit report, identify potential issues, and prioritize what to address first. No hard pull. No obligation.",
    cta: "Start My Free Triage",
    bullets: [
      "No credit pull required — completely safe to use",
      "Takes about 3–5 minutes to complete",
      "Get a personalized priority plan based on your inputs",
    ],
  },

  step1: {
    title: "What's Your Goal & Timeline?",
    subtitle: "Help us understand what you're working toward so we can prioritize accordingly.",
  },

  step2: {
    title: "What Issues Are on Your Report?",
    subtitle:
      "Select all that apply. Don't worry if you're not sure — you can mark items as uncertain in the next step.",
  },

  step3: {
    title: "Tell Us More About Each Issue",
    subtitle:
      "The more detail you provide, the more tailored your triage summary will be.",
  },

  step4: {
    title: "Your Triage Preview",
    subtitle:
      "Based on the information you entered, here's a high-level look at your situation.",
  },

  step5: {
    title: "Get Your Detailed Recovery Plan",
    subtitle:
      "Enter your information below to view your full personalized triage plan.",
  },

  step6: {
    title: "Your Credit Triage Summary",
    subtitle:
      "Based on the information you provided, here is your personalized priority plan.",
  },

  disclaimers: {
    educational:
      "This tool is for educational and informational purposes only. It is not legal advice, financial advice, or a guarantee of any outcome. Results are based solely on the information you entered and use general prioritization logic.",
    notLegalAdvice:
      "This is not legal advice. Consult a licensed attorney or credit counselor for advice specific to your situation.",
    noGuarantees:
      "This tool does not guarantee credit score increases, item removals, or specific timelines. Outcomes vary based on individual circumstances.",
    canAndCant: {
      title: "What This Tool Can and Can't Do",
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
  },

  consent: {
    marketing:
      "I agree to receive educational communications about credit repair options. I understand I can opt out at any time.",
    terms:
      "I understand this tool provides educational information only and does not constitute legal or financial advice.",
  },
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
  { value: "not-mine", label: "Accounts or information not mine", category: "error" },
  { value: "incorrect-info", label: "Incorrect balances/status", category: "error" },
  { value: "duplicates", label: "Duplicate accounts", category: "error" },
  { value: "aging-negatives", label: "Old negative items (may be aging off)", category: "aging" },
  { value: "other-issue", label: "Other reporting issue", category: "other" },
] as const;

export const AGE_OPTIONS = [
  { value: "0-6mo", label: "0–6 months" },
  { value: "6-12mo", label: "6–12 months" },
  { value: "1-2yr", label: "1–2 years" },
  { value: "2-4yr", label: "2–4 years" },
  { value: "4+yr", label: "4+ years" },
] as const;

export const STATUS_OPTIONS = [
  { value: "open", label: "Open / Active" },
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

export type IssueValue = typeof ISSUE_TYPES[number]["value"];

export interface IssueDetail {
  issueType: IssueValue;
  age: string;
  status: string;
  accuracy: string;
  amount?: string;
  utilization?: string;
  minimumOnly?: string;
}

export interface TriageState {
  goal: string;
  timeline: string;
  errorConfidence: string;
  selectedIssues: IssueValue[];
  issueDetails: Record<string, IssueDetail>;
  contact: {
    firstName: string;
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
      rent: 20,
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
    issueCountPressure: { "3-4": 8, "5+": 15 },
    criticalIssuePressure: {
      repossession: 10,
      bankruptcy: 12,
      "charge-offs": 8,
      collections: 6,
    } as Record<string, number>,
  },

  complexity: {
    base: 5,
    issueCountWeights: { 1: 5, 2: 10, "3-4": 20, "5+": 30 },
    issueTypeComplexity: {
      "late-payments": 6,
      collections: 10,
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
    } as Record<string, number>,
    errorConfidenceBoost: {
      "very-likely": 8,
      maybe: 5,
      "not-sure": 6,
      "mostly-accurate": 0,
    } as Record<string, number>,
    perIssueAccuracyBoost: {
      inaccurate: 4,
      "not-sure": 3,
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
      repossession: -6,
    } as Record<string, number>,
  },

  professionalReview: {
    blendWeights: {
      urgency: 0.35,
      complexity: 0.35,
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

export const DEROGATORY_ISSUE_TYPES = ["collections", "charge-offs", "repossession", "bankruptcy"];

export const ISSUES_WITH_AMOUNTS = ["collections", "charge-offs", "repossession", "bankruptcy"];

export interface SampleProfile {
  name: string;
  description: string;
  state: TriageState;
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    name: "Mortgage Urgency",
    description: "Collections + high utilization + possible inaccuracies — wants to buy a home ASAP",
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
          accuracy: "inaccurate",
          amount: "2k-10k",
        },
        "high-utilization": {
          issueType: "high-utilization",
          age: "0-6mo",
          status: "open",
          accuracy: "accurate",
          utilization: "75+",
          minimumOnly: "yes",
        },
        "incorrect-info": {
          issueType: "incorrect-info",
          age: "6-12mo",
          status: "open",
          accuracy: "inaccurate",
        },
      },
      contact: {
        firstName: "Alex",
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
    name: "Rental Urgency",
    description: "Late payments + duplicate account — needs to rent an apartment in 3–6 months",
    state: {
      goal: "rent",
      timeline: "3-6mo",
      errorConfidence: "maybe",
      selectedIssues: ["late-payments", "duplicates"],
      issueDetails: {
        "late-payments": {
          issueType: "late-payments",
          age: "6-12mo",
          status: "open",
          accuracy: "accurate",
        },
        "duplicates": {
          issueType: "duplicates",
          age: "1-2yr",
          status: "closed",
          accuracy: "inaccurate",
        },
      },
      contact: {
        firstName: "Jordan",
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
    name: "General Improvement",
    description: "High utilization only — exploring general credit improvement",
    state: {
      goal: "general",
      timeline: "6-12mo",
      errorConfidence: "mostly-accurate",
      selectedIssues: ["high-utilization"],
      issueDetails: {
        "high-utilization": {
          issueType: "high-utilization",
          age: "0-6mo",
          status: "open",
          accuracy: "accurate",
          utilization: "50-75",
          minimumOnly: "no",
        },
      },
      contact: {
        firstName: "Taylor",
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

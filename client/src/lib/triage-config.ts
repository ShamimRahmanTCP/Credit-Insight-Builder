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

export const ISSUE_WEIGHTS: Record<string, number> = {
  "late-payments": 15,
  "collections": 20,
  "charge-offs": 22,
  "repossession": 25,
  "bankruptcy": 30,
  "high-utilization": 12,
  "hard-inquiries": 5,
  "not-mine": 18,
  "incorrect-info": 16,
  "duplicates": 14,
  "aging-negatives": 8,
  "other-issue": 6,
};

export const AMOUNT_WEIGHTS: Record<string, number> = {
  "under-500": 5,
  "500-2k": 10,
  "2k-10k": 18,
  "10k+": 25,
};

export const AGE_WEIGHTS: Record<string, number> = {
  "0-6mo": 20,
  "6-12mo": 15,
  "1-2yr": 10,
  "2-4yr": 6,
  "4+yr": 3,
};

export const ISSUES_WITH_AMOUNTS = [
  "collections",
  "charge-offs",
  "repossession",
  "bankruptcy",
];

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

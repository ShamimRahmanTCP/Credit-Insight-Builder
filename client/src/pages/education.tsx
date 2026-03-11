import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CtaBanner from "@/components/cta-banner";
import { ArrowRight, ChevronDown, ChevronUp, BookOpen, AlertCircle, Scale, GraduationCap, ShieldAlert, Home, CreditCard } from "lucide-react";
import { Link } from "wouter";

const situationalGuides = [
  {
    icon: AlertCircle,
    title: "Dealing with Collections",
    description: "Collections can stay on your report for 7 years, but there are strategies to minimize their impact or get them removed.",
    content: [
      "Verify the debt is yours by requesting validation from the collector within 30 days of first contact.",
      "Check the statute of limitations — if expired, you may not be legally required to pay.",
      "Negotiate a 'pay-for-delete' agreement where the collector removes the item upon payment.",
      "If the debt isn't yours, follow up with all three credit bureaus to request verification and correction.",
      "Medical collections under $500 may not appear on newer scoring models.",
      "Even after paying, request the collector report it as 'paid in full' rather than 'settled'.",
    ],
  },
  {
    icon: CreditCard,
    title: "Late Payment Recovery",
    description: "A single late payment can drop your score 60-110 points. Here's how to recover.",
    content: [
      "Set up autopay immediately to prevent future late payments.",
      "If it's your first late payment, call the creditor and request a 'goodwill adjustment'.",
      "Write a goodwill letter explaining the circumstances and requesting removal.",
      "The impact of late payments diminishes over time — focus on consistent on-time payments going forward.",
      "If the late payment was reported in error, contact the credit bureau to request a correction.",
      "After 12 months of on-time payments, the negative impact starts to decrease significantly.",
    ],
  },
  {
    icon: Scale,
    title: "Handling Charge-Offs",
    description: "A charge-off means the creditor has written off your debt, but you still owe it. Here's what to do.",
    content: [
      "A charge-off doesn't mean you don't owe the debt — the creditor may still pursue payment.",
      "Negotiate with the original creditor before the debt is sold to a collector.",
      "Request a settlement for less than the full amount owed.",
      "Always get any agreement in writing before making payment.",
      "Ask if they will update the status to 'paid in full' or remove the tradeline entirely.",
      "Charge-offs remain on your report for 7 years from the date of first delinquency.",
    ],
  },
  {
    icon: GraduationCap,
    title: "Student Loan Credit Impact",
    description: "Student loans affect your credit in unique ways. Learn how to manage their impact.",
    content: [
      "Federal student loans offer income-driven repayment plans that keep you in good standing.",
      "Rehabilitation programs can remove the default status from your credit report.",
      "Consolidation can simplify payments but won't remove negative history.",
      "On-time student loan payments build positive payment history over time.",
      "Deferment and forbearance prevent late marks but interest may still accrue.",
      "Contact your servicer immediately if you're struggling — they have options before you default.",
    ],
  },
  {
    icon: Home,
    title: "Eviction on Your Record",
    description: "An eviction can make it hard to rent. Here's how to address it on your credit report.",
    content: [
      "Evictions themselves don't appear on credit reports, but related collections do.",
      "Unpaid rent sent to collections will show up and impact your score.",
      "Negotiate with your former landlord to settle the debt and remove the collection.",
      "Some landlords use tenant screening services separate from credit bureaus.",
      "If the eviction was wrongful, gather documentation and follow up with screening services to request correction.",
      "Time heals — most negative items drop off after 7 years.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Identity Theft Recovery",
    description: "If you're a victim of identity theft, act fast to protect your credit.",
    content: [
      "Place a fraud alert on your credit report immediately — one bureau will notify the others.",
      "File a report at IdentityTheft.gov and get a personalized recovery plan.",
      "File a police report for documentation.",
      "Report all fraudulent accounts to each credit bureau using your identity theft report and request removal.",
      "Consider a credit freeze to prevent new accounts from being opened.",
      "Review all three credit reports carefully for accounts you don't recognize.",
      "Monitor your credit regularly for at least a year after the incident.",
    ],
  },
];

const processGuides = [
  {
    title: "How Credit Scores Are Calculated",
    items: [
      { label: "Payment History", pct: 35, desc: "Your track record of paying bills on time." },
      { label: "Amounts Owed", pct: 30, desc: "How much of your available credit you're using." },
      { label: "Length of History", pct: 15, desc: "How long you've had credit accounts." },
      { label: "Credit Mix", pct: 10, desc: "Variety of credit types (cards, loans, mortgage)." },
      { label: "New Credit", pct: 10, desc: "Recent credit inquiries and new accounts." },
    ],
  },
  {
    title: "The Credit Dispute Process",
    steps: [
      "Pull your credit reports from all three bureaus at AnnualCreditReport.com.",
      "Review each report carefully and identify errors or inaccuracies.",
      "Gather supporting documentation (receipts, statements, correspondence).",
      "File disputes online, by mail, or by phone with each bureau.",
      "The bureau has 30 days to investigate and respond.",
      "If the item is verified, you can escalate or add a consumer statement.",
      "If removed, check that it's removed from all three bureaus.",
    ],
  },
];

function AccordionItem({ guide, index }: { guide: typeof situationalGuides[0]; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="border border-border" data-testid={`card-guide-${index}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-6 flex items-start gap-4 text-left"
        data-testid={`button-guide-toggle-${index}`}
      >
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <guide.icon className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-foreground">{guide.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{guide.description}</p>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
        ) : (
          <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
        )}
      </button>
      {open && (
        <CardContent className="px-6 pb-6 pt-0">
          <div className="pl-16 space-y-3">
            {guide.content.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-primary">{i + 1}</span>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">{item}</p>
              </div>
            ))}
            <Link href="/contact">
              <Button variant="outline" className="mt-4 text-primary border-primary/30 hover:bg-primary/5" data-testid={`button-guide-cta-${index}`}>
                Get Expert Help <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function Education() {
  return (
    <div className="min-h-screen flex flex-col" data-testid="page-education">
      <Navbar />

      <section className="bg-gradient-to-br from-secondary to-[hsl(206,67%,24%)] py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 mb-4">
            <BookOpen className="h-4 w-4 text-primary" />
            <span className="text-sm text-white/90 font-medium">Education Center</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-education-title">
            Credit Repair Knowledge Base
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Expert guides for every credit situation. Learn proven strategies to improve your score.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-background">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-6">Credit Situations & Solutions</h2>
          <div className="space-y-4">
            {situationalGuides.map((guide, i) => (
              <AccordionItem key={i} guide={guide} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-8">Understanding Credit</h2>

          <div className="space-y-8">
            <Card className="border border-border bg-white" data-testid="card-score-factors">
              <CardContent className="p-8">
                <h3 className="text-xl font-bold text-foreground mb-6">{processGuides[0].title}</h3>
                <div className="space-y-4">
                  {processGuides[0].items!.map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-foreground">{item.label}</span>
                        <span className="text-sm font-bold text-primary">{item.pct}%</span>
                      </div>
                      <div className="w-full h-3 bg-muted rounded-full overflow-hidden mb-1">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-700"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border bg-white" data-testid="card-dispute-process">
              <CardContent className="p-8">
                <h3 className="text-xl font-bold text-foreground mb-6">{processGuides[1].title}</h3>
                <div className="space-y-4">
                  {processGuides[1].steps!.map((step, i) => (
                    <div key={i} className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                        {i + 1}
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <CtaBanner />
      <Footer />
    </div>
  );
}

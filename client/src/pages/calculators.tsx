import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CtaBanner from "@/components/cta-banner";
import { TrendingUp, Calculator, BookOpen, ArrowRight, CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";
import { Link } from "wouter";

function getScoreColor(score: number) {
  if (score >= 740) return "text-green-600";
  if (score >= 670) return "text-yellow-600";
  if (score >= 580) return "text-orange-500";
  return "text-red-500";
}

function getScoreLabel(score: number) {
  if (score >= 800) return "Exceptional";
  if (score >= 740) return "Very Good";
  if (score >= 670) return "Good";
  if (score >= 580) return "Fair";
  return "Poor";
}

function getUtilColor(pct: number) {
  if (pct <= 10) return "bg-green-500";
  if (pct <= 30) return "bg-green-400";
  if (pct <= 50) return "bg-yellow-500";
  if (pct <= 75) return "bg-orange-500";
  return "bg-red-500";
}

function CreditScoreSimulator() {
  const [baseScore, setBaseScore] = useState(620);
  const [payOnTime, setPayOnTime] = useState(0);
  const [payDownDebt, setPayDownDebt] = useState(0);
  const [removeNegative, setRemoveNegative] = useState(0);
  const [newCredit, setNewCredit] = useState(0);

  const projected = Math.min(
    850,
    Math.max(300, baseScore + payOnTime * 5 + payDownDebt * 3 + removeNegative * 15 - newCredit * 5)
  );
  const change = projected - baseScore;

  return (
    <div className="space-y-8" data-testid="tool-score-simulator">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Current Credit Score: <span className={`font-bold ${getScoreColor(baseScore)}`}>{baseScore}</span>
            </label>
            <Slider
              value={[baseScore]}
              onValueChange={(v) => setBaseScore(v[0])}
              min={300}
              max={850}
              step={10}
              data-testid="slider-base-score"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>300</span><span>850</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Months of on-time payments: <span className="font-bold text-primary">{payOnTime}</span>
            </label>
            <Slider value={[payOnTime]} onValueChange={(v) => setPayOnTime(v[0])} min={0} max={12} step={1} data-testid="slider-on-time" />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Credit cards paid down (count): <span className="font-bold text-primary">{payDownDebt}</span>
            </label>
            <Slider value={[payDownDebt]} onValueChange={(v) => setPayDownDebt(v[0])} min={0} max={10} step={1} data-testid="slider-pay-down" />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Negative items removed: <span className="font-bold text-primary">{removeNegative}</span>
            </label>
            <Slider value={[removeNegative]} onValueChange={(v) => setRemoveNegative(v[0])} min={0} max={10} step={1} data-testid="slider-negative" />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              New credit applications: <span className="font-bold text-primary">{newCredit}</span>
            </label>
            <Slider value={[newCredit]} onValueChange={(v) => setNewCredit(v[0])} min={0} max={5} step={1} data-testid="slider-new-credit" />
          </div>
        </div>

        <Card className="border border-border bg-gradient-to-br from-secondary to-[hsl(206,67%,24%)] text-white">
          <CardContent className="p-8 flex flex-col items-center justify-center h-full text-center">
            <p className="text-white/70 text-sm mb-2">Projected Score</p>
            <div className="text-6xl font-bold mb-2" data-testid="text-projected-score">{projected}</div>
            <div className={`text-lg font-medium mb-4 ${projected >= 670 ? "text-green-300" : "text-orange-300"}`}>
              {getScoreLabel(projected)}
            </div>
            <div className={`text-2xl font-bold ${change >= 0 ? "text-green-300" : "text-red-300"}`} data-testid="text-score-change">
              {change >= 0 ? "+" : ""}{change} points
            </div>
            <p className="text-white/60 text-xs mt-4">*Estimated projection based on typical outcomes</p>
            <Link href="/contact">
              <Button className="mt-6 bg-primary hover:bg-primary/90 text-white font-semibold" data-testid="button-simulator-cta">
                Get Expert Help <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function UtilizationCalculator() {
  const [totalLimit, setTotalLimit] = useState(10000);
  const [totalBalance, setTotalBalance] = useState(3000);

  const utilization = totalLimit > 0 ? Math.round((totalBalance / totalLimit) * 100) : 0;

  const tips = utilization <= 10
    ? { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", msg: "Excellent! Your utilization is optimal for the best credit score impact." }
    : utilization <= 30
    ? { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", msg: "Good range. You're within the recommended utilization threshold." }
    : utilization <= 50
    ? { icon: AlertTriangle, color: "text-yellow-600", bg: "bg-yellow-50", msg: "Your utilization is getting high. Try to pay down balances to under 30%." }
    : { icon: XCircle, color: "text-red-600", bg: "bg-red-50", msg: "High utilization is hurting your score. Focus on paying down balances." };

  const targetBalance = Math.round(totalLimit * 0.3);
  const payDown = Math.max(0, totalBalance - targetBalance);

  return (
    <div className="space-y-8" data-testid="tool-utilization-calc">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Total Credit Limit: <span className="font-bold text-primary">${totalLimit.toLocaleString()}</span>
            </label>
            <Slider
              value={[totalLimit]}
              onValueChange={(v) => setTotalLimit(v[0])}
              min={500}
              max={100000}
              step={500}
              data-testid="slider-total-limit"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Total Balance: <span className="font-bold text-primary">${totalBalance.toLocaleString()}</span>
            </label>
            <Slider
              value={[totalBalance]}
              onValueChange={(v) => setTotalBalance(v[0])}
              min={0}
              max={totalLimit}
              step={100}
              data-testid="slider-total-balance"
            />
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border border-border">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-2">Your Credit Utilization</p>
              <div className="text-5xl font-bold text-foreground mb-3" data-testid="text-utilization-pct">{utilization}%</div>
              <div className="w-full h-4 bg-muted rounded-full overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getUtilColor(utilization)}`}
                  style={{ width: `${Math.min(utilization, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span><span>30% ideal</span><span>100%</span>
              </div>
            </CardContent>
          </Card>

          <div className={`flex gap-3 p-4 rounded-lg ${tips.bg}`}>
            <tips.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${tips.color}`} />
            <div>
              <p className={`text-sm font-medium ${tips.color}`}>{tips.msg}</p>
              {payDown > 0 && (
                <p className="text-sm text-muted-foreground mt-1">
                  Pay down <strong>${payDown.toLocaleString()}</strong> to reach the recommended 30% threshold.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center pt-4">
        <Link href="/contact">
          <Button className="bg-primary hover:bg-primary/90 text-white font-semibold px-8" data-testid="button-util-cta">
            Get Personalized Credit Advice <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

const reportSections = [
  {
    title: "Personal Information",
    icon: "user",
    description: "Your name, addresses, Social Security number, and employment history.",
    impact: "No direct impact on score",
    tips: [
      "Review for accuracy — wrong info can indicate identity theft",
      "Follow up on any incorrect addresses or name variations",
      "Check employer information for accuracy",
    ],
  },
  {
    title: "Credit Accounts (Tradelines)",
    icon: "credit-card",
    description: "All your credit cards, loans, mortgages, and other credit accounts.",
    impact: "Major impact on score (35% payment history + 30% amounts owed)",
    tips: [
      "Verify all accounts belong to you",
      "Check that payment history is accurately reported",
      "Look for accounts showing incorrect balances or limits",
      "Follow up on any accounts you don't recognize",
    ],
  },
  {
    title: "Public Records",
    icon: "file",
    description: "Bankruptcies, tax liens, and civil judgments.",
    impact: "Severe negative impact — can lower score 100+ points",
    tips: [
      "Verify dates are accurate — items should fall off after 7-10 years",
      "Paid tax liens may be removable",
      "Check that dismissed bankruptcies aren't still showing",
    ],
  },
  {
    title: "Credit Inquiries",
    icon: "search",
    description: "Hard and soft inquiries from when you or others check your credit.",
    impact: "Minor impact — each hard inquiry can lower score 5-10 points",
    tips: [
      "Hard inquiries stay for 2 years but only affect score for 1 year",
      "Multiple inquiries for same loan type within 14-45 days count as one",
      "Follow up on any unauthorized hard inquiries",
    ],
  },
  {
    title: "Collections",
    icon: "alert",
    description: "Debts that have been sent to collection agencies.",
    impact: "Significant negative impact — even small amounts hurt your score",
    tips: [
      "Verify the debt is actually yours",
      "Check the statute of limitations in your state",
      "Paid collections may still show — request deletion upon payment",
      "Medical collections under $500 may not appear on newer models",
    ],
  },
];

function CreditReportExplainer() {
  const [activeSection, setActiveSection] = useState(0);
  const current = reportSections[activeSection];

  return (
    <div className="space-y-6" data-testid="tool-report-explainer">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-2">
          {reportSections.map((section, i) => (
            <button
              key={i}
              onClick={() => setActiveSection(i)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
                activeSection === i
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-muted/50 text-foreground/70 hover:bg-muted border border-transparent"
              }`}
              data-testid={`button-section-${i}`}
            >
              {section.title}
            </button>
          ))}
        </div>

        <div className="md:col-span-2">
          <Card className="border border-border">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">{current.title}</h3>
              <p className="text-muted-foreground mb-4">{current.description}</p>

              <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-lg mb-6">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-foreground">{current.impact}</p>
              </div>

              <h4 className="font-semibold text-foreground mb-3">What to Look For:</h4>
              <ul className="space-y-3">
                {current.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground/80">{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="text-center pt-4">
        <Link href="/contact">
          <Button className="bg-primary hover:bg-primary/90 text-white font-semibold px-8" data-testid="button-explainer-cta">
            Get Your Report Analyzed by Experts <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function Calculators() {
  return (
    <div className="min-h-screen flex flex-col" data-testid="page-calculators">
      <Navbar />

      <section className="bg-gradient-to-br from-secondary to-[hsl(206,67%,24%)] py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-calculators-title">
            Free Credit Tools
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Interactive tools to help you understand, simulate, and improve your credit score.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs defaultValue="simulator" className="space-y-8">
            <TabsList className="grid grid-cols-3 max-w-lg mx-auto">
              <TabsTrigger value="simulator" className="gap-2" data-testid="tab-simulator">
                <TrendingUp className="h-4 w-4" /> Simulator
              </TabsTrigger>
              <TabsTrigger value="utilization" className="gap-2" data-testid="tab-utilization">
                <Calculator className="h-4 w-4" /> Utilization
              </TabsTrigger>
              <TabsTrigger value="explainer" className="gap-2" data-testid="tab-explainer">
                <BookOpen className="h-4 w-4" /> Report Guide
              </TabsTrigger>
            </TabsList>

            <TabsContent value="simulator">
              <CreditScoreSimulator />
            </TabsContent>
            <TabsContent value="utilization">
              <UtilizationCalculator />
            </TabsContent>
            <TabsContent value="explainer">
              <CreditReportExplainer />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <CtaBanner />
      <Footer />
    </div>
  );
}

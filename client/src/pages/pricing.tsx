import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { CheckCircle2, ArrowRight, Star } from "lucide-react";
import { Link } from "wouter";

const plans = [
  {
    name: "Basic",
    price: 69,
    description: "Essential credit repair for those just getting started.",
    features: [
      "Credit report analysis (all 3 bureaus)",
      "Up to 5 follow-ups per month",
      "Monthly credit score updates",
      "Email support",
      "Basic credit education resources",
    ],
    popular: false,
    cta: "Get Started",
  },
  {
    name: "Professional",
    price: 119,
    description: "Our most popular plan for comprehensive credit repair.",
    features: [
      "Everything in Basic, plus:",
      "Unlimited follow-ups per month",
      "Bi-weekly credit score updates",
      "Priority phone & email support",
      "Creditor intervention letters",
      "Cease & desist letters",
      "Identity theft protection",
      "Credit building strategies",
    ],
    popular: true,
    cta: "Get Started",
  },
  {
    name: "Premium",
    price: 149,
    description: "Maximum results with dedicated expert attention.",
    features: [
      "Everything in Professional, plus:",
      "Dedicated credit specialist",
      "Weekly score updates",
      "Expedited follow-up processing",
      "Goodwill letter campaigns",
      "Debt validation services",
      "Real-time progress dashboard",
      "Financial planning consultation",
      "Money-back guarantee",
    ],
    popular: false,
    cta: "Get Started",
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen flex flex-col" data-testid="page-pricing">
      <Navbar />

      <section className="bg-gradient-to-br from-secondary to-[hsl(206,67%,24%)] py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-pricing-title">
            Choose Your Credit Repair Plan
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Transparent pricing with no hidden fees. Cancel anytime.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <Card
                key={i}
                className={`border relative ${
                  plan.popular
                    ? "border-primary shadow-lg shadow-primary/10 scale-105"
                    : "border-border"
                }`}
                data-testid={`card-plan-${plan.name.toLowerCase()}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1">
                      <Star className="h-3 w-3 fill-white" /> Most Popular
                    </span>
                  </div>
                )}
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold text-foreground mb-1">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-foreground">${plan.price}</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground/80">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link href="/contact">
                    <Button
                      className={`w-full font-semibold ${
                        plan.popular
                          ? "bg-primary hover:bg-primary/90 text-white"
                          : "bg-secondary hover:bg-secondary/90 text-white"
                      }`}
                      data-testid={`button-plan-${plan.name.toLowerCase()}`}
                    >
                      {plan.cta} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground text-sm">
              All plans include a free initial consultation. No long-term contracts. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { q: "How long does credit repair take?", a: "Most clients see improvements within 45-90 days. Full results typically take 3-6 months depending on your situation." },
              { q: "Will this hurt my credit score?", a: "No. Following up on items on your credit report does not negatively affect your score. Successful corrections will improve it." },
              { q: "What if items aren't removed?", a: "Our Premium plan includes a money-back guarantee. We work continuously until we've exhausted all available follow-up options." },
              { q: "Can I cancel anytime?", a: "Yes. All plans are month-to-month with no long-term contracts or cancellation fees." },
            ].map((faq, i) => (
              <Card key={i} className="border border-border" data-testid={`card-faq-${i}`}>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-2">{faq.q}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

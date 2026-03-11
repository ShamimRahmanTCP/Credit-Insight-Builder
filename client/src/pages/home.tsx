import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CtaBanner from "@/components/cta-banner";
import {
  ArrowRight,
  Shield,
  TrendingUp,
  Users,
  CheckCircle2,
  Star,
  FileText,
  Calculator,
  BookOpen,
} from "lucide-react";

const stats = [
  { value: "100K+", label: "Clients Helped" },
  { value: "40+", label: "Points Avg. Increase" },
  { value: "A+", label: "BBB Rating" },
  { value: "19+", label: "Years Experience" },
];

const features = [
  {
    icon: FileText,
    title: "Credit Report Analysis",
    description: "We analyze all three credit reports to identify errors, inaccuracies, and items that may warrant closer review.",
  },
  {
    icon: Shield,
    title: "Expert review & follow-up",
    description: "Our team reviews your reports and follows up with credit bureaus and creditors on your behalf using proven strategies.",
  },
  {
    icon: TrendingUp,
    title: "Score Monitoring",
    description: "Track your credit score improvements in real-time with our monitoring dashboard.",
  },
];

const testimonials = [
  {
    name: "Sarah M.",
    score: "583 to 721",
    text: "The Credit Pros helped me remove 12 negative items from my report. I was able to buy my first home!",
    stars: 5,
  },
  {
    name: "James R.",
    score: "510 to 685",
    text: "After bankruptcy, I thought my credit was done. They helped me rebuild and now I have excellent credit.",
    stars: 5,
  },
  {
    name: "Maria L.",
    score: "620 to 740",
    text: "Professional, responsive, and effective. My score jumped 120 points in just 6 months.",
    stars: 5,
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" data-testid="page-home">
      <Navbar />

      <section className="relative bg-gradient-to-br from-secondary via-secondary to-[hsl(206,67%,24%)] py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-primary rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 mb-6">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm text-white/90 font-medium">Trusted Credit Repair Since 2004</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6" data-testid="text-hero-title">
              Take Control of Your
              <span className="text-primary block">Credit Score</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl leading-relaxed" data-testid="text-hero-subtitle">
              Expert credit repair services that have helped over 100,000 people improve their credit scores. Get personalized solutions backed by 19+ years of experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 py-6 text-lg w-full sm:w-auto"
                  data-testid="button-hero-get-started"
                >
                  Get Your Free Consultation <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/calculators">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 py-6 text-lg w-full sm:w-auto"
                  data-testid="button-hero-tools"
                >
                  Try Free Credit Tools
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-8 border-b border-border" data-testid="section-stats">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, "-")}`}>
                <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30" data-testid="section-features">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">How We Repair Your Credit</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Our proven 3-step process has helped thousands achieve their credit goals.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <Card key={i} className="border border-border bg-white hover:shadow-lg transition-shadow" data-testid={`card-feature-${i}`}>
                <CardContent className="p-8">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white" data-testid="section-tools-preview">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Free Credit Tools</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Use our interactive tools to understand and improve your credit.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: TrendingUp, title: "Credit Score Simulator", desc: "See how financial actions could impact your score" },
              { icon: Calculator, title: "Utilization Calculator", desc: "Optimize your credit card usage for the best score" },
              { icon: BookOpen, title: "Credit Report Explainer", desc: "Understand every section of your credit report" },
            ].map((tool, i) => (
              <Link key={i} href="/calculators">
                <Card className="border border-border bg-white hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer h-full" data-testid={`card-tool-preview-${i}`}>
                  <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-5">
                      <tool.icon className="h-8 w-8 text-secondary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{tool.title}</h3>
                    <p className="text-muted-foreground text-sm">{tool.desc}</p>
                    <span className="inline-flex items-center text-primary text-sm font-medium mt-4">
                      Try it free <ArrowRight className="ml-1 h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30" data-testid="section-testimonials">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Real Results, Real People</h2>
            <p className="text-muted-foreground text-lg">See what our clients say about their credit transformation.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <Card key={i} className="border border-border bg-white" data-testid={`card-testimonial-${i}`}>
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.stars }).map((_, j) => (
                      <Star key={j} className="h-5 w-5 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-foreground mb-4 leading-relaxed">"{t.text}"</p>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <span className="font-semibold text-foreground">{t.name}</span>
                    <span className="text-sm text-primary font-medium">{t.score}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white" data-testid="section-process">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Simple 3-Step Process</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Free Consultation", desc: "Share your credit goals and we'll analyze your situation at no cost." },
              { step: "2", title: "Custom Action Plan", desc: "We create a personalized strategy to address negative items on your report." },
              { step: "3", title: "Watch Your Score Rise", desc: "Our experts work on your behalf while you track your progress in real-time." },
            ].map((s, i) => (
              <div key={i} className="text-center" data-testid={`step-${i}`}>
                <div className="w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold flex items-center justify-center mx-auto mb-5">
                  {s.step}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{s.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
      <Footer />
    </div>
  );
}

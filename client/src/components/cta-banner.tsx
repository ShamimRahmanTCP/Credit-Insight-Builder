import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function CtaBanner() {
  return (
    <section className="bg-secondary py-16" data-testid="cta-banner">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Ready to Take Control of Your Credit?
        </h2>
        <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
          Join thousands who have improved their credit scores with expert guidance. Start your journey to better credit today.
        </p>
        <Link href="/contact">
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 py-6 text-lg"
            data-testid="button-cta-get-started"
          >
            Get Your Free Consultation <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

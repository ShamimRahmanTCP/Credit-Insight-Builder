import { Link } from "wouter";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-secondary text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">The Credit Pros</span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              Trusted by thousands to repair credit and build a better financial future.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-primary">Services</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link href="/pricing" className="hover:text-white transition-colors">Credit Repair Plans</Link></li>
              <li><Link href="/calculators" className="hover:text-white transition-colors">Credit Tools</Link></li>
              <li><Link href="/education" className="hover:text-white transition-colors">Education Center</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-primary">Resources</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link href="/education" className="hover:text-white transition-colors">Credit Report Guide</Link></li>
              <li><Link href="/education" className="hover:text-white transition-colors">Follow-up process</Link></li>
              <li><Link href="/education" className="hover:text-white transition-colors">Credit Building Tips</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-primary">Contact</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>Call: (800) 411-3050</li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Get Started Today</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-8 text-center text-sm text-white/50">
          <p>&copy; {new Date().getFullYear()} The Credit Pros. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

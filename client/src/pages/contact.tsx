import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { ArrowRight, ArrowLeft, CheckCircle2, Shield, Phone, Mail } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const steps = [
  { label: "Your Info", description: "Basic contact details" },
  { label: "Credit Profile", description: "Tell us about your credit" },
  { label: "Confirmation", description: "Review & submit" },
];

export default function Contact() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    creditScore: "",
    creditGoal: "",
  });

  const mutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/leads", form);
    },
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: () => {
      toast({
        title: "Something went wrong",
        description: "Please try again or call us at (800) 411-3050.",
        variant: "destructive",
      });
    },
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const canProceedStep0 = form.firstName && form.lastName && form.email && form.phone;
  const canProceedStep1 = form.creditScore && form.creditGoal;

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col" data-testid="page-contact-success">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-success-title">Thank You!</h2>
            <p className="text-muted-foreground mb-6">
              Your free consultation request has been submitted. A credit specialist will contact you within 24 hours to discuss your personalized credit repair plan.
            </p>
            <p className="text-sm text-muted-foreground">
              Need immediate help? Call us at <strong className="text-primary">(800) 411-3050</strong>
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" data-testid="page-contact">
      <Navbar />

      <section className="bg-gradient-to-br from-secondary to-[hsl(206,67%,24%)] py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-contact-title">
            Get Your Free Credit Consultation
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Take the first step toward better credit. Our experts will create a personalized plan for you.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-background">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                      i <= step
                        ? "bg-primary text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i < step ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                  </div>
                  <span className="text-xs text-muted-foreground mt-1 hidden sm:block">{s.label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-16 sm:w-24 h-0.5 mx-2 ${i < step ? "bg-primary" : "bg-muted"}`} />
                )}
              </div>
            ))}
          </div>

          <Card className="border border-border">
            <CardContent className="p-8">
              {step === 0 && (
                <div className="space-y-5" data-testid="form-step-0">
                  <h3 className="text-xl font-bold text-foreground mb-1">Tell Us About You</h3>
                  <p className="text-sm text-muted-foreground mb-4">We'll use this to reach out with your personalized plan.</p>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={form.firstName}
                        onChange={(e) => updateField("firstName", e.target.value)}
                        placeholder="John"
                        data-testid="input-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={form.lastName}
                        onChange={(e) => updateField("lastName", e.target.value)}
                        placeholder="Doe"
                        data-testid="input-last-name"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="john@example.com"
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="(555) 123-4567"
                      data-testid="input-phone"
                    />
                  </div>

                  <Button
                    onClick={() => setStep(1)}
                    disabled={!canProceedStep0}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-semibold"
                    data-testid="button-next-step-1"
                  >
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5" data-testid="form-step-1">
                  <h3 className="text-xl font-bold text-foreground mb-1">Your Credit Profile</h3>
                  <p className="text-sm text-muted-foreground mb-4">This helps us match you with the right plan.</p>

                  <div>
                    <Label>Estimated Credit Score</Label>
                    <Select value={form.creditScore} onValueChange={(v) => updateField("creditScore", v)}>
                      <SelectTrigger data-testid="select-credit-score">
                        <SelectValue placeholder="Select your score range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="below-500">Below 500</SelectItem>
                        <SelectItem value="500-579">500 - 579</SelectItem>
                        <SelectItem value="580-669">580 - 669</SelectItem>
                        <SelectItem value="670-739">670 - 739</SelectItem>
                        <SelectItem value="740-799">740 - 799</SelectItem>
                        <SelectItem value="800+">800+</SelectItem>
                        <SelectItem value="unknown">I don't know</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>What's Your Primary Goal?</Label>
                    <Select value={form.creditGoal} onValueChange={(v) => updateField("creditGoal", v)}>
                      <SelectTrigger data-testid="select-credit-goal">
                        <SelectValue placeholder="Select your goal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="buy-home">Buy a Home</SelectItem>
                        <SelectItem value="buy-car">Buy a Car</SelectItem>
                        <SelectItem value="lower-rates">Lower Interest Rates</SelectItem>
                        <SelectItem value="remove-negatives">Remove Negative Items</SelectItem>
                        <SelectItem value="build-credit">Build Credit from Scratch</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setStep(0)}
                      className="flex-1"
                      data-testid="button-back-step-0"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button
                      onClick={() => setStep(2)}
                      disabled={!canProceedStep1}
                      className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold"
                      data-testid="button-next-step-2"
                    >
                      Continue <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5" data-testid="form-step-2">
                  <h3 className="text-xl font-bold text-foreground mb-1">Review Your Information</h3>
                  <p className="text-sm text-muted-foreground mb-4">Make sure everything looks correct before submitting.</p>

                  <div className="bg-muted/50 rounded-lg p-6 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Name</span>
                      <span className="text-sm font-medium" data-testid="text-review-name">{form.firstName} {form.lastName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Email</span>
                      <span className="text-sm font-medium" data-testid="text-review-email">{form.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Phone</span>
                      <span className="text-sm font-medium" data-testid="text-review-phone">{form.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Credit Score</span>
                      <span className="text-sm font-medium" data-testid="text-review-score">{form.creditScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Goal</span>
                      <span className="text-sm font-medium" data-testid="text-review-goal">{form.creditGoal}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg">
                    <Shield className="h-5 w-5 text-primary flex-shrink-0" />
                    <p className="text-xs text-muted-foreground">Your information is secure and will never be shared with third parties.</p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="flex-1"
                      data-testid="button-back-step-1"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button
                      onClick={() => mutation.mutate()}
                      disabled={mutation.isPending}
                      className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold"
                      data-testid="button-submit-lead"
                    >
                      {mutation.isPending ? "Submitting..." : "Submit Free Consultation"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
              <Phone className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Call Us</p>
                <p className="text-sm text-muted-foreground">(800) 411-3050</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
              <Mail className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Email Us</p>
                <p className="text-sm text-muted-foreground">support@thecreditpros.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

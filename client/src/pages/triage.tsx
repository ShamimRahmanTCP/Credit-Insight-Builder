import { useState, useCallback, useEffect, useRef } from "react";
import logoPath from "@assets/image_1771997596108.png";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import {
  Shield as ShieldIcon,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Target,
  Clock,
  Zap,
  Users,
  RotateCcw,
  Info,
  ChevronDown,
  ChevronUp,
  Phone,
  XCircle,
  FileText,
  Check,
  Star,
} from "lucide-react";
import {
  COPY,
  GOALS,
  TIMELINES,
  ERROR_CONFIDENCE,
  ISSUE_TYPES,
  ISSUE_TOOLTIPS,
  AGE_OPTIONS,
  STATUS_OPTIONS,
  ACCURACY_OPTIONS,
  AMOUNT_OPTIONS,
  UTILIZATION_OPTIONS,
  MINIMUM_PAYMENT_OPTIONS,
  ISSUES_WITH_AMOUNTS,
  INITIAL_STATE,
  DURATION_OPTIONS,
  CARD_SCOPE_OPTIONS,
  UTILIZATION_ACCURACY_OPTIONS,
  NOT_MINE_SUBTYPE_OPTIONS,
  STILL_SHOWING_OPTIONS,
  CONFIDENCE_OPTIONS,
  REPORTING_ISSUE_TYPE_OPTIONS,
  FIELD_LABELS,
  FIELD_HELPERS,
  TOOLTIP_TEXT,
  PREVIEW_DISPLAY_MAPPING,
  PLACEHOLDERS,
  buildCollapsedSummary,
  type TriageState,
  type IssueDetail,
  type IssueValue,
  type UtilizationIssueDetail,
  type NotMineIssueDetail,
  type OtherIssueIssueDetail,
  type GenericIssueDetail,
  type StandardReportAccuracy,
  type ConfidenceLevel,
  type StillShowing,
} from "@/lib/triage-config";

import { computeTriageResults, type TriageResult, type PriorityItem } from "@/lib/triage-scoring";
import { buildNarrativeAndPlan, buildInputsRecap } from "@/lib/triage-narrative";

function SavedIndicator({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-green-600 animate-fade-in" data-testid="text-saved">
      <Check className="h-3 w-3" /> {COPY.savedIndicator}
    </span>
  );
}

function useSavedIndicator() {
  const [show, setShow] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const trigger = useCallback(() => {
    setShow(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShow(false), 1500);
  }, []);

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  return { show, trigger };
}

function ProgressBar({ currentStep }: { currentStep: number }) {
  const inputLabels = ["Goal", "Issues", "Details"];
  // For input band: clamp so steps 4+ show all input steps complete
  const inputActiveStep = Math.min(currentStep, inputLabels.length + 1);
  const reassuranceMap: Record<number, string> = {
    1: COPY.reassurance.step1,
    2: COPY.reassurance.step2,
    3: COPY.reassurance.step3,
  };
  const reassurance = reassuranceMap[currentStep] ?? null;

  return (
    <div className="w-full max-w-2xl mx-auto mb-4" data-testid="progress-bar">

      {/* 1. Reward block — input steps only */}
      {currentStep <= 3 && (
        <>
          <p className="text-base font-semibold text-foreground mb-1" data-testid="text-reward-line">
            Complete these 3 steps to get your <strong>free action plan</strong>
          </p>
          <p className="text-sm font-normal text-foreground mb-6" data-testid="text-reward-supporting">
            Prioritized steps. Potential quick wins. See what to focus on next.
          </p>
        </>
      )}

      {/* 2. 3-step progress tracker */}
      <div className="flex items-start mb-1">
        {inputLabels.flatMap((label, i) => {
          const pos = i + 1;
          const isComplete = inputActiveStep > pos;
          const isCurrent = inputActiveStep === pos;
          const nodes = [
            <div key={`step-${i}`} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  isComplete
                    ? "bg-primary text-white"
                    : isCurrent
                    ? "bg-primary text-white ring-4 ring-primary/20"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {isComplete ? <CheckCircle2 className="h-4 w-4" /> : pos}
              </div>
              <span className="text-[10px] text-muted-foreground mt-1 hidden sm:block">{label}</span>
            </div>,
          ];
          if (i < inputLabels.length - 1) {
            nodes.push(
              <div key={`line-${i}`} className="flex-1 mt-4 h-0.5 bg-muted overflow-hidden mx-2">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: isComplete ? "100%" : "0%" }}
                />
              </div>
            );
          }
          return nodes;
        })}
      </div>

      {/* 3. Meta row: time (step 1 only) + reassurance */}
      <div className="flex items-center justify-between mt-2">
        {currentStep === 1 ? (
          <span className="text-xs text-muted-foreground" data-testid="text-estimated-time">
            {COPY.estimatedTime}
          </span>
        ) : (
          <span />
        )}
        {reassurance && (
          <span className="text-xs text-muted-foreground italic" data-testid="text-reassurance">
            {reassurance}
          </span>
        )}
      </div>
    </div>
  );
}

function LandingScreen({
  onStart,
}: {
  onStart: () => void;
}) {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12" data-testid="screen-landing">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 mb-6">
          <ShieldIcon className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">{COPY.badges.freeEducational}</span>
        </div>

        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6" data-testid="text-landing-headline">
          {COPY.landing.headline}
        </h1>

        <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl mx-auto">
          {COPY.landing.subhead}
        </p>

        <p className="text-xs font-medium text-muted-foreground mb-3 text-center" data-testid="text-credibility-line">
          Trusted by 500,000+ clients &bull; 4.9 rating from 3,900+ reviews
        </p>

        <Button
          size="lg"
          onClick={onStart}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-10 py-6 text-lg mb-10"
          data-testid="button-start-triage"
        >
          {COPY.landing.cta} <ArrowRight className="ml-2 h-5 w-5" />
        </Button>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {COPY.landing.bullets.map((bullet, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
              <span>{bullet}</span>
            </div>
          ))}
        </div>

        <div className="mt-12 w-full" data-testid="section-landing-testimonials">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-5">What people are saying</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            {[
              {
                quote: "I got denied for a mortgage and had no idea why. This tool helped me understand what to tackle first.",
                author: "Marcus T., Texas",
              },
              {
                quote: "Finally understood what a charge-off actually meant. The plain-English explanations made everything click.",
                author: "Priya S., California",
              },
            ].map((t, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-border shadow-sm p-5"
                data-testid={`card-landing-testimonial-${i}`}
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed mb-3 italic">"{t.quote}"</p>
                <p className="text-xs text-muted-foreground font-medium">&mdash; {t.author}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-10 max-w-md mx-auto">
          {COPY.disclaimers.educational}
        </p>
      </div>
    </div>
  );
}

function Step1GoalTimeline({
  state,
  onChange,
  onNext,
}: {
  state: TriageState;
  onChange: (updates: Partial<TriageState>) => void;
  onNext: () => void;
}) {
  const canProceed = state.goal && state.timeline && state.errorConfidence;
  const saved = useSavedIndicator();

  const handleChange = (updates: Partial<TriageState>) => {
    onChange(updates);
    saved.trigger();
  };

  return (
    <div className="max-w-2xl mx-auto" data-testid="step-1">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-foreground">{COPY.step1.title}</h2>
        <SavedIndicator show={saved.show} />
      </div>
      <p className="text-muted-foreground mb-8">{COPY.step1.subtitle}</p>

      <div className="space-y-6">
        <div>
          <Label className="text-base font-semibold mb-3 block">{COPY.labels.primaryGoal}</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {GOALS.map((goal) => (
              <button
                key={goal.value}
                onClick={() => handleChange({ goal: goal.value })}
                className={`text-left px-4 py-3 rounded-lg border transition-colors text-sm font-medium ${
                  state.goal === goal.value
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-white text-foreground hover:border-primary/30"
                }`}
                data-testid={`button-goal-${goal.value}`}
              >
                {goal.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-base font-semibold mb-3 block">{COPY.labels.timeline}</Label>
          <div className="grid grid-cols-2 gap-3">
            {TIMELINES.map((t) => (
              <button
                key={t.value}
                onClick={() => handleChange({ timeline: t.value })}
                className={`text-left px-4 py-3 rounded-lg border transition-colors text-sm font-medium ${
                  state.timeline === t.value
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-white text-foreground hover:border-primary/30"
                }`}
                data-testid={`button-timeline-${t.value}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-base font-semibold mb-1 block">
            {COPY.labels.errorConfidenceQuestion}
          </Label>
          <p className="text-xs text-muted-foreground mb-3">
            {COPY.labels.errorConfidenceHelper}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {ERROR_CONFIDENCE.map((ec) => (
              <button
                key={ec.value}
                onClick={() => handleChange({ errorConfidence: ec.value })}
                className={`text-left px-4 py-3 rounded-lg border transition-colors text-sm font-medium ${
                  state.errorConfidence === ec.value
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-white text-foreground hover:border-primary/30"
                }`}
                data-testid={`button-confidence-${ec.value}`}
              >
                {ec.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-8">
        <Button
          onClick={onNext}
          disabled={!canProceed}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-8"
          data-testid="button-step1-next"
        >
          {COPY.buttons.continue} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function Step2Issues({
  state,
  onChange,
  onNext,
  onBack,
}: {
  state: TriageState;
  onChange: (updates: Partial<TriageState>) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const saved = useSavedIndicator();
  const [openTooltip, setOpenTooltip] = useState<string | null>(null);

  const toggleIssue = (value: IssueValue) => {
    const current = state.selectedIssues;
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ selectedIssues: updated });
    saved.trigger();
  };

  const toggleTooltip = (value: string, e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    setOpenTooltip((prev) => (prev === value ? null : value));
  };

  return (
    <div className="max-w-2xl mx-auto" data-testid="step-2">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-foreground">{COPY.step2.title}</h2>
        <SavedIndicator show={saved.show} />
      </div>
      <p className="text-muted-foreground mb-3">{COPY.step2.subtitle}</p>
      <p className="text-xs text-muted-foreground/80 italic mb-8" data-testid="text-step2-microcopy">{COPY.step2.microcopy}</p>

      <div className="space-y-3">
        {ISSUE_TYPES.map((issue) => {
          const tooltipText = ISSUE_TOOLTIPS[issue.value];
          const isTooltipOpen = openTooltip === issue.value;
          return (
            <div key={issue.value}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => { setOpenTooltip(null); toggleIssue(issue.value); }}
                onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleIssue(issue.value); } }}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors cursor-pointer ${
                  state.selectedIssues.includes(issue.value)
                    ? "border-primary bg-primary/5"
                    : "border-border bg-white hover:border-primary/30"
                } ${isTooltipOpen ? "rounded-b-none border-b-0" : ""}`}
                data-testid={`button-issue-${issue.value}`}
              >
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    state.selectedIssues.includes(issue.value)
                      ? "border-primary bg-primary"
                      : "border-muted-foreground/30"
                  }`}
                >
                  {state.selectedIssues.includes(issue.value) && (
                    <CheckCircle2 className="h-3 w-3 text-white" />
                  )}
                </div>
                <span className="text-sm font-medium text-foreground flex-1">{issue.label}</span>
                {tooltipText && (
                  <button
                    type="button"
                    onClick={(e) => toggleTooltip(issue.value, e)}
                    onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleTooltip(issue.value, e); } }}
                    className={`flex-shrink-0 ml-1 p-0.5 rounded transition-colors focus:outline-none ${isTooltipOpen ? "text-primary" : "text-muted-foreground hover:text-primary"}`}
                    aria-label="More information"
                    data-testid={`tooltip-trigger-${issue.value}`}
                  >
                    <Info className="h-4 w-4" />
                  </button>
                )}
              </div>
              {tooltipText && isTooltipOpen && (
                <div
                  className="bg-secondary text-white text-xs leading-relaxed px-4 py-3 rounded-b-lg border border-t-0 border-secondary"
                  data-testid={`tooltip-content-${issue.value}`}
                >
                  {tooltipText}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={onBack} data-testid="button-step2-back">
          <ArrowLeft className="mr-2 h-4 w-4" /> {COPY.buttons.back}
        </Button>
        <Button
          onClick={onNext}
          disabled={state.selectedIssues.length === 0}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-8"
          data-testid="button-step2-next"
        >
          {COPY.buttons.continue} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function FieldWithTooltip({ label, helper, tooltipKey, children }: {
  label: string;
  helper?: string;
  tooltipKey?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center mb-1.5">
        <Label className="text-sm block">{label}</Label>
        {tooltipKey && TOOLTIP_TEXT[tooltipKey] && (
          <InfoTooltip text={TOOLTIP_TEXT[tooltipKey]} testId={`tooltip-${tooltipKey}`} />
        )}
      </div>
      {helper && <p className="text-xs text-muted-foreground mb-1.5">{helper}</p>}
      {children}
    </div>
  );
}

function ChipGroup({ label, options, value, onSelect, testId }: {
  label: string;
  options: { label: string; value: string }[];
  value: string | undefined;
  onSelect: (v: string) => void;
  testId: string;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-foreground mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={value === opt.value}
            onClick={() => onSelect(opt.value)}
            className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
              value === opt.value
                ? "border-primary bg-primary/10 text-primary font-medium"
                : "border-border bg-white text-foreground hover:border-primary/40"
            }`}
            data-testid={`${testId}-${opt.value}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function UtilizationFields({ detail, onUpdate }: { detail: UtilizationIssueDetail; onUpdate: (d: IssueDetail) => void }) {
  return (
    <>
      <ChipGroup
        label="How high are your balances?"
        options={[
          { label: "Low (under 30%)", value: "under-30" },
          { label: "Medium (30–70%)", value: "50-75" },
          { label: "High (70%+)", value: "75+" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.utilizationLevel}
        onSelect={(v) => onUpdate({ ...detail, utilizationLevel: v })}
        testId="chip-util-level"
      />
      <ChipGroup
        label="How long has this been happening?"
        options={[
          { label: "Recent (last 3–6 months)", value: "1-3mo" },
          { label: "Ongoing (6+ months)", value: "6-12mo" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.utilizationDuration}
        onSelect={(v) => onUpdate({ ...detail, utilizationDuration: v })}
        testId="chip-util-duration"
      />
      <ChipGroup
        label="Does the reporting look accurate?"
        options={[
          { label: "Yes", value: "accurate" },
          { label: "Not sure", value: "not-sure" },
          { label: "No", value: "inaccurate" },
        ]}
        value={detail.balanceReportingAccuracy}
        onSelect={(v) => onUpdate({ ...detail, balanceReportingAccuracy: v as StandardReportAccuracy })}
        testId="chip-util-accuracy"
      />
    </>
  );
}

function NotMineFields({ detail, onUpdate }: { detail: NotMineIssueDetail; onUpdate: (d: IssueDetail) => void }) {
  return (
    <>
      <ChipGroup
        label="What are you seeing?"
        options={[
          { label: "Account I don't recognize", value: "unrecognized-account" },
          { label: "Inquiry I don't recognize", value: "unrecognized-inquiry" },
          { label: "Personal info is wrong", value: "incorrect-personal-info" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.notMineSubtype}
        onSelect={(v) => onUpdate({ ...detail, notMineSubtype: v })}
        testId="chip-notmine-subtype"
      />
      <ChipGroup
        label="How long have you noticed this?"
        options={[
          { label: "Recent", value: "1-3mo" },
          { label: "Ongoing", value: "6-12mo" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.noticedDuration}
        onSelect={(v) => onUpdate({ ...detail, noticedDuration: v })}
        testId="chip-notmine-duration"
      />
      <ChipGroup
        label="How confident are you this is NOT yours?"
        options={[
          { label: "High", value: "high" },
          { label: "Medium", value: "medium" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.belongsToMeConfidence}
        onSelect={(v) => onUpdate({ ...detail, belongsToMeConfidence: v as ConfidenceLevel })}
        testId="chip-notmine-confidence"
      />
    </>
  );
}

function OtherIssueFields({ detail, onUpdate }: { detail: OtherIssueIssueDetail; onUpdate: (d: IssueDetail) => void }) {
  const labels = FIELD_LABELS["other-issue"];
  const helpers = FIELD_HELPERS["other-issue"];

  return (
    <>
      <FieldWithTooltip label={labels.reportingIssueType} tooltipKey="other-issue-reportingIssueType">
        <Select value={detail.reportingIssueType ?? ""} onValueChange={(v) => onUpdate({ ...detail, reportingIssueType: v })}>
          <SelectTrigger data-testid="select-type-other-issue">
            <SelectValue placeholder="Select issue type" />
          </SelectTrigger>
          <SelectContent>
            {REPORTING_ISSUE_TYPE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldWithTooltip>

      <ChipGroup
        label="How long has this been showing?"
        options={[
          { label: "Recent", value: "1-3mo" },
          { label: "Ongoing", value: "6-12mo" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.noticedDuration}
        onSelect={(v) => onUpdate({ ...detail, noticedDuration: v })}
        testId="chip-other-duration"
      />
      <ChipGroup
        label="How confident are you there's an error?"
        options={[
          { label: "High", value: "high" },
          { label: "Medium", value: "medium" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.reportingIncorrectConfidence}
        onSelect={(v) => onUpdate({ ...detail, reportingIncorrectConfidence: v as ConfidenceLevel })}
        testId="chip-other-confidence"
      />

      <div>
        <FieldWithTooltip label={labels.description} helper={helpers.description} tooltipKey="other-issue-description">
          <Input
            value={detail.description ?? ""}
            onChange={(e) => onUpdate({ ...detail, description: e.target.value.slice(0, 160) })}
            placeholder={PLACEHOLDERS.descriptionInput}
            maxLength={160}
            data-testid="input-description-other-issue"
          />
          <p className="text-[10px] text-muted-foreground mt-1 text-right">{(detail.description ?? "").length}/160</p>
        </FieldWithTooltip>
        <div className="p-3 bg-muted/50 rounded-lg border border-border mt-2">
          <p className="text-xs text-muted-foreground flex items-start gap-2">
            <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5 text-primary" />
            {COPY.disclaimers.privacyNote}
          </p>
        </div>
      </div>
    </>
  );
}

function GenericFields({ issueValue, detail, onUpdate }: { issueValue: IssueValue; detail: GenericIssueDetail; onUpdate: (d: IssueDetail) => void }) {
  const showAmounts = ISSUES_WITH_AMOUNTS.includes(issueValue);

  return (
    <>
      <ChipGroup
        label="How recent is this?"
        options={[
          { label: "Recent (last 12 months)", value: "0-6mo" },
          { label: "Older (1+ years ago)", value: "1-2yr" },
          { label: "Not sure", value: "not-sure" },
        ]}
        value={detail.age}
        onSelect={(v) => onUpdate({ ...detail, age: v })}
        testId={`chip-recency-${issueValue}`}
      />
      {showAmounts && (
        <ChipGroup
          label="Approximate amount"
          options={[
            { label: "Under $500", value: "under-500" },
            { label: "$500 – $2,000", value: "500-2k" },
            { label: "$2,000 – $10,000", value: "2k-10k" },
            { label: "$10,000+", value: "10k+" },
            { label: "Not sure", value: "not-sure" },
          ]}
          value={detail.amount}
          onSelect={(v) => onUpdate({ ...detail, amount: v })}
          testId={`chip-amount-${issueValue}`}
        />
      )}
      <ChipGroup
        label="Does this look accurate?"
        options={[
          { label: "Yes, it looks accurate", value: "accurate" },
          { label: "Not sure", value: "not-sure" },
          { label: "No, it may be inaccurate", value: "inaccurate" },
        ]}
        value={detail.reportAccuracy}
        onSelect={(v) => onUpdate({ ...detail, reportAccuracy: v as StandardReportAccuracy })}
        testId={`chip-accuracy-${issueValue}`}
      />
    </>
  );
}

function IssueDetailCard({
  issueValue,
  detail,
  onUpdate,
  defaultExpanded,
}: {
  issueValue: IssueValue;
  detail: IssueDetail;
  onUpdate: (updated: IssueDetail) => void;
  defaultExpanded: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const saved = useSavedIndicator();
  const issueLabel = ISSUE_TYPES.find((i) => i.value === issueValue)?.label ?? issueValue;
  const summary = buildCollapsedSummary(detail);
  const complete = isDetailComplete(issueValue, detail);

  const handleUpdate = (d: IssueDetail) => {
    onUpdate(d);
    saved.trigger();
  };

  return (
    <Card className="border border-border" data-testid={`card-detail-${issueValue}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">{issueLabel}</span>
            {complete && <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />}
            <SavedIndicator show={saved.show} />
          </div>
          {!expanded && summary && (
            <p className="text-xs text-muted-foreground mt-1 truncate" data-testid={`text-summary-${issueValue}`}>{summary}</p>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0 ml-2" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0 ml-2" />
        )}
      </button>

      {expanded && (
        <CardContent className="px-5 pb-5 pt-0 space-y-4">
          {issueValue === "high-utilization" && (
            <UtilizationFields detail={detail as UtilizationIssueDetail} onUpdate={handleUpdate} />
          )}
          {issueValue === "not-mine" && (
            <NotMineFields detail={detail as NotMineIssueDetail} onUpdate={handleUpdate} />
          )}
          {issueValue === "other-issue" && (
            <OtherIssueFields detail={detail as OtherIssueIssueDetail} onUpdate={handleUpdate} />
          )}
          {issueValue !== "high-utilization" && issueValue !== "not-mine" && issueValue !== "other-issue" && (
            <GenericFields issueValue={issueValue} detail={detail as GenericIssueDetail} onUpdate={handleUpdate} />
          )}
        </CardContent>
      )}
    </Card>
  );
}

function isDetailComplete(_issue: IssueValue, d: IssueDetail | undefined): boolean {
  if (!d) return false;

  const VALID_AGE = new Set(["0-6mo", "1-2yr", "not-sure"]);
  const VALID_DURATION = new Set(["1-3mo", "6-12mo", "not-sure"]);
  const VALID_UTIL_LEVEL = new Set(["under-30", "50-75", "75+", "not-sure"]);

  switch (d.issueType) {
    case "high-utilization":
      return !!(
        d.utilizationLevel && VALID_UTIL_LEVEL.has(d.utilizationLevel) &&
        d.utilizationDuration && VALID_DURATION.has(d.utilizationDuration) &&
        d.balanceReportingAccuracy
      );
    case "not-mine":
      return !!(
        d.notMineSubtype &&
        d.noticedDuration && VALID_DURATION.has(d.noticedDuration) &&
        d.belongsToMeConfidence
      );
    case "other-issue":
      return !!(
        d.reportingIssueType &&
        d.noticedDuration && VALID_DURATION.has(d.noticedDuration) &&
        d.reportingIncorrectConfidence
      );
    default:
      return !!(d.age && VALID_AGE.has(d.age) && d.reportAccuracy);
  }
}

function Step3Details({
  state,
  onChange,
  onNext,
  onBack,
}: {
  state: TriageState;
  onChange: (updates: Partial<TriageState>) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const updateDetail = useCallback(
    (issueType: string, detail: IssueDetail) => {
      onChange({
        issueDetails: { ...state.issueDetails, [issueType]: detail },
      });
    },
    [state.issueDetails, onChange]
  );

  const allFilled = state.selectedIssues.every((issue) =>
    isDetailComplete(issue, state.issueDetails[issue])
  );

  const someIncomplete = !allFilled;

  return (
    <div className="max-w-2xl mx-auto" data-testid="step-3">
      <h2 className="text-2xl font-bold text-foreground mb-2">{COPY.step3.title}</h2>
      <p className="text-muted-foreground mb-3">{COPY.step3.subtitle}</p>
      <p className="text-xs text-muted-foreground/80 italic mb-8" data-testid="text-step3-microcopy">{COPY.step3.microcopy}</p>

      <div className="space-y-4">
        {state.selectedIssues.map((issue, index) => {
          const detail = state.issueDetails[issue] ?? {
            issueType: issue,
          };
          return (
            <IssueDetailCard
              key={issue}
              issueValue={issue}
              detail={detail}
              onUpdate={(d) => updateDetail(issue, d)}
              defaultExpanded={index === 0}
            />
          );
        })}
      </div>

      {someIncomplete && (
        <p className="text-xs text-primary mt-4" data-testid="text-complete-nudge">
          {COPY.step3.completeAllNudge}
        </p>
      )}

      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={onBack} data-testid="button-step3-back">
          <ArrowLeft className="mr-2 h-4 w-4" /> {COPY.buttons.back}
        </Button>
        <Button
          onClick={onNext}
          disabled={!allFilled}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-8"
          data-testid="button-step3-next"
        >
          {COPY.buttons.seePreview} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

const ISSUE_SHORT_LABELS: Record<string, string> = {
  "late-payments": "late payments",
  collections: "collections",
  "charge-offs": "charge-offs",
  repossession: "repossession",
  bankruptcy: "bankruptcy",
  "medical-collections": "medical collections",
  "student-loan-issues": "student loan issues",
  "hard-inquiries": "hard inquiries",
  "incorrect-info": "incorrect information",
  duplicates: "duplicate accounts",
  "aging-negatives": "aging negative items",
  utilization: "high utilization",
  "other-issue": "other items",
};

const PREVIEW_WEAK_LABELS = new Set([
  "Build a staged monitoring and follow-up plan",
  "Organize your credit documentation",
  "Build a staged credit improvement plan",
  "Plan a staged approach to outstanding derogatory accounts",
  "Maintain ongoing credit monitoring and healthy behaviors",
  "Take action on the items most relevant to your timeline",
]);

const LENDING_CONTEXT_TIP: PriorityItem = {
  label: "Focus on credit stability ahead of your application",
  reason: "Lenders typically evaluate recent payment history and overall profile stability. Maintaining consistent on-time payments and avoiding new negative activity may help strengthen your application.",
};

const LENDING_GOALS = new Set(["mortgage", "auto", "rent"]);

function selectPreviewTips(result: TriageResult, goal: string): PriorityItem[] {
  const seen = new Set<string>();
  const strong: PriorityItem[] = [];
  const weak: PriorityItem[] = [];
  for (const item of [...result.quickWins, ...result.priorityList]) {
    if (seen.has(item.label)) continue;
    seen.add(item.label);
    if (PREVIEW_WEAK_LABELS.has(item.label)) {
      weak.push(item);
    } else {
      strong.push(item);
    }
  }
  if (strong.length === 0 && LENDING_GOALS.has(goal)) {
    return [LENDING_CONTEXT_TIP, ...weak].slice(0, 2);
  }
  return [...strong, ...weak].slice(0, 2);
}

const ACTION_SIGNAL_RE = /\b(may|can|should|help|impact|influence|affect|maintaining|reducing|avoiding|addressing|targeted|strengthen)\b/i;

function ensureActionableReason(reason: string): string {
  if (ACTION_SIGNAL_RE.test(reason)) return reason;
  return `${reason.replace(/\.\s*$/, "")} which may affect how your credit profile is evaluated.`;
}

const DRIVER_REPORTING_ISSUES = ["not-mine", "incorrect-info", "duplicates", "other-issue"];
const DRIVER_PAYMENT_ISSUES = ["late-payments", "collections", "charge-offs", "medical-collections", "student-loan-issues"];
const DRIVER_SEVERE_ISSUES = ["repossession", "bankruptcy"];
const APPLICATION_GOALS = new Set(["mortgage", "auto", "rent", "credit-card"]);

type PreviewDriver = "reporting-review" | "utilization" | "payment-history" | "severe-derogatory" | "fallback";

function getPreviewDriver(selectedIssues: string[], issueDetails: Record<string, IssueDetail>): PreviewDriver {
  const hasReportingIssue = selectedIssues.some(i => DRIVER_REPORTING_ISSUES.includes(i));
  const hasAccuracyUncertainty = selectedIssues.some(i => {
    const d = issueDetails[i] as unknown as Record<string, unknown> | undefined;
    const acc = d?.reportAccuracy;
    return acc === "inaccurate" || acc === "not-sure";
  });
  if (hasReportingIssue || hasAccuracyUncertainty) return "reporting-review";
  if (selectedIssues.includes("high-utilization")) return "utilization";
  if (selectedIssues.some(i => DRIVER_PAYMENT_ISSUES.includes(i))) return "payment-history";
  if (selectedIssues.some(i => DRIVER_SEVERE_ISSUES.includes(i))) return "severe-derogatory";
  return "fallback";
}

const DRIVER_IMPACT_CALLOUT: Record<PreviewDriver, { application: string; general: string }> = {
  "reporting-review": {
    application: "Potential reporting issues or uncertainty around accuracy may be one of the main factors affecting how your application is evaluated.",
    general: "Potential reporting issues or uncertainty around accuracy may be one of the main factors affecting how your credit profile is evaluated.",
  },
  utilization: {
    application: "High balances or utilization may be one of the main factors affecting how your application is evaluated.",
    general: "High balances or utilization may be one of the main factors affecting your credit profile right now.",
  },
  "payment-history": {
    application: "Negative payment history may be one of the main factors affecting how your application is evaluated.",
    general: "Negative payment history may be one of the main factors affecting how your credit profile is evaluated.",
  },
  "severe-derogatory": {
    application: "Major negative items on your report may be one of the main factors affecting how your application is evaluated.",
    general: "Major negative items on your report may be one of the main factors affecting how your credit profile is evaluated.",
  },
  fallback: {
    application: "Your current credit profile may benefit from focused review of the items you flagged.",
    general: "Your current credit profile may benefit from focused review of the items you flagged.",
  },
};

const DRIVER_FIRST_TIP: Record<Exclude<PreviewDriver, "fallback">, { label: string; reason: string }> = {
  "reporting-review": {
    label: "Start with: Review potential reporting issues and confirm accuracy first",
    reason: "Items you flagged as inaccurate, unfamiliar, or unclear should be reviewed first, as they can directly affect how your profile is evaluated.",
  },
  utilization: {
    label: "Start with: Review your highest balances and utilization first",
    reason: "High utilization can be an important factor in how your profile is evaluated, so reviewing your highest balances first may help clarify what to focus on.",
  },
  "payment-history": {
    label: "Start with: Review negative payment items and confirm current status first",
    reason: "Payment history is often weighed heavily, so reviewing negative items and confirming their current status may help clarify what to address first.",
  },
  "severe-derogatory": {
    label: "Start with: Review major negative items and confirm the details first",
    reason: "Major negative items can have a meaningful impact on how your profile is evaluated, so reviewing the details first may help you determine the right next steps.",
  },
};

const DRIVER_GOAL_CONTEXT: Record<Exclude<PreviewDriver, "fallback">, string> = {
  "reporting-review": "Inaccurate or unclear items can affect how your profile is interpreted during application review.",
  utilization: "Balances and utilization are commonly reviewed during application decisions.",
  "payment-history": "Lenders often weigh payment history heavily when evaluating applications.",
  "severe-derogatory": "Major negative items can be a meaningful factor in application decisions.",
};

function Step4Preview({
  result,
  selectedIssues,
  goal,
  issueDetails,
  onNext,
  onBack,
}: {
  result: TriageResult;
  selectedIssues: string[];
  goal: string;
  issueDetails: Record<string, IssueDetail>;
  onNext: () => void;
  onBack: () => void;
}) {
  const mapping = PREVIEW_DISPLAY_MAPPING[result.topPriorityCategory];
  const displayTitle = mapping?.title ?? result.topPriorityCategory;

  const drivers = result.urgencyDrivers ?? [];
  const totalForBars = Math.max(result.scores.urgencyScore, 1);
  const isLowUrgency = result.scores.urgencyScore < 40;
  const showBars = drivers.length >= 2;

  const safeIssues = selectedIssues ?? [];
  const issueNoteLabels = safeIssues
    .slice(0, 2)
    .map(k => ISSUE_SHORT_LABELS[k] ?? k)
    .join(" and ");

  return (
    <div className="max-w-2xl mx-auto" data-testid="step-4">
      <h2 className="text-2xl font-bold text-foreground mb-2">{COPY.step4.title}</h2>
      <p className="text-muted-foreground mb-6">{COPY.step4.subtitle}</p>

      <Card className="border border-border mb-5">
        <CardContent className="p-5">
          <div className="text-center mb-5">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
              {result.scores.bucketLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-border mb-6">
            <div className="text-center pr-4">
              <div className="text-4xl font-bold text-foreground">{result.scores.urgencyScore}</div>
              <div className="text-xs text-muted-foreground mt-1">{COPY.labels.urgencyScore}</div>
            </div>
            <div className="text-center pl-4">
              <div className="text-4xl font-bold text-foreground">{result.scores.quickWinScore}</div>
              <div className="text-xs text-muted-foreground mt-1">{COPY.labels.quickWinPotential}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-sm font-semibold text-foreground mb-0.5">How this score is calculated</p>
            <p className="text-xs text-muted-foreground mb-3">Top factors contributing to your urgency score</p>
            {showBars ? (
              <div className="space-y-2.5">
                {drivers.map((driver, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-foreground/80 w-36 flex-shrink-0 leading-tight">{driver.label}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, Math.round((driver.points / totalForBars) * 100))}%`, opacity: 1 - i * 0.2 }}
                      />
                    </div>
                    <span className="text-xs font-medium text-primary w-8 text-right flex-shrink-0">+{driver.points}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your urgency score is primarily driven by your goal and timeline. Based on your inputs, your situation appears lower urgency overall.
              </p>
            )}
            {isLowUrgency && safeIssues.length > 0 && (
              <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                While you flagged items such as {issueNoteLabels}, your overall goal and timeline suggest less immediate urgency.
              </p>
            )}
            <p className="text-xs text-muted-foreground leading-relaxed mt-3 italic">
              {result.scores.urgencyScore >= 60
                ? "Based on your inputs, timing and key items may make this a more time-sensitive situation."
                : result.scores.urgencyScore >= 30
                ? "There are a few factors that may require attention depending on your timeline."
                : "Your situation appears more manageable, with opportunities to review and improve over time."}
            </p>
          </div>
        </CardContent>
      </Card>

      {(() => {
        const driver = getPreviewDriver(selectedIssues, issueDetails);
        const isApplication = APPLICATION_GOALS.has(goal);
        const calloutText = DRIVER_IMPACT_CALLOUT[driver][isApplication ? "application" : "general"];
        return (
          <div className="mb-5 p-4 rounded-lg border border-border bg-muted/20" data-testid="section-primary-factor">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">What's likely impacting your profile most right now</p>
            <p className="text-sm text-foreground leading-snug">{calloutText}</p>
          </div>
        );
      })()}

      {(() => {
        const driver = getPreviewDriver(selectedIssues, issueDetails);
        const isApplication = APPLICATION_GOALS.has(goal);
        const allTips = selectPreviewTips(result, goal);
        const secondTip = allTips.length > 1 ? allTips[1] : null;

        let firstTipLabel: string;
        let firstTipReason: string;
        if (driver === "fallback") {
          const fallbackFirst = allTips[0];
          if (!fallbackFirst) return null;
          firstTipLabel = fallbackFirst.label;
          firstTipReason = ensureActionableReason(fallbackFirst.reason);
        } else {
          const override = DRIVER_FIRST_TIP[driver];
          firstTipLabel = override.label;
          const goalContext = isApplication ? ` ${DRIVER_GOAL_CONTEXT[driver]}` : "";
          firstTipReason = `${override.reason}${goalContext}`;
        }

        return (
          <Card className="border border-border mb-5 bg-muted/30" data-testid="section-start-here">
            <CardContent className="p-5">
              <p className="text-sm font-semibold text-foreground mb-4">Start here</p>
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-background border border-border">
                  <p className="text-sm font-semibold text-foreground">{firstTipLabel}</p>
                  <p className="text-xs text-muted-foreground mt-1">{firstTipReason}</p>
                </div>
                {secondTip && (
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <p className="text-sm font-semibold text-foreground">{secondTip.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{ensureActionableReason(secondTip.reason)}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })()}

      <Card className="border border-border mb-5">
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <AlertTriangle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Top priority area</p>
                <p className="text-xs text-muted-foreground mt-0.5">{displayTitle}</p>
              </div>
            </div>

            {result.likelyQuickWinCategory && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Zap className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Likely quick win</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{result.likelyQuickWinCategory}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Longer-term focus</p>
                <p className="text-xs text-muted-foreground mt-0.5">{result.likelyLongerTermCategory}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {result.reasoningSnippets.length > 0 && (
        <div className="space-y-2 mb-5">
          {result.reasoningSnippets.slice(0, 2).map((snippet, i) => (
            <div key={i} className="flex items-start gap-2 p-3 bg-muted/40 rounded-lg">
              <Info className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">{snippet}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mb-5 p-4 rounded-lg border border-border bg-muted/20" data-testid="section-full-plan-preview">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">In your full plan, you'll see</p>
        <ul className="space-y-1.5">
          <li className="text-xs text-foreground flex items-start gap-2"><span className="mt-0.5 text-primary flex-shrink-0">•</span>Which items to focus on first</li>
          <li className="text-xs text-foreground flex items-start gap-2"><span className="mt-0.5 text-primary flex-shrink-0">•</span>What may be impacting your goal most</li>
          <li className="text-xs text-foreground flex items-start gap-2"><span className="mt-0.5 text-primary flex-shrink-0">•</span>Suggested next steps based on your profile</li>
        </ul>
      </div>

      <div className="mt-6 mb-5 text-center">
        <p className="text-base font-semibold text-foreground" data-testid="text-gate-headline">
          {COPY.step4.gateHeadline}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          onClick={onNext}
          className="w-full bg-primary hover:bg-primary/90 text-white font-semibold"
          data-testid="button-step4-next"
        >
          {COPY.buttons.getDetailedRecoveryPlan} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
        <Button variant="outline" onClick={onBack} data-testid="button-step4-back">
          <ArrowLeft className="mr-2 h-4 w-4" /> {COPY.buttons.goBack}
        </Button>
      </div>
    </div>
  );
}

const GOAL_FULL_LABELS: Record<string, string> = {
  mortgage: "buy a home / mortgage",
  auto: "buy a car / auto loan",
  rent: "rent an apartment",
  "credit-card": "get approved for a credit card",
  general: "general credit improvement",
  other: "credit improvement",
};

function getGoalPhrase(goal: string): string {
  const phrases: Record<string, string> = {
    mortgage: "buy a home",
    auto: "buy a car",
    rent: "rent an apartment",
    "credit-card": "get approved for a credit card",
    general: "improve your credit",
  };
  return phrases[goal] ?? "";
}

function getStickyGoalPhrase(goal: string): string {
  const phrases: Record<string, string> = {
    mortgage: "buying a home",
    auto: "buying a car",
    rent: "renting an apartment",
    "credit-card": "getting approved for a credit card",
    general: "improving your credit",
    other: "moving forward",
  };
  return phrases[goal] ?? "moving forward";
}

function Step5Gate({
  state,
  result,
  onChange,
  onNext,
  onBack,
}: {
  state: TriageState;
  result: TriageResult;
  onChange: (updates: Partial<TriageState>) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const saved = useSavedIndicator();
  const c = state.contact;
  const updateContact = (field: string, value: string | boolean) => {
    onChange({ contact: { ...c, [field]: value } });
    saved.trigger();
  };

  const canProceed =
    c.email?.trim() &&
    c.firstName?.trim() &&
    c.lastName?.trim() &&
    c.phone?.trim() &&
    c.consentTerms;

  const goalPhrase5 = getGoalPhrase(state.goal);

  return (
    <div className="max-w-xl mx-auto" data-testid="step-5">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-foreground">{COPY.step5.title}</h2>
        <SavedIndicator show={saved.show} />
      </div>
      <p className="text-muted-foreground mb-5">{COPY.step5.subtitle}</p>

      <div className="flex items-center gap-0 px-5 py-4 rounded-xl bg-orange-50 border border-orange-100 mb-6" data-testid="section-step5-summary">
        <div className="text-center pr-5 border-r border-orange-200 flex-shrink-0">
          <div className="text-4xl font-bold text-primary leading-none">{result.scores.urgencyScore}</div>
          <div className="text-xs font-medium text-orange-900/60 mt-1 uppercase tracking-wide">Urgency</div>
        </div>
        <div className="text-center px-5 border-r border-orange-200 flex-shrink-0">
          <div className="text-4xl font-bold text-primary leading-none">{result.scores.quickWinScore}</div>
          <div className="text-xs font-medium text-orange-900/60 mt-1 uppercase tracking-wide">Quick wins</div>
        </div>
        <p className="text-sm font-semibold text-foreground leading-snug pl-5">
          {goalPhrase5
            ? `Your plan is ready. We've outlined the next steps for your goal to ${goalPhrase5}.`
            : "Your plan is ready. We've outlined the next steps to help you move forward."}
        </p>
      </div>

      <Card className="border border-border shadow-sm">
        <CardContent className="p-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium">{COPY.labels.emailAddress}</Label>
            <Input
              id="email"
              type="email"
              value={c.email}
              onChange={(e) => updateContact("email", e.target.value)}
              placeholder="you@example.com"
              className="bg-foreground text-background placeholder:text-background/50 border-transparent focus-visible:ring-primary"
              data-testid="input-gate-email"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="firstName" className="text-sm font-medium">{COPY.labels.firstName}</Label>
              <Input
                id="firstName"
                value={c.firstName ?? ""}
                onChange={(e) => updateContact("firstName", e.target.value)}
                placeholder="First name"
                className="bg-foreground text-background placeholder:text-background/50 border-transparent focus-visible:ring-primary"
                data-testid="input-gate-first-name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName" className="text-sm font-medium">{COPY.labels.lastName}</Label>
              <Input
                id="lastName"
                value={c.lastName ?? ""}
                onChange={(e) => updateContact("lastName", e.target.value)}
                placeholder="Last name"
                className="bg-foreground text-background placeholder:text-background/50 border-transparent focus-visible:ring-primary"
                data-testid="input-gate-last-name"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-sm font-medium">{COPY.labels.phone}</Label>
            <Input
              id="phone"
              type="tel"
              value={c.phone}
              onChange={(e) => updateContact("phone", e.target.value)}
              placeholder="(xxx) xxx-xxxx"
              className="bg-foreground text-background placeholder:text-background/50 border-transparent focus-visible:ring-primary"
              data-testid="input-gate-phone"
            />
          </div>

          <div className="pt-1">
            <div className="flex items-start gap-2">
              <Checkbox
                id="consentTerms"
                checked={c.consentTerms}
                onCheckedChange={(v) => updateContact("consentTerms", !!v)}
                data-testid="checkbox-consent-terms"
              />
              <label htmlFor="consentTerms" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                {COPY.consent.terms} *
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between mt-8 gap-3">
        <Button variant="outline" onClick={onBack} data-testid="button-step5-back">
          <ArrowLeft className="mr-2 h-4 w-4" /> {COPY.buttons.back}
        </Button>
        <Button
          onClick={onNext}
          disabled={!canProceed}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-8"
          data-testid="button-step5-next"
        >
          {COPY.buttons.continueToPlan} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <p className="mt-5 text-xs text-muted-foreground leading-relaxed text-center">
        By clicking &apos;Continue&apos; I agree by electronic signature to: (1) be contacted by The Credit Pros either by email or by a live agent, artificial or prerecorded voice, and SMS text at my residential or cellular number, dialed manually or by autodialer even if my phone number is on a do-not-call registry (consent to be contacted is not a condition to purchase services); and (2) the{" "}
        <a href="https://thecreditpros.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground/80">Privacy Policy</a>
        {" "}and{" "}
        <a href="https://thecreditpros.com/terms-and-conditions/" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground/80">Terms of Use</a>
        . I understand I can opt-out at any time.
      </p>
    </div>
  );
}

function InputsRecapPanel({ state }: { state: TriageState }) {
  const items = buildInputsRecap(state);

  return (
    <Card className="border border-border mb-6" data-testid="section-inputs-recap">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" /> {COPY.sectionHeadings.yourInputs}
        </h3>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <span className="font-medium text-foreground min-w-[100px]">{item.label}:</span>
              <span className="text-foreground/80">{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Step6Results({
  state,
  result,
  onRestart,
  skippedGate,
}: {
  state: TriageState;
  result: TriageResult;
  onRestart: () => void;
  skippedGate: boolean;
}) {
  const [showCanCant, setShowCanCant] = useState(false);
  const narrative = buildNarrativeAndPlan(state, result);

  const mapping = PREVIEW_DISPLAY_MAPPING[result.topPriorityCategory];
  const displayTopPriority = mapping?.title ?? result.topPriorityCategory;

  const { urgencyScore, quickWinScore } = result.scores;
  const higherScore = urgencyScore >= quickWinScore ? urgencyScore : quickWinScore;
  const higherLabel = urgencyScore >= quickWinScore ? "Urgency" : "Quick wins";
  const stickyGoalPhrase = getStickyGoalPhrase(state.goal);

  return (
    <div className="max-w-3xl mx-auto pb-28" data-testid="step-6">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 mb-4">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">{COPY.badges.planReady}</span>
        </div>
        {skippedGate && (
          <div className="inline-flex items-center gap-1 bg-muted rounded-full px-3 py-1 mb-3 ml-2">
            <span className="text-xs text-muted-foreground" data-testid="text-not-saved">{COPY.notSavedBadge}</span>
          </div>
        )}
        <h2 className="text-3xl font-bold text-foreground mb-2">
          {COPY.summaryTitle(state.contact.firstName)}
        </h2>
        <p className="text-muted-foreground">{COPY.step6.subtitle}</p>
        <p className="text-sm text-muted-foreground/75 mt-1">These are suggested next steps based on the information you provided.</p>
      </div>

      <Card className="border border-primary/20 bg-primary/5 mb-6">
        <CardContent className="p-6 text-center">
          <div className="inline-block px-4 py-1.5 rounded-full bg-primary text-white text-sm font-semibold mb-3">
            {result.scores.bucketLabel}
          </div>
          <p className="text-sm text-foreground/70 mb-4">{displayTopPriority}</p>
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            <div className="p-3 bg-white rounded-lg">
              <Target className="h-4 w-4 text-primary mx-auto mb-1" />
              <div className="text-2xl font-bold text-foreground">{result.scores.urgencyScore}</div>
              <div className="text-xs text-muted-foreground">Urgency</div>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <Zap className="h-4 w-4 text-green-600 mx-auto mb-1" />
              <div className="text-2xl font-bold text-foreground">{result.scores.quickWinScore}</div>
              <div className="text-xs text-muted-foreground">{COPY.labels.quickWinPotential}</div>
            </div>
          </div>
          {result.quickWins.length === 0 && (
            <p className="text-xs text-muted-foreground/70 mt-3">Quick wins are shown only when the inputs suggest a near-term, actionable step.</p>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border mb-6" data-testid="section-score-explanation">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" /> {COPY.results.scoreExplanationTitle}
          </h3>
          <h4 className="text-sm font-semibold text-foreground mb-2">{narrative.scoreExplanation.urgencyTitle}</h4>
          <ul className="space-y-1.5 mb-4">
            {narrative.scoreExplanation.urgencyBullets.map((bullet, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <h4 className="text-sm font-semibold text-foreground mb-2">{narrative.scoreExplanation.quickWinTitle}</h4>
          <ul className="space-y-1.5 mb-4">
            {narrative.scoreExplanation.quickWinBullets.map((bullet, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                <span className="text-green-600 mt-0.5 flex-shrink-0">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-foreground/80" data-testid="text-next-step">{narrative.nextStepParagraph}</p>
          {narrative.cautionNote && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-xs text-amber-800 flex items-start gap-2">
                <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                {narrative.cautionNote}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-orange-200 bg-orange-50/30 mb-6" data-testid="section-next-steps">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> {narrative.nextStepsTitle}
          </h3>
          <ul className="space-y-2">
            {narrative.nextStepsBullets.map((bullet, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                <span className="text-primary mt-0.5 flex-shrink-0 font-bold">{i + 1}.</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground mt-4">{narrative.optionalHelpLine}</p>
        </CardContent>
      </Card>

      {result.priorityList.length > 0 && (
        <Card className="border border-border mb-6" data-testid="section-priorities">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> {COPY.sectionHeadings.prioritizeFirst}
            </h3>
            <div className="space-y-4">
              {result.priorityList.map((p, i) => (
                <div key={i} className="p-4 bg-muted/30 rounded-lg" data-testid={`priority-item-${i}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{p.label}</p>
                      <p className="text-sm text-muted-foreground mt-1">{p.reason}</p>
                    </div>
                  </div>
                  {p.nextSteps && p.nextSteps.length > 0 && (
                    <div className="mt-3 ml-10 space-y-1.5">
                      {p.nextSteps.map((step, j) => (
                        <div key={j} className="flex items-start gap-2 text-sm text-foreground/70">
                          <Check className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {result.quickWins.length > 0 && (
        <Card className="border border-green-200 bg-green-50/50 mb-6" data-testid="section-quick-wins">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-foreground mb-2 flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-600" /> {COPY.sectionHeadings.potentialQuickWins}
            </h3>
            {result.likelyQuickWinCategory && (
              <p className="text-sm text-muted-foreground mb-4">{result.likelyQuickWinCategory}</p>
            )}
            <div className="space-y-3">
              {result.quickWins.map((p, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">{p.label}</p>
                    <p className="text-sm text-muted-foreground">{p.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {result.longerTermItems.length > 0 && (
        <Card className="border border-border mb-6" data-testid="section-longer-term">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-secondary" /> {COPY.sectionHeadings.longerTermItems}
            </h3>
            {result.likelyLongerTermCategory && (
              <p className="text-sm text-muted-foreground mb-4">{result.likelyLongerTermCategory}</p>
            )}
            <div className="space-y-3">
              {result.longerTermItems.map((p, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.label}</p>
                    <p className="text-sm text-muted-foreground mt-1">{p.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border border-border mb-6" data-testid="section-approach">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" /> {COPY.sectionHeadings.diyVsProfessional}
          </h3>
          <div className="p-4 bg-primary/5 rounded-lg mb-3">
            <p className="font-semibold text-primary">{result.recommendationType}</p>
          </div>
          <p className="text-sm text-foreground/80">{result.recommendationExplanation}</p>
        </CardContent>
      </Card>

      <InputsRecapPanel state={state} />

      <Card className="border border-border mb-6" data-testid="section-can-cant">
        <CardContent className="p-6">
          <button
            onClick={() => setShowCanCant(!showCanCant)}
            className="w-full flex items-center justify-between"
            data-testid="button-toggle-can-cant"
          >
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <Info className="h-5 w-5 text-muted-foreground" />
              {COPY.disclaimers.canAndCant.title}
            </h3>
            {showCanCant ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>

          {showCanCant && (
            <div className="mt-4 grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-green-700 mb-2 flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> What this tool CAN do
                </h4>
                <ul className="space-y-2">
                  {COPY.disclaimers.canAndCant.can.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-1">
                  <XCircle className="h-4 w-4" /> What this tool CAN'T do
                </h4>
                <ul className="space-y-2">
                  {COPY.disclaimers.canAndCant.cant.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <XCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="p-4 bg-muted/50 rounded-lg text-xs text-muted-foreground space-y-2 mb-6" data-testid="section-disclaimers">
        <p>{COPY.disclaimers.educational}</p>
        <p>{COPY.disclaimers.noGuarantees}</p>
        <p>{COPY.disclaimers.notLegalAdvice}</p>
      </div>

      <div className="text-center">
        <Button
          variant="outline"
          onClick={onRestart}
          className="font-semibold"
          data-testid="button-start-over"
        >
          <RotateCcw className="mr-2 h-4 w-4" /> {COPY.buttons.startOver}
        </Button>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-lg" data-testid="sticky-cta-bar">
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4">
          <div className="flex-shrink-0 text-center min-w-[48px]">
            <div className="text-2xl font-bold text-primary leading-none">{urgencyScore}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Urgency</div>
          </div>
          <div className="w-px h-10 bg-border flex-shrink-0 hidden sm:block" />
          <p className="flex-1 text-sm font-semibold text-foreground leading-tight min-w-0">
            {`Take action now toward your goal of ${stickyGoalPhrase}`}
          </p>
          <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
            <a
              href="tel:+18448898888"
              className="flex-1 sm:flex-initial"
              data-testid="button-sticky-talk"
            >
              <Button variant="outline" size="sm" className="w-full font-semibold">
                <Phone className="mr-1.5 h-3.5 w-3.5" /> Talk to us
              </Button>
            </a>
            <a
              href="https://www.thecreditpros.com/enroll/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial"
              data-testid="button-sticky-get-started"
            >
              <Button size="sm" className="w-full bg-primary hover:bg-primary/90 text-white font-semibold">
                Get started online <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TriagePage() {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<TriageState>({ ...INITIAL_STATE });
  const [result, setResult] = useState<TriageResult | null>(null);
  const [skippedGate, setSkippedGate] = useState(false);

  const updateState = useCallback((updates: Partial<TriageState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const goToStep = (s: number) => {
    if (s === 4 || s === 6) {
      setResult(computeTriageResults(state));
    }
    setStep(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const skipGateToResults = () => {
    setSkippedGate(true);
    setResult(computeTriageResults(state));
    setStep(6);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const restart = () => {
    setState({ ...INITIAL_STATE });
    setResult(null);
    setStep(0);
    setSkippedGate(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background" data-testid="page-triage">
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border" data-testid="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <button onClick={restart} className="flex items-center" data-testid="link-home-logo">
              <img src={logoPath} alt="The Credit Pros" className="h-8" />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 py-8 px-4">
        {step > 0 && step < 6 && <ProgressBar currentStep={step} />}

        {step === 0 && (
          <LandingScreen onStart={() => goToStep(1)} />
        )}
        {step === 1 && (
          <Step1GoalTimeline state={state} onChange={updateState} onNext={() => goToStep(2)} />
        )}
        {step === 2 && (
          <Step2Issues
            state={state}
            onChange={updateState}
            onNext={() => goToStep(3)}
            onBack={() => goToStep(1)}
          />
        )}
        {step === 3 && (
          <Step3Details
            state={state}
            onChange={updateState}
            onNext={() => goToStep(4)}
            onBack={() => goToStep(2)}
          />
        )}
        {step === 4 && result && (
          <Step4Preview
            result={result}
            selectedIssues={state.selectedIssues}
            goal={state.goal}
            issueDetails={state.issueDetails}
            onNext={() => goToStep(5)}
            onBack={() => goToStep(3)}
          />
        )}
        {step === 5 && result && (
          <Step5Gate
            state={state}
            result={result}
            onChange={updateState}
            onNext={() => goToStep(6)}
            onBack={() => goToStep(4)}
          />
        )}
        {step === 6 && result && (
          <Step6Results state={state} result={result} onRestart={restart} skippedGate={skippedGate} />
        )}
      </main>

      <footer className="bg-secondary text-white/60 text-center py-6 text-xs px-4" data-testid="footer">
        <p>&copy; {new Date().getFullYear()} {COPY.siteName}. All rights reserved.</p>
        <p className="mt-1">{COPY.disclaimers.notLegalAdvice}</p>
      </footer>
    </div>
  );
}

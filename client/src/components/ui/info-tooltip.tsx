import { useState, useRef, useEffect } from "react";
import { Info, X } from "lucide-react";

export function InfoTooltip({ text, testId }: { text: string; testId?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent | TouchEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  return (
    <div className="relative inline-flex items-center" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="ml-1.5 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
        aria-label="Why we ask this"
        data-testid={testId ?? "tooltip-trigger"}
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div
          className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 sm:w-72 p-3 rounded-lg bg-secondary text-white text-xs leading-relaxed shadow-lg"
          data-testid={testId ? `${testId}-content` : "tooltip-content"}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-1.5 right-1.5 text-white/60 hover:text-white sm:hidden"
            aria-label="Close tooltip"
          >
            <X className="h-3 w-3" />
          </button>
          {text}
          <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-secondary" />
        </div>
      )}
    </div>
  );
}

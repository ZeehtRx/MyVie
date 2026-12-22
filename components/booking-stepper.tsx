import { Check } from "@/components/icons";
import { cn } from "@/lib/format";

const STEPS = [
  { num: 1, label: "Jadwal" },
  { num: 2, label: "Kursi" },
  { num: 3, label: "Data & Pembayaran" },
  { num: 4, label: "E-tiket" },
] as const;

type BookingStepperProps = {
  active: 1 | 2 | 3 | 4;
  className?: string;
};

/** Indikator tahapan pemesanan, mengikuti gaya stepper pada arsip SINEKALA. */
export function BookingStepper({ active, className }: BookingStepperProps) {
  return (
    <ol className={cn("stepper", className)} aria-label="Tahapan pemesanan">
      {STEPS.map((step, index) => {
        const state = step.num === active ? "active" : step.num < active ? "completed" : "upcoming";
        return (
          <li key={step.num} className="flex items-center gap-2.5">
            <span
              className={cn("step-item", state === "active" && "active", state === "completed" && "completed")}
              aria-current={state === "active" ? "step" : undefined}
            >
              <span className="step-num">
                {state === "completed" ? <Check className="h-3.5 w-3.5" /> : step.num}
              </span>
              <span>{step.label}</span>
            </span>
            {index < STEPS.length - 1 ? (
              <span className="step-sep" aria-hidden="true">
                |
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

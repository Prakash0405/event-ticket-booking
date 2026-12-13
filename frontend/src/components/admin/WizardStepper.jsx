import { Check } from "lucide-react";

function WizardStepper({ steps, currentStep }) {
  const progressPercent = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="mb-6 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Step {currentStep + 1} of {steps.length}
        </p>
        <p className="text-sm font-semibold text-indigo-600">
          {steps[currentStep]}
        </p>
      </div>

      {/* Progress bar */}
      <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step labels */}
      <div className="hidden grid-cols-5 gap-2 md:grid">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <div
              key={step}
              className="flex items-center justify-center gap-2 text-xs font-medium"
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                  isCompleted
                    ? "bg-emerald-600 text-white"
                    : isCurrent
                      ? "bg-indigo-600 text-white ring-4 ring-indigo-50"
                      : "bg-slate-100 text-slate-400"
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={
                  isCurrent
                    ? "font-semibold text-indigo-700"
                    : isCompleted
                      ? "text-emerald-700"
                      : "text-slate-400"
                }
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WizardStepper;

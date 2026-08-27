"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/language-provider";

const STEPS = ["stepDescribe", "stepAnalyze", "stepVerify", "stepDecide"] as const;

export function Stepper({ current }: { current: 0 | 1 | 2 | 3 }) {
  const { t } = useI18n();
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((key, index) => (
        <li key={key} className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs",
              index <= current
                ? "border-blue-500/40 bg-blue-600 text-white"
                : "border-slate-800 text-slate-500",
            )}
          >
            {index + 1}
          </span>
          <span className={cn("hidden text-sm sm:inline", index <= current ? "text-slate-100" : "text-slate-500")}>
            {t(key)}
          </span>
        </li>
      ))}
    </ol>
  );
}

import { cn } from "@/lib/utils";
import { riskLabel } from "@/lib/i18n";
import type { Language, RiskLevel, VerifyState } from "@/types";

const RISK: Record<RiskLevel, string> = {
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  high: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  critical: "border-red-500/40 bg-red-500/10 text-red-400",
};

const VERIFY: Record<VerifyState, string> = {
  verified: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  needs_review: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  high_risk: "border-red-500/40 bg-red-500/10 text-red-400",
};

export function RiskBadge({
  level,
  language,
  className,
}: {
  level: RiskLevel;
  language: Language;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex rounded-lg border px-2.5 py-1 text-xs font-medium", RISK[level], className)}>
      {riskLabel(language, level)}
    </span>
  );
}

export function VerifyBadge({
  state,
  label,
  className,
}: {
  state: VerifyState;
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex rounded-lg border px-2.5 py-1 text-xs font-medium", VERIFY[state], className)}>
      {label}
    </span>
  );
}

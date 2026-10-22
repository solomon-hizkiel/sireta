"use client";

import { ShieldOff } from "lucide-react";
import { useI18n } from "@/components/language-provider";

export function AmlRefusalBanner({ reason }: { reason: string }) {
  const { t } = useI18n();
  return (
    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-5">
      <div className="flex items-start gap-3">
        <ShieldOff className="mt-0.5 h-5 w-5 text-red-400" />
        <div>
          <p className="text-sm font-medium text-red-300">{t("refusedTitle")}</p>
          <p className="mt-1 text-xs text-red-400/80">{t("refusedCode")}</p>
          <p className="mt-3 text-sm leading-6 text-slate-200">{reason}</p>
        </div>
      </div>
    </div>
  );
}

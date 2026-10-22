"use client";

import { toPng } from "html-to-image";
import { Download } from "lucide-react";
import { useRef } from "react";
import { RiskBadge } from "@/components/RiskBadge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";
import type { AnalysisResult } from "@/types";

export function RiskPassportCard({ result }: { result: AnalysisResult }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);

  const download = async () => {
    if (!ref.current) return;
    const dataUrl = await toPng(ref.current, { cacheBust: true, pixelRatio: 2, backgroundColor: "#0f172a" });
    const link = document.createElement("a");
    link.download = `${result.caseId}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="space-y-3">
      <div ref={ref} className="rounded-lg border border-slate-800 bg-slate-950 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{t("passportTitle")}</p>
            <p className="mt-1 font-mono text-lg text-slate-100">{result.caseId}</p>
          </div>
          <RiskBadge level={result.scoring.riskLevel} language={result.language} />
        </div>
        <dl className="mt-5 grid gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">{t("riskScore")}</dt>
            <dd className="font-medium text-slate-100">{result.scoring.riskScore}/100</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">{t("typology")}</dt>
            <dd className="text-right text-slate-100">{result.scoring.primaryTypology}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t("indicators")}</dt>
            <dd className="mt-2 space-y-1 text-slate-300">
              {result.scoring.matchedIndicators.length === 0 ? (
                <p>—</p>
              ) : (
                result.scoring.matchedIndicators.slice(0, 6).map((item) => (
                  <p key={item.id}>· {item.label}</p>
                ))
              )}
            </dd>
          </div>
        </dl>
        {result.remediation.length > 0 && (
          <ol className="mt-5 list-decimal space-y-1 pl-4 text-sm text-slate-300">
            {result.remediation.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
      </div>
      <Button variant="outline" onClick={() => void download()}>
        <Download className="h-4 w-4" />
        {t("downloadPassport")}
      </Button>
    </div>
  );
}

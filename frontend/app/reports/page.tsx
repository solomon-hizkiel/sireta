"use client";

import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/components/language-provider";
import { mergeCases } from "@/lib/cases-local";
import { categoryLabel } from "@/lib/i18n";
import type { RiskCategory, SavedCase } from "@/types";

const CATS: RiskCategory[] = [
  "thirdPartyFunds",
  "impersonation",
  "urgency",
  "credential",
  "financial",
  "reward",
];

export default function ReportsPage() {
  const { language, t } = useI18n();
  const [cases, setCases] = useState<SavedCase[]>([]);

  useEffect(() => {
    void fetch("/api/cases")
      .then((res) => res.json())
      .then((data: { cases?: SavedCase[] }) => setCases(mergeCases(data.cases ?? [])));
  }, []);

  const stats = useMemo(() => {
    const high = cases.filter((c) => c.riskLevel === "high" || c.riskLevel === "critical").length;
    const counts = Object.fromEntries(CATS.map((c) => [c, 0])) as Record<RiskCategory, number>;
    for (const item of cases) {
      for (const indicator of item.matchedIndicators) {
        counts[indicator.category] += 1;
      }
    }
    const top = [...CATS].sort((a, b) => counts[b] - counts[a])[0];
    return {
      total: cases.length,
      highShare: cases.length ? Math.round((high / cases.length) * 100) : 0,
      counts,
      top,
    };
  }, [cases]);

  const max = Math.max(1, ...Object.values(stats.counts));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("reportsTitle")}</h1>
        <p className="mt-2 text-sm text-slate-400">{t("reportsLead")}</p>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-lg border border-slate-800 bg-slate-950 p-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("checks")}</p>
          <p className="mt-2 text-3xl font-semibold text-white">{stats.total}</p>
        </article>
        <article className="rounded-lg border border-slate-800 bg-slate-950 p-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("highRiskShare")}</p>
          <p className="mt-2 text-3xl font-semibold text-amber-400">{stats.highShare}%</p>
        </article>
        <article className="rounded-lg border border-slate-800 bg-slate-950 p-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("topPattern")}</p>
          <p className="mt-2 text-lg font-medium text-white">{categoryLabel(language, stats.top)}</p>
        </article>
      </section>
      <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
        <h2 className="text-sm font-medium text-white">{t("indicators")}</h2>
        <ul className="mt-5 space-y-3">
          {CATS.map((cat) => (
            <li key={cat}>
              <div className="mb-1 flex justify-between text-xs text-slate-400">
                <span>{categoryLabel(language, cat)}</span>
                <span>{stats.counts[cat]}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${(stats.counts[cat] / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { RiskBadge } from "@/components/RiskBadge";
import { useI18n } from "@/components/language-provider";
import { mergeCases } from "@/lib/cases-local";
import { t as translate } from "@/lib/i18n";
import type { RiskLevel, SavedCase, CaseStatus } from "@/types";

export default function CasesPage() {
  const { language, t } = useI18n();
  const [cases, setCases] = useState<SavedCase[]>([]);
  const [level, setLevel] = useState<"all" | RiskLevel>("all");
  const [status, setStatus] = useState<"all" | CaseStatus>("all");

  useEffect(() => {
    void fetch("/api/cases")
      .then((res) => res.json())
      .then((data: { cases?: SavedCase[] }) => setCases(mergeCases(data.cases ?? [])));
  }, []);

  const filtered = useMemo(
    () =>
      cases.filter((item) => (level === "all" || item.riskLevel === level) && (status === "all" || item.status === status)),
    [cases, level, status],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("casesTitle")}</h1>
        <p className="mt-2 text-sm text-slate-400">{t("casesLead")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["all", "low", "medium", "high", "critical"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setLevel(value)}
            className={`rounded-lg border px-3 py-1.5 text-xs ${
              level === value ? "border-blue-500 bg-blue-600 text-white" : "border-slate-800 text-slate-400"
            }`}
          >
            {value === "all" ? t("filterAll") : translate(language, value)}
          </button>
        ))}
        {(["all", "open", "reviewed", "resolved"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setStatus(value)}
            className={`rounded-lg border px-3 py-1.5 text-xs ${
              status === value ? "border-blue-500 bg-blue-600 text-white" : "border-slate-800 text-slate-400"
            }`}
          >
            {value === "all" ? t("statusAll") : translate(language, value)}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500">{t("emptyCases")}</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">{t("casesTitle")}</th>
                <th className="px-4 py-3">{t("riskScore")}</th>
                <th className="px-4 py-3">{t("typology")}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.caseId} className="border-t border-slate-800 bg-[#0b132b]">
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{item.caseId}</td>
                  <td className="px-4 py-3">
                    <p className="text-slate-100">{item.title}</p>
                    <p className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <RiskBadge level={item.riskLevel} language={language} />
                      <span className="text-slate-400">{item.riskScore}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{item.typology}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {translate(language, item.status)} · {translate(language, item.source === "neon" ? "sourceNeon" : item.source === "seed" ? "sourceSeed" : "sourceLocal")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

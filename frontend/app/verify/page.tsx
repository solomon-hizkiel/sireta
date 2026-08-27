"use client";

import { useEffect, useMemo, useState } from "react";
import { VerifyBadge } from "@/components/RiskBadge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";
import { runVerify } from "@sireta/backend/verify";
import type { AnalysisResult, VerifyResult } from "@/types";

const LAST_KEY = "sireta.lastAnalysis";

export default function VerifyPage() {
  const { language, t } = useI18n();
  const [identity, setIdentity] = useState("");
  const [recipient, setRecipient] = useState("");
  const [link, setLink] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_KEY);
      if (!raw) return;
      const analysis = JSON.parse(raw) as AnalysisResult;
      setIdentity(analysis.inputText.slice(0, 280));
      setRecipient(analysis.graph.nodes.find((n) => n.kind === "mule")?.detail ?? "");
      setLink(analysis.graph.nodes.find((n) => n.kind === "intermediary")?.detail ?? "");
      setContext(analysis.inputText);
      if (analysis.verify) setResult(analysis.verify);
    } catch {
      /* ignore */
    }
  }, []);

  const labels = useMemo(
    () => ({
      verified: t("verified"),
      needs_review: t("needsReview"),
      high_risk: t("highRisk"),
    }),
    [t],
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("verifyTitle")}</h1>
        <p className="mt-2 text-sm text-slate-400">{t("verifyLead")}</p>
      </div>
      <form
        className="space-y-4 rounded-lg border border-slate-800 bg-slate-950 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(runVerify({ identity, recipient, link, context, language }));
        }}
      >
        <label className="block text-sm text-slate-300">
          {t("checkIdentity")}
          <span className="mt-1 block text-xs text-slate-500">{t("identityHint")}</span>
          <textarea
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            rows={3}
            className="mt-2 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm text-slate-300">
          {t("checkRecipient")}
          <span className="mt-1 block text-xs text-slate-500">{t("recipientHint")}</span>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm text-slate-300">
          {t("checkLink")}
          <span className="mt-1 block text-xs text-slate-500">{t("linkHint")}</span>
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm text-slate-300">
          {t("checkContext")}
          <span className="mt-1 block text-xs text-slate-500">{t("contextHint")}</span>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={4}
            className="mt-2 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm"
          />
        </label>
        <Button type="submit">{t("runVerify")}</Button>
      </form>

      {result && (
        <section className="space-y-3">
          <VerifyBadge state={result.overall} label={labels[result.overall]} />
          <div className="grid gap-3 md:grid-cols-2">
            {result.checks.map((check) => (
              <article key={check.id} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium text-white">{check.title}</h2>
                  <VerifyBadge state={check.state} label={labels[check.state]} />
                </div>
                <p className="mt-2 text-sm text-slate-400">{check.summary}</p>
                {check.signals.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-slate-500">
                    {check.signals.map((signal) => (
                      <li key={signal}>· {signal}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

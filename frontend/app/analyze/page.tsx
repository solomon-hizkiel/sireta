"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AmlRefusalBanner } from "@/components/AmlRefusalBanner";
import { MuleVisualizer } from "@/components/MuleVisualizer";
import { RiskBadge } from "@/components/RiskBadge";
import { RiskPassportCard } from "@/components/RiskPassportCard";
import { ScannerInput } from "@/components/ScannerInput";
import { Stepper } from "@/components/Stepper";
import { VerifyBadge } from "@/components/RiskBadge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";
import { saveCaseLocal } from "@/lib/cases-local";
import { categoryLabel } from "@/lib/i18n";
import { runVerify } from "@sireta/backend/verify";
import type { AcousticFeatures, AnalysisResult, VerifyResult } from "@/types";

const LAST_KEY = "sireta.lastAnalysis";

export default function AnalyzePage() {
  const { language, t } = useI18n();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [text, setText] = useState("");
  const [acoustic, setAcoustic] = useState<AcousticFeatures | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [verify, setVerify] = useState<VerifyResult | null>(null);
  const [identity, setIdentity] = useState("");
  const [recipient, setRecipient] = useState("");
  const [link, setLink] = useState("");
  const [context, setContext] = useState("");

  const refused = Boolean(result?.aml?.refused);

  const analyze = async () => {
    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, language, acoustic }),
      });
      const data = (await res.json()) as AnalysisResult;
      setResult(data);
      sessionStorage.setItem(LAST_KEY, JSON.stringify(data));
      setIdentity(data.inputText.slice(0, 280));
      setRecipient(data.graph.nodes.find((n) => n.kind === "mule")?.detail ?? "");
      setLink(data.graph.nodes.find((n) => n.kind === "intermediary")?.detail ?? "");
      setContext(data.inputText);
      setVerify(data.verify ?? null);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const persist = async () => {
    if (!result) return;
    saveCaseLocal(result);
    await fetch("/api/cases", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(result),
    });
    setSaved(true);
  };

  const runChecks = () => {
    const next = runVerify({ identity, recipient, link, context, language });
    setVerify(next);
    setStep(2);
  };

  const verifyLabel = useMemo(
    () => ({
      verified: t("verified"),
      needs_review: t("needsReview"),
      high_risk: t("highRisk"),
    }),
    [t],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("analyzeTitle")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">{t("analyzeLead")}</p>
      </div>
      <Stepper current={step} />

      {step === 0 && (
        <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
          <ScannerInput value={text} onChange={setText} acoustic={acoustic} onAcoustic={setAcoustic} />
          <div className="mt-6">
            <Button disabled={!text.trim() || loading} onClick={() => void analyze()}>
              {loading ? t("analyzing") : t("runAnalyze")}
            </Button>
          </div>
        </section>
      )}

      {result && step >= 1 && (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            {refused && result.aml?.reason && <AmlRefusalBanner reason={result.aml.reason} />}
            <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <RiskBadge level={result.scoring.riskLevel} language={language} />
                <p className="text-2xl font-semibold text-white">{result.scoring.riskScore}</p>
                <p className="text-sm text-slate-500">{t("riskScore")}</p>
                <p className="text-sm text-slate-400">
                  {t("multiplier")}: {result.scoring.contextMultiplier.toFixed(2)}
                </p>
              </div>
              {acoustic && (
                <p className="mt-4 text-sm text-slate-400">
                  {t("acousticLabel")}: {acoustic.urgencySpike ? t("spikeYes") : t("spikeNo")} · {acoustic.pitchVarianceHz} Hz
                </p>
              )}
              <p className="mt-4 text-sm text-slate-300">{t("typology")}: {result.scoring.primaryTypology}</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                {result.scoring.categories.filter((c) => c.active).map((cat) => (
                  <li key={cat.category} className="flex justify-between gap-4 border-b border-slate-800/80 py-2">
                    <span>{categoryLabel(language, cat.category)}</span>
                    <span className="text-slate-500">{cat.raw}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
              <h2 className="text-sm font-medium text-white">{t("whyTitle")}</h2>
              {result.explanationSource === "template" && (
                <p className="mt-2 text-xs text-slate-500">{t("aiUnavailable")}</p>
              )}
              <p className="mt-3 text-sm leading-7 text-slate-300">{result.explanation}</p>
            </section>

            <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
              <h2 className="mb-4 text-sm font-medium text-white">{t("graphTitle")}</h2>
              <MuleVisualizer graph={result.graph} />
            </section>

            {step >= 2 && (
              <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
                <h2 className="text-sm font-medium text-white">{t("verifyTitle")}</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="text-xs text-slate-400">
                    {t("checkIdentity")}
                    <input
                      value={identity}
                      onChange={(e) => setIdentity(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm text-slate-100"
                    />
                  </label>
                  <label className="text-xs text-slate-400">
                    {t("checkRecipient")}
                    <input
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm text-slate-100"
                    />
                  </label>
                  <label className="text-xs text-slate-400">
                    {t("checkLink")}
                    <input
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm text-slate-100"
                    />
                  </label>
                  <label className="text-xs text-slate-400">
                    {t("checkContext")}
                    <input
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-[#0b132b] px-3 py-2 text-sm text-slate-100"
                    />
                  </label>
                </div>
                <Button className="mt-4" variant="outline" onClick={runChecks}>
                  {t("runVerify")}
                </Button>
                {verify && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {verify.checks.map((check) => (
                      <article key={check.id} className="rounded-lg border border-slate-800 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm text-slate-100">{check.title}</p>
                          <VerifyBadge state={check.state} label={verifyLabel[check.state]} />
                        </div>
                        <p className="mt-2 text-xs leading-5 text-slate-400">{check.summary}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {step >= 3 && (
              <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
                <h2 className="text-sm font-medium text-white">{t("decideTitle")}</h2>
                <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-slate-300">
                  {result.remediation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          <aside className="space-y-4">
            <RiskPassportCard result={result} />
            <div className="flex flex-col gap-2">
              {step === 1 && (
                <Button onClick={() => setStep(2)}>{t("continueVerify")}</Button>
              )}
              {step === 2 && (
                <Button onClick={() => setStep(3)}>{t("stepDecide")}</Button>
              )}
              <Button variant="outline" onClick={() => void persist()} disabled={saved}>
                {saved ? t("saved") : t("saveCase")}
              </Button>
              <Button asChild variant="ghost">
                <Link href="/verify">{t("navVerify")}</Link>
              </Button>
              {step > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setStep(0);
                    setResult(null);
                  }}
                >
                  {t("stepDescribe")}
                </Button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

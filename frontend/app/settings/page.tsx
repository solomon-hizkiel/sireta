"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";
import { clearLocalCases } from "@/lib/cases-local";
import { LANGUAGE_LABEL } from "@/lib/utils";
import type { HealthStatus, Language } from "@/types";

export default function SettingsPage() {
  const { language, setLanguage, t } = useI18n();
  const [health, setHealth] = useState<HealthStatus>({ groq: false, database: false });
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    void fetch("/api/health")
      .then((res) => res.json())
      .then((data: HealthStatus) => setHealth(data));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("settingsTitle")}</h1>
        <p className="mt-2 text-sm text-slate-400">{t("settingsLead")}</p>
      </div>
      <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
        <h2 className="text-sm font-medium text-white">{t("languagePref")}</h2>
        <div className="mt-3 flex gap-2">
          {(["en", "ru", "am"] as Language[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLanguage(code)}
              className={`rounded-lg border px-3 py-1.5 text-sm ${
                language === code ? "border-blue-500 bg-blue-600 text-white" : "border-slate-800 text-slate-400"
              }`}
            >
              {LANGUAGE_LABEL[code]}
            </button>
          ))}
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-lg border border-slate-800 bg-slate-950 p-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("groqStatus")}</p>
          <p className={`mt-2 text-sm ${health.groq ? "text-emerald-400" : "text-slate-400"}`}>
            {health.groq ? t("configured") : t("notConfigured")}
          </p>
        </article>
        <article className="rounded-lg border border-slate-800 bg-slate-950 p-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t("dbStatus")}</p>
          <p className={`mt-2 text-sm ${health.database ? "text-emerald-400" : "text-slate-400"}`}>
            {health.database ? t("configured") : t("notConfigured")}
          </p>
        </article>
      </section>
      <p className="text-sm text-slate-500">{t("privacyNote")}</p>
      <Button
        variant="outline"
        onClick={() => {
          clearLocalCases();
          setCleared(true);
        }}
      >
        {cleared ? t("saved") : t("clearLocal")}
      </Button>
    </div>
  );
}

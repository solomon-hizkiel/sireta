"use client";

import { useI18n } from "@/components/language-provider";

export default function HowItWorksPage() {
  const { t } = useI18n();
  const steps = [
    { title: t("how1Title"), body: t("how1Body") },
    { title: t("how2Title"), body: t("how2Body") },
    { title: t("how3Title"), body: t("how3Body") },
    { title: t("how4Title"), body: t("how4Body") },
  ];
  const privacy = [t("privacy1"), t("privacy2"), t("privacy3")];

  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("howTitle")}</h1>
        <p className="mt-2 text-sm text-slate-400">{t("howLead")}</p>
      </div>
      <ol className="space-y-4">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-lg border border-slate-800 bg-slate-950 p-5">
            <p className="text-xs uppercase tracking-wide text-blue-400">0{index + 1}</p>
            <h2 className="mt-2 text-base font-medium text-white">{step.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{step.body}</p>
          </li>
        ))}
      </ol>
      <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
        <h2 className="text-base font-medium text-white">{t("privacyTitle")}</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-400">
          {privacy.map((item) => (
            <li key={item}>· {item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

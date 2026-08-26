"use client";

import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, GitFork, ScanSearch } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";

export default function HomePage() {
  const { t } = useI18n();
  const features = [
    { icon: ScanSearch, title: t("feat1Title"), body: t("feat1Body") },
    { icon: BadgeCheck, title: t("feat2Title"), body: t("feat2Body") },
    { icon: GitFork, title: t("feat3Title"), body: t("feat3Body") },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl"
      >
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-blue-400">{t("eyebrow")}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {t("heroTitle")}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-400">{t("heroBody")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/analyze">
              {t("heroCta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/how-it-works">{t("heroSecondary")}</Link>
          </Button>
        </div>
      </motion.section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <article key={feature.title} className="rounded-lg border border-slate-800 bg-slate-950 p-5">
            <feature.icon className="h-5 w-5 text-blue-400" />
            <h2 className="mt-4 text-base font-medium text-white">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{feature.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-lg border border-slate-800 bg-slate-950 p-6 md:flex md:items-center md:justify-between md:gap-8">
        <div className="max-w-2xl">
          <h2 className="text-lg font-medium text-white">{t("muleTitle")}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">{t("muleBody")}</p>
        </div>
        <Button asChild variant="outline" className="mt-4 md:mt-0">
          <Link href="/analyze">{t("navAnalyze")}</Link>
        </Button>
      </section>
    </div>
  );
}

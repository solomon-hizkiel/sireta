"use client";

import { ShieldCheck } from "lucide-react";
import { useI18n } from "@/components/language-provider";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-auto border-t border-slate-800 bg-[#0b132b]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 text-slate-200">
          <ShieldCheck className="h-4 w-4 text-blue-500" />
          <span className="font-medium">Sireta</span>
          <span className="text-slate-500">v4.0</span>
        </div>
        <p>{t("footerPrivacy")}</p>
        <p>{t("footerIoFs")}</p>
      </div>
    </footer>
  );
}

"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";
import { cn, LANGUAGE_LABEL } from "@/lib/utils";
import type { Language } from "@/types";

const LANGS: Language[] = ["en", "ru", "am"];

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useI18n();

  const links = [
    { href: "/how-it-works", label: t("navHow") },
    { href: "/cases", label: t("navCases") },
    { href: "/reports", label: t("navReports") },
    { href: "/verify", label: t("navVerify") },
    { href: "/settings", label: t("navSettings") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0b132b]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-slate-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-950">
            <ShieldCheck className="h-4 w-4 text-blue-500" />
          </span>
          <span className="font-semibold tracking-tight">Sireta</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-slate-400 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn("hover:text-slate-100", pathname === link.href && "text-slate-100")}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-800 p-0.5">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                className={cn(
                  "rounded-md px-2 py-1 text-xs",
                  language === code ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white",
                )}
              >
                {LANGUAGE_LABEL[code]}
              </button>
            ))}
          </div>
          <Button asChild size="sm">
            <Link href="/analyze">{t("navAnalyze")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Language, RiskLevel } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function nextCaseId(seq = Date.now() % 100000): string {
  return `SRT-2026-${String(seq).padStart(5, "0")}`;
}

export function titleFromText(text: string, fallback = "Untitled case"): string {
  const line = text
    .split(/\n+/)
    .map((s) => s.trim())
    .find(Boolean);
  if (!line) return fallback;
  return line.length > 72 ? `${line.slice(0, 69)}…` : line;
}

export function riskFromScore(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "medium";
  return "low";
}

export const LANGUAGE_LABEL: Record<Language, string> = {
  en: "EN",
  ru: "RU",
  am: "AM",
};

export function isLanguage(value: string | null): value is Language {
  return value === "en" || value === "ru" || value === "am";
}

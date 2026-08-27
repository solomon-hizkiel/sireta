import { seedCases } from "@sireta/ai/samples";
import type { AnalysisResult, SavedCase } from "@/types";

const STORAGE_KEY = "sireta.cases.v1";

function readLocal(): SavedCase[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedCase[];
  } catch {
    return [];
  }
}

function writeLocal(cases: SavedCase[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
}

export function mergeCases(remote: SavedCase[]): SavedCase[] {
  const local = readLocal();
  const byId = new Map<string, SavedCase>();
  for (const item of [...seedCases(), ...remote, ...local]) {
    byId.set(item.caseId, item);
  }
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveCaseLocal(result: AnalysisResult): SavedCase {
  const now = new Date().toISOString();
  const saved: SavedCase = {
    id: result.caseId,
    caseId: result.caseId,
    title: result.title,
    inputText: result.inputText,
    riskScore: result.scoring.riskScore,
    riskLevel: result.scoring.riskLevel,
    status: "open",
    typology: result.scoring.primaryTypology,
    language: result.language,
    matchedIndicators: result.scoring.matchedIndicators,
    graph: result.graph,
    acoustic: result.acoustic ?? null,
    explanation: result.explanation,
    remediation: result.remediation,
    createdAt: now,
    updatedAt: now,
    source: "local",
  };
  const next = [saved, ...readLocal().filter((c) => c.caseId !== saved.caseId)];
  writeLocal(next);
  return saved;
}

export function clearLocalCases() {
  window.localStorage.removeItem(STORAGE_KEY);
}

export { STORAGE_KEY };

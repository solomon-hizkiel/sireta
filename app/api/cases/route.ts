import { Prisma } from "@/generated/prisma/client";
import { groqConfigured } from "@/lib/groq";
import { getPrisma } from "@/lib/prisma";
import { seedCases } from "@/lib/samples";
import type { AnalysisResult, SavedCase } from "@/types";

function asCase(row: {
  id: string;
  caseId: string;
  title: string;
  inputText: string;
  riskScore: number;
  riskLevel: string;
  status: string;
  typology: string;
  language: string;
  matchedIndicators: Prisma.JsonValue;
  graph: Prisma.JsonValue | null;
  acoustic: Prisma.JsonValue | null;
  explanation: string | null;
  remediation: Prisma.JsonValue;
  createdAt: Date;
  updatedAt: Date;
}): SavedCase {
  return {
    id: row.id,
    caseId: row.caseId,
    title: row.title,
    inputText: row.inputText,
    riskScore: row.riskScore,
    riskLevel: row.riskLevel as SavedCase["riskLevel"],
    status: row.status as SavedCase["status"],
    typology: row.typology,
    language: row.language as SavedCase["language"],
    matchedIndicators: (row.matchedIndicators as unknown as SavedCase["matchedIndicators"]) ?? [],
    graph: (row.graph as unknown as SavedCase["graph"]) ?? null,
    acoustic: (row.acoustic as unknown as SavedCase["acoustic"]) ?? null,
    explanation: row.explanation,
    remediation: (row.remediation as unknown as string[]) ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    source: "neon",
  };
}

export async function GET() {
  const prisma = getPrisma();
  if (!prisma) {
    return Response.json({ cases: seedCases(), database: false, groq: groqConfigured() });
  }
  try {
    const rows = await prisma.case.findMany({ orderBy: { createdAt: "desc" } });
    const cases = rows.length ? rows.map(asCase) : seedCases();
    return Response.json({ cases, database: true, groq: groqConfigured() });
  } catch {
    return Response.json({ cases: seedCases(), database: false, groq: groqConfigured() });
  }
}

export async function POST(request: Request) {
  const result = (await request.json()) as AnalysisResult;
  const prisma = getPrisma();
  if (!prisma) {
    return Response.json({ saved: false, database: false });
  }
  try {
    const row = await prisma.case.upsert({
      where: { caseId: result.caseId },
      create: {
        caseId: result.caseId,
        title: result.title,
        inputText: result.inputText,
        riskScore: result.scoring.riskScore,
        riskLevel: result.scoring.riskLevel,
        status: "open",
        typology: result.scoring.primaryTypology,
        language: result.language,
        matchedIndicators: result.scoring.matchedIndicators as unknown as Prisma.InputJsonValue,
        graph: result.graph as unknown as Prisma.InputJsonValue,
        acoustic: result.acoustic
          ? (result.acoustic as unknown as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        explanation: result.explanation,
        remediation: result.remediation as unknown as Prisma.InputJsonValue,
      },
      update: {
        title: result.title,
        riskScore: result.scoring.riskScore,
        riskLevel: result.scoring.riskLevel,
        typology: result.scoring.primaryTypology,
        explanation: result.explanation,
        remediation: result.remediation as unknown as Prisma.InputJsonValue,
      },
    });
    return Response.json({ saved: true, database: true, case: asCase(row) });
  } catch {
    return Response.json({ saved: false, database: false });
  }
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as { caseId?: string; status?: string };
  const prisma = getPrisma();
  if (!prisma || !body.caseId || !body.status) {
    return Response.json({ updated: false });
  }
  try {
    const row = await prisma.case.update({
      where: { caseId: body.caseId },
      data: { status: body.status },
    });
    return Response.json({ updated: true, case: asCase(row) });
  } catch {
    return Response.json({ updated: false });
  }
}


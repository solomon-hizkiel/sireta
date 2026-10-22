import { groqConfigured, transcribeAudio } from "@sireta/ai/groq";
import { isLanguage } from "@sireta/ai/ids";
import type { AcousticFeatures, AnalyzeRequestBody, AnalysisResult, Language } from "@sireta/ai/types";
import { databaseConfigured } from "@sireta/database";
import { runAnalysis } from "./analyze";
import { listCases, saveCase, updateCaseStatus } from "./cases";

export async function postAnalyze(request: Request): Promise<Response> {
  let body: AnalyzeRequestBody;
  try {
    body = (await request.json()) as AnalyzeRequestBody;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim()) {
    return Response.json({ error: "Text is required." }, { status: 400 });
  }
  const language: Language = isLanguage(body.language) ? body.language : "en";
  const acoustic: AcousticFeatures | null = body.acoustic ?? null;
  const result = await runAnalysis({ text, language, acoustic, title: body.title });
  return Response.json(result);
}

export async function getCases(): Promise<Response> {
  return Response.json(await listCases());
}

export async function postCase(request: Request): Promise<Response> {
  const result = (await request.json()) as AnalysisResult;
  return Response.json(await saveCase(result));
}

export async function patchCase(request: Request): Promise<Response> {
  const body = (await request.json()) as { caseId?: string; status?: string };
  return Response.json(await updateCaseStatus(body.caseId ?? "", body.status ?? ""));
}

export async function postVoiceAnalyze(request: Request): Promise<Response> {
  const form = await request.formData();
  const file = form.get("audio");
  if (!(file instanceof File)) {
    return Response.json({ error: "audio file required" }, { status: 400 });
  }
  if (!groqConfigured()) {
    return Response.json({ transcript: null, groq: false });
  }
  const transcript = await transcribeAudio(file);
  return Response.json({ transcript, groq: true });
}

export async function getHealth(): Promise<Response> {
  return Response.json({
    groq: groqConfigured(),
    database: databaseConfigured(),
  });
}

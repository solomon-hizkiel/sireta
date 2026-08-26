import { runAnalysis } from "@/lib/analyze";
import type { AcousticFeatures, AnalyzeRequestBody, Language } from "@/types";
import { isLanguage } from "@/lib/utils";

export async function POST(request: Request) {
  const body = (await request.json()) as AnalyzeRequestBody;
  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim()) {
    return Response.json({ error: "Text is required." }, { status: 400 });
  }
  const language: Language = isLanguage(body.language) ? body.language : "en";
  const acoustic: AcousticFeatures | null = body.acoustic ?? null;
  const result = await runAnalysis({ text, language, acoustic, title: body.title });
  return Response.json(result);
}

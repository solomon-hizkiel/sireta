import { checkAmlGuardrail } from "@sireta/ai/aml-guardrail";
import { explainWithGroq } from "@sireta/ai/groq";
import { nextCaseId, titleFromText } from "@sireta/ai/ids";
import { parseP2PGraph } from "@sireta/ai/p2p-parser";
import { scoreText } from "@sireta/ai/scoring-engine";
import type { AcousticFeatures, AnalysisResult, Language } from "@sireta/ai/types";
import { verifyFromAnalysis } from "./verify-engine";

export async function runAnalysis(input: {
  text: string;
  language: Language;
  acoustic?: AcousticFeatures | null;
  title?: string;
}): Promise<AnalysisResult> {
  const text = input.text.trim();
  const language = input.language;
  const aml = checkAmlGuardrail(text, language);
  const scoring = scoreText(text, language);
  const graph = parseP2PGraph(text, language);
  const verify = verifyFromAnalysis(text, language, scoring);

  if (aml.refused) {
    return {
      caseId: nextCaseId(),
      title: input.title || titleFromText(text),
      language,
      inputText: text,
      scoring,
      graph,
      explanation: aml.reason ?? "",
      explanationSource: "template",
      remediation: [],
      acoustic: input.acoustic ?? null,
      aml,
      verify,
    };
  }

  const llm = await explainWithGroq(text, scoring, language);
  return {
    caseId: nextCaseId(),
    title: input.title || titleFromText(text),
    language,
    inputText: text,
    scoring,
    graph,
    explanation: llm.explanation,
    explanationSource: llm.source,
    remediation: llm.remediation,
    acoustic: input.acoustic ?? null,
    aml,
    verify,
  };
}

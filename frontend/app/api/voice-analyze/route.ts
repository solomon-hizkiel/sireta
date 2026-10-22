import { postVoiceAnalyze } from "@sireta/backend";

export async function POST(request: Request) {
  return postVoiceAnalyze(request);
}

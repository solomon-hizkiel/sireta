import { postAnalyze } from "@sireta/backend";

export async function POST(request: Request) {
  return postAnalyze(request);
}

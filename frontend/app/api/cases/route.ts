import { getCases, patchCase, postCase } from "@sireta/backend";

export async function GET() {
  return getCases();
}

export async function POST(request: Request) {
  return postCase(request);
}

export async function PATCH(request: Request) {
  return patchCase(request);
}

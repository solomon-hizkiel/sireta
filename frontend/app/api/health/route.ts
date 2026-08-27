import { getHealth } from "@sireta/backend";

export async function GET() {
  return getHealth();
}

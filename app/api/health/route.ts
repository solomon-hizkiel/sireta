import { groqConfigured } from "@/lib/groq";
import { databaseConfigured } from "@/lib/prisma";

export async function GET() {
  return Response.json({
    groq: groqConfigured(),
    database: databaseConfigured(),
  });
}

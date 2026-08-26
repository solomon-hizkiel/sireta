import { groqConfigured, transcribeAudio } from "@/lib/groq";

export async function POST(request: Request) {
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

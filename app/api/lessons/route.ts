import { NextResponse } from "next/server";
import { generateStructured, GenerationError } from "@/src/lib/claude";
import { validCodes } from "@/src/lib/curriculum";
import { lessonPrompt } from "@/src/lib/prompts";
import { LessonPlanSchema, LessonRequestSchema } from "@/src/lib/schemas";

export const maxDuration = 300;

export async function POST(request: Request) {
  const parsed = LessonRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "The lesson request was incomplete." }, { status: 400 });
  }
  const req = parsed.data;
  req.lesson.objectiveCodes = validCodes(req.lesson.objectiveCodes);

  try {
    const plan = await generateStructured(LessonPlanSchema, lessonPrompt(req));
    const codes = validCodes(plan.objectiveCodes);
    return NextResponse.json({
      plan: { ...plan, objectiveCodes: codes.length ? codes : req.lesson.objectiveCodes },
    });
  } catch (error) {
    if (error instanceof GenerationError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error(error);
    return NextResponse.json({ error: "Something went wrong while writing the lesson." }, { status: 500 });
  }
}

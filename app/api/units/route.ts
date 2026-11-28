import { NextResponse } from "next/server";
import { generateStructured, GenerationError } from "@/src/lib/claude";
import { validCodes } from "@/src/lib/curriculum";
import { unitPrompt } from "@/src/lib/prompts";
import { UnitPlanSchema, UnitRequestSchema } from "@/src/lib/schemas";

export const maxDuration = 300;

export async function POST(request: Request) {
  const parsed = UnitRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form: some details are missing or too long." }, { status: 400 });
  }
  const req = { ...parsed.data, objectiveCodes: validCodes(parsed.data.objectiveCodes) };

  try {
    const unit = await generateStructured(UnitPlanSchema, unitPrompt(req));
    // Guard against invented curriculum references.
    const lessons = unit.lessons.map((lesson) => ({ ...lesson, objectiveCodes: validCodes(lesson.objectiveCodes) }));
    return NextResponse.json({ unit: { ...unit, lessons } });
  } catch (error) {
    if (error instanceof GenerationError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error(error);
    return NextResponse.json({ error: "Something went wrong while planning the unit." }, { status: 500 });
  }
}

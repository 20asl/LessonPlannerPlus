import type { LessonPlanDraft, LessonRequest } from "./schemas";
import type { ClassProfile, StoredLesson, StoredUnit } from "./types";

const REFLECTION_LABELS: Record<string, string> = {
  "went-well": "went well",
  "too-hard": "was too hard for many pupils",
  "too-easy": "was too easy for many pupils",
  "ran-out-of-time": "ran out of time",
};

export function buildLessonRequest(
  unit: StoredUnit,
  lesson: StoredLesson,
  profile: ClassProfile,
  revision = "",
): LessonRequest {
  const reflections = unit.lessons
    .filter((l) => l.taught && l.number < lesson.number)
    .map((l) => {
      const tags = l.taught!.reflection.map((r) => REFLECTION_LABELS[r] ?? r).join(", ");
      return `Lesson ${l.number} (${l.title}): ${tags || "taught"}${l.taught!.notes ? `. Notes: ${l.taught!.notes}` : ""}`;
    });

  return {
    unit: { title: unit.title, overview: unit.overview, finalOutcome: unit.finalOutcome, classText: unit.classText },
    lesson: {
      number: lesson.number,
      title: lesson.title,
      focus: lesson.focus,
      objectiveCodes: lesson.objectiveCodes,
      summary: lesson.summary,
    },
    sequence: unit.lessons.map((l) => `${l.title}: ${l.summary}`),
    reflections,
    revision,
    profile,
  };
}

export function withPlan(unit: StoredUnit, number: number, plan: LessonPlanDraft): StoredUnit {
  return {
    ...unit,
    lessons: unit.lessons.map((l) =>
      l.number === number ? { ...l, plan, generatedAt: new Date().toISOString() } : l,
    ),
  };
}

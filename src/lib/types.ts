import type { ClassProfile, LessonPlanDraft, UnitPlanDraft } from "./schemas";

export type { ClassProfile };

export type Reflection = "went-well" | "too-hard" | "too-easy" | "ran-out-of-time";

export interface StoredLesson {
  number: number;
  title: string;
  focus: UnitPlanDraft["lessons"][number]["focus"];
  objectiveCodes: string[];
  summary: string;
  plan?: LessonPlanDraft;
  generatedAt?: string;
  taught?: { date: string; reflection: Reflection[]; notes: string };
}

export interface StoredUnit {
  id: string;
  createdAt: string;
  updatedAt: string;
  term: "Autumn" | "Spring" | "Summer";
  topic: string;
  textType: string;
  classText: string;
  title: string;
  overview: string;
  finalOutcome: string;
  textSuggestions: string[];
  lessons: StoredLesson[];
}

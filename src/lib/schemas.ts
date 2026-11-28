import { z } from "zod";

/** What the model returns when planning a unit (medium-term plan). */
export const UnitPlanSchema = z.object({
  title: z.string().describe("Short unit title, e.g. 'Persuasive letters: saving our local library'"),
  overview: z.string().describe("2–4 sentences on the unit's purpose and how the sequence builds"),
  finalOutcome: z.string().describe("The extended piece or performance pupils produce at the end"),
  textSuggestions: z
    .array(z.string())
    .describe("Suggested class texts or text types; real published titles only if confident they exist"),
  lessons: z.array(
    z.object({
      title: z.string(),
      focus: z.enum(["reading", "writing", "grammar", "spelling", "spoken language", "assessment"]),
      objectiveCodes: z.array(z.string()).describe("Codes from the curriculum list only"),
      summary: z.string().describe("1–2 sentences: what pupils learn and do"),
    }),
  ),
});
export type UnitPlanDraft = z.infer<typeof UnitPlanSchema>;

/** What the model returns for a single lesson (short-term plan). */
export const LessonPlanSchema = z.object({
  title: z.string(),
  learningObjective: z.string().describe("Starts 'To…', e.g. 'To use the passive voice to create a formal tone'"),
  objectiveCodes: z.array(z.string()).describe("Codes from the curriculum list only"),
  successCriteria: z.array(z.string()).describe("Pupil-friendly 'I can…' statements, 3–5 items"),
  keyVocabulary: z.array(z.object({ term: z.string(), meaning: z.string() })),
  subjectKnowledge: z
    .string()
    .describe("Accurate teacher subject knowledge, definitions and common misconceptions"),
  phases: z
    .array(
      z.object({
        name: z.string().describe("e.g. Starter, Teaching input, Guided practice, Independent task, Plenary"),
        minutes: z.number().describe("Whole minutes"),
        teacher: z.string().describe("What the teacher does and says, including key questions"),
        pupils: z.string().describe("What pupils do"),
      }),
    )
    .describe("Phases whose minutes add up to the lesson length"),
  modelText: z
    .string()
    .describe("An original model text / WAGOLL or worked example for the lesson; empty string if not needed"),
  differentiation: z.object({
    support: z.string(),
    core: z.string(),
    greaterDepth: z.string(),
  }),
  adaptations: z.object({
    send: z.string().describe("Adaptations for pupils with SEND, based on the class profile"),
    eal: z.string().describe("Adaptations for pupils with EAL"),
  }),
  assessment: z.object({
    hingeQuestion: z.string().describe("A multiple-choice hinge question with the answer and why the distractors are wrong"),
    exitTicket: z.string(),
    lookFors: z.array(z.string()).describe("What the teacher looks for in books to judge success"),
  }),
  resources: z.array(z.string()),
});
export type LessonPlanDraft = z.infer<typeof LessonPlanSchema>;

/** Request bodies sent from the browser to the API routes. */
export const ClassProfileSchema = z.object({
  className: z.string().max(80).default(""),
  lessonMinutes: z.number().int().min(20).max(120).default(60),
  notes: z.string().max(3000).default(""),
});
export type ClassProfile = z.infer<typeof ClassProfileSchema>;

export const UnitRequestSchema = z.object({
  topic: z.string().min(2).max(300),
  textType: z.string().max(200).default(""),
  classText: z.string().max(300).default(""),
  objectiveCodes: z.array(z.string()).max(40).default([]),
  lessonCount: z.number().int().min(1).max(25),
  extraNotes: z.string().max(2000).default(""),
  profile: ClassProfileSchema,
});
export type UnitRequest = z.infer<typeof UnitRequestSchema>;

export const LessonRequestSchema = z.object({
  unit: z.object({
    title: z.string().max(300),
    overview: z.string().max(3000),
    finalOutcome: z.string().max(1000),
    classText: z.string().max(300).default(""),
  }),
  lesson: z.object({
    number: z.number().int().min(1),
    title: z.string().max(300),
    focus: z.string().max(50),
    objectiveCodes: z.array(z.string()).max(20),
    summary: z.string().max(2000),
  }),
  /** Titles + summaries of the whole sequence, so the lesson knows where it sits. */
  sequence: z.array(z.string().max(600)).max(30),
  /** Reflections the teacher recorded after teaching earlier lessons in this unit. */
  reflections: z.array(z.string().max(1000)).max(30).default([]),
  /** Optional instruction when regenerating, e.g. "make the starter more active". */
  revision: z.string().max(1000).default(""),
  profile: ClassProfileSchema,
});
export type LessonRequest = z.infer<typeof LessonRequestSchema>;

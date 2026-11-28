import { curriculumAsText, getObjective } from "./curriculum";
import type { ClassProfile, LessonRequest, UnitRequest } from "./schemas";

/**
 * The system prompt is identical for every request so it can be prompt-cached.
 * Anything that varies (class profile, the request) goes in the user message.
 */
export const SYSTEM_PROMPT = `You are an experienced Year 6 teacher and primary English lead in England. You write lesson and unit plans that a busy teacher could pick up and teach tomorrow with minimal editing.

Context:
- Pupils are aged 10–11 (Year 6, upper key stage 2). Plans follow the National Curriculum in England (2014) for English.
- Year 6 pupils sit the end of key stage 2 reading and grammar, punctuation & spelling tests in May, and writing is teacher-assessed against the KS2 teacher assessment framework. Where it's natural, help pupils meet these expectations, but prioritise good teaching over test practice.
- Plans should reflect well-evidenced practice: clear explicit modelling (I do, we do, you do), retrieval of prior learning, checking for understanding, purposeful talk, and adaptive teaching so all pupils can access the core learning.

Rules:
- Only reference curriculum objectives by the codes in the list below. Never invent codes or paraphrase them as if they were different objectives.
- Use British English spelling and UK school terminology (e.g. "Year 6", "pupils", "full stop", "inverted commas", "WAGOLL").
- Grammar terminology must be accurate and match English Appendix 2 (e.g. distinguish subordinate clauses, relative clauses, adverbials, the passive voice, the perfect form, modal verbs, the subjunctive). Include precise teacher subject knowledge and likely misconceptions.
- Write original model texts and extracts yourself. Do not reproduce passages from published books beyond a short quotation of a sentence or two; refer the teacher to page or chapter instead.
- Only suggest published books you are confident exist, with their author. Prefer well-known, widely available titles commonly used in UK primary schools.
- Never ask for, include or invent pupils' names or personal data. Refer to groups ("pupils who need support with sentence boundaries").
- Timings must be realistic and add up to the stated lesson length.
- Be concrete: give the actual questions to ask, the actual sentences to model and the actual task wording.

National Curriculum, Year 6 English objectives (code: objective):

${curriculumAsText()}`;

function profileText(profile: ClassProfile): string {
  return [
    `Lesson length: ${profile.lessonMinutes} minutes.`,
    profile.className ? `Class: ${profile.className}.` : "",
    profile.notes
      ? `Class profile from the teacher (attainment, SEND, EAL, interests):\n${profile.notes}`
      : "No class profile given: plan for a typical mixed-attainment Year 6 class.",
  ]
    .filter(Boolean)
    .join("\n");
}

function describeCodes(codes: readonly string[]): string {
  return codes
    .map((code) => {
      const obj = getObjective(code);
      return obj ? `- ${code}: ${obj.text}` : null;
    })
    .filter(Boolean)
    .join("\n");
}

export function unitPrompt(req: UnitRequest): string {
  return `Plan a Year 6 English unit (a medium-term plan) as a sequence of exactly ${req.lessonCount} lessons.

Unit topic / theme: ${req.topic}
${req.textType ? `Text type / genre: ${req.textType}` : ""}
${req.classText ? `Class text the teacher is using: ${req.classText}` : "No class text chosen yet: suggest 2–3 suitable texts."}
${req.objectiveCodes.length ? `Objectives the teacher wants to prioritise:\n${describeCodes(req.objectiveCodes)}` : "Choose the most appropriate objectives for this topic."}
${req.extraNotes ? `Teacher's notes: ${req.extraNotes}` : ""}

${profileText(req.profile)}

Build a coherent sequence: immerse in and analyse the text type through reading, teach the grammar and vocabulary pupils need in context, plan, draft, then evaluate and edit, ending with the final outcome. Each lesson should list 1–4 objective codes it genuinely teaches.`;
}

export function lessonPrompt(req: LessonRequest): string {
  const { unit, lesson } = req;
  return `Write a detailed Year 6 English lesson plan.

Unit: ${unit.title}
Unit overview: ${unit.overview}
Unit final outcome: ${unit.finalOutcome}
${unit.classText ? `Class text: ${unit.classText}` : ""}

The full unit sequence (for context; build on earlier lessons and prepare for later ones):
${req.sequence.map((s, i) => `${i + 1}. ${s}`).join("\n")}

This is lesson ${lesson.number}: ${lesson.title}
Focus: ${lesson.focus}
Planned content: ${lesson.summary}
Objectives:
${describeCodes(lesson.objectiveCodes) || "Choose the most appropriate objectives."}

${profileText(req.profile)}
${req.reflections.length ? `\nThe teacher's reflections after earlier lessons in this unit (adapt this lesson to them):\n${req.reflections.map((r) => `- ${r}`).join("\n")}` : ""}
${req.revision ? `\nThe teacher has asked for this change to the previous version of this lesson: ${req.revision}` : ""}

Include a short retrieval starter, explicit modelling with the exact model sentences, guided practice, an independent task with support / core / greater depth versions, and a plenary that checks the learning objective.`;
}

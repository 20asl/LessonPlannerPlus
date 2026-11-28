import assert from "node:assert/strict";
import { test } from "node:test";
import { OBJECTIVES, STRANDS, curriculumAsText, validCodes } from "../src/lib/curriculum.ts";
import { computeCoverage } from "../src/lib/coverage.ts";
import { LessonPlanSchema, UnitPlanSchema } from "../src/lib/schemas.ts";

test("objective codes are unique and belong to a known strand", () => {
  const codes = OBJECTIVES.map((o) => o.code);
  assert.equal(new Set(codes).size, codes.length);
  const strandIds = new Set(STRANDS.map((s) => s.id));
  for (const obj of OBJECTIVES) assert.ok(strandIds.has(obj.strand), obj.code);
});

test("every strand has objectives", () => {
  for (const strand of STRANDS) assert.ok(OBJECTIVES.some((o) => o.strand === strand.id), strand.id);
});

test("validCodes drops invented codes, normalises and de-duplicates", () => {
  assert.deepEqual(validCodes(["GP-02", "gp-02", " RC-11 ", "XX-99", "GP-99"]), ["GP-02", "RC-11"]);
});

test("curriculum text lists every code for the model", () => {
  const text = curriculumAsText();
  for (const obj of OBJECTIVES) assert.ok(text.includes(`${obj.code}:`), obj.code);
});

test("coverage counts planned and taught lessons per objective", () => {
  const coverage = computeCoverage([
    {
      id: "u1", createdAt: "", updatedAt: "", term: "Autumn", topic: "t", textType: "", classText: "",
      title: "T", overview: "", finalOutcome: "", textSuggestions: [],
      lessons: [
        { number: 1, title: "a", focus: "grammar", objectiveCodes: ["GP-02", "GP-02"], summary: "", taught: { date: "2026-11-01", reflection: [], notes: "" } },
        { number: 2, title: "b", focus: "writing", objectiveCodes: ["GP-02", "CP-01"], summary: "" },
      ],
    },
  ]);
  assert.deepEqual(coverage.get("GP-02"), { planned: 2, taught: 1 });
  assert.deepEqual(coverage.get("CP-01"), { planned: 1, taught: 0 });
  assert.equal(coverage.get("RC-01"), undefined);
});

test("schemas accept a well-formed plan", () => {
  assert.ok(
    UnitPlanSchema.safeParse({
      title: "t", overview: "o", finalOutcome: "f", textSuggestions: [],
      lessons: [{ title: "l", focus: "grammar", objectiveCodes: ["GP-02"], summary: "s" }],
    }).success,
  );
  assert.ok(
    LessonPlanSchema.safeParse({
      title: "t", learningObjective: "To…", objectiveCodes: [], successCriteria: [], keyVocabulary: [],
      subjectKnowledge: "", phases: [{ name: "Starter", minutes: 10, teacher: "", pupils: "" }], modelText: "",
      differentiation: { support: "", core: "", greaterDepth: "" }, adaptations: { send: "", eal: "" },
      assessment: { hingeQuestion: "", exitTicket: "", lookFors: [] }, resources: [],
    }).success,
  );
});

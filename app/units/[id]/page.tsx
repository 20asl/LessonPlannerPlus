"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/src/lib/api";
import { getObjective } from "@/src/lib/curriculum";
import { buildLessonRequest, withPlan } from "@/src/lib/lessonRequest";
import type { LessonPlanDraft } from "@/src/lib/schemas";
import { useProfile, useUnit } from "@/src/lib/storage";
import type { StoredUnit } from "@/src/lib/types";

export default function UnitPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { unit, saveUnit, deleteUnit, hydrated } = useUnit(id);
  const [profile] = useProfile();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  if (!hydrated) return <p className="muted">Loading…</p>;
  if (!unit) return <p>Unit not found. <Link href="/">Back to units</Link></p>;

  async function generate(current: StoredUnit, number: number): Promise<StoredUnit> {
    const lesson = current.lessons.find((l) => l.number === number)!;
    const { plan } = await postJson<{ plan: LessonPlanDraft }>("/api/lessons", buildLessonRequest(current, lesson, profile));
    const next = withPlan(current, number, plan);
    saveUnit(next);
    return next;
  }

  async function generateOne(number: number) {
    setBusy(number);
    setError("");
    try {
      await generate(unit!, number);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  }

  async function generateAll() {
    setError("");
    let current = unit!;
    try {
      for (const lesson of current.lessons) {
        if (lesson.plan) continue;
        setBusy(lesson.number);
        current = await generate(current, lesson.number);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  }

  const missing = unit.lessons.filter((l) => !l.plan).length;

  return (
    <>
      <p className="small no-print"><Link href="/">← All units</Link></p>
      <div className="spread">
        <div>
          <h1>{unit.title}</h1>
          <p className="muted" style={{ margin: 0 }}>{unit.term} term · {unit.lessons.length} lessons{unit.classText ? ` · ${unit.classText}` : ""}</p>
        </div>
        <div className="row no-print">
          <select
            aria-label="Term"
            value={unit.term}
            onChange={(e) => saveUnit({ ...unit, term: e.target.value as StoredUnit["term"] })}
            style={{ width: "auto" }}
          >
            <option>Autumn</option>
            <option>Spring</option>
            <option>Summer</option>
          </select>
          <button onClick={() => window.print()}>Print unit</button>
          <button
            className="danger"
            onClick={() => {
              if (confirm("Delete this unit and all its lesson plans?")) {
                deleteUnit();
                router.push("/");
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <p style={{ marginTop: 0 }}>{unit.overview}</p>
        <p><strong>Final outcome:</strong> {unit.finalOutcome}</p>
        {unit.textSuggestions.length > 0 && (
          <p style={{ marginBottom: 0 }}>
            <strong>Suggested texts:</strong> {unit.textSuggestions.join("; ")}
            <br />
            <span className="small muted">Check suggested titles before buying. AI suggestions can occasionally be wrong.</span>
          </p>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        <div className="spread">
          <h2 style={{ margin: 0 }}>Lesson sequence</h2>
          {missing > 0 && (
            <button className="primary no-print" disabled={busy !== null} onClick={generateAll}>
              {busy !== null ? <><span className="spinner" /> Writing lesson {busy}…</> : `Generate all ${missing} remaining lessons`}
            </button>
          )}
        </div>
        <ol className="lesson-list">
          {unit.lessons.map((lesson) => (
            <li key={lesson.number}>
              <div className="spread">
                <div style={{ flex: 1, minWidth: 240 }}>
                  <strong>
                    {lesson.number}. {lesson.plan ? <Link href={`/units/${unit.id}/lessons/${lesson.number}`}>{lesson.title}</Link> : lesson.title}
                  </strong>
                  <div className="small">{lesson.summary}</div>
                  <div style={{ marginTop: "0.35rem" }}>
                    <span className="tag">{lesson.focus}</span>
                    {lesson.objectiveCodes.map((code) => (
                      <span key={code} className="tag" title={getObjective(code)?.text}>{code}</span>
                    ))}
                    {lesson.taught && <span className="tag good">taught {lesson.taught.date}</span>}
                  </div>
                </div>
                <div className="no-print">
                  {lesson.plan ? (
                    <Link className="button" href={`/units/${unit.id}/lessons/${lesson.number}`}>Open plan</Link>
                  ) : (
                    <button disabled={busy !== null} onClick={() => generateOne(lesson.number)}>
                      {busy === lesson.number ? <><span className="spinner" /> Writing…</> : "Generate lesson"}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

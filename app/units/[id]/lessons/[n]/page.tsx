"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { LessonPlanView } from "@/src/components/LessonPlanView";
import { postJson } from "@/src/lib/api";
import { downloadWord } from "@/src/lib/exportWord";
import { buildLessonRequest, withPlan } from "@/src/lib/lessonRequest";
import type { LessonPlanDraft } from "@/src/lib/schemas";
import { useProfile, useUnit } from "@/src/lib/storage";
import type { Reflection } from "@/src/lib/types";

const REFLECTIONS: { id: Reflection; label: string }[] = [
  { id: "went-well", label: "Went well" },
  { id: "too-hard", label: "Too hard" },
  { id: "too-easy", label: "Too easy" },
  { id: "ran-out-of-time", label: "Ran out of time" },
];

export default function LessonPage() {
  const { id, n } = useParams<{ id: string; n: string }>();
  const number = Number(n);
  const { unit, saveUnit, hydrated } = useUnit(id);
  const [profile] = useProfile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<LessonPlanDraft | null>(null);
  const [revision, setRevision] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reflection, setReflection] = useState<Reflection[]>([]);
  const [notes, setNotes] = useState("");

  if (!hydrated) return <p className="muted">Loading…</p>;
  const lesson = unit?.lessons.find((l) => l.number === number);
  if (!unit || !lesson) return <p>Lesson not found. <Link href="/">Back to units</Link></p>;

  const prev = unit.lessons.find((l) => l.number === number - 1);
  const next = unit.lessons.find((l) => l.number === number + 1);

  async function regenerate() {
    setBusy(true);
    setError("");
    try {
      const { plan } = await postJson<{ plan: LessonPlanDraft }>(
        "/api/lessons",
        buildLessonRequest(unit!, lesson!, profile, revision),
      );
      saveUnit(withPlan(unit!, number, plan));
      setRevision("");
      setEditing(false);
      setDraft(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  function saveEdits() {
    if (draft) {
      const cleaned: LessonPlanDraft = {
        ...draft,
        successCriteria: draft.successCriteria.filter((s) => s.trim()),
        resources: draft.resources.filter((s) => s.trim()),
        keyVocabulary: draft.keyVocabulary.filter((k) => k.term.trim()),
        assessment: { ...draft.assessment, lookFors: draft.assessment.lookFors.filter((s) => s.trim()) },
      };
      saveUnit(withPlan(unit!, number, cleaned));
    }
    setEditing(false);
    setDraft(null);
  }

  function markTaught() {
    saveUnit({
      ...unit!,
      lessons: unit!.lessons.map((l) =>
        l.number === number
          ? { ...l, taught: { date: new Date().toISOString().slice(0, 10), reflection, notes: notes.trim() } }
          : l,
      ),
    });
  }

  function unmarkTaught() {
    saveUnit({ ...unit!, lessons: unit!.lessons.map((l) => (l.number === number ? { ...l, taught: undefined } : l)) });
  }

  const heading = `${unit.title}: lesson ${number} of ${unit.lessons.length}${profile.className ? ` · ${profile.className}` : ""}`;

  return (
    <>
      <div className="spread no-print">
        <p className="small" style={{ margin: 0 }}>
          <Link href={`/units/${unit.id}`}>← {unit.title}</Link>
        </p>
        <div className="row small">
          {prev && <Link href={`/units/${unit.id}/lessons/${prev.number}`}>← Lesson {prev.number}</Link>}
          {next && <Link href={`/units/${unit.id}/lessons/${next.number}`}>Lesson {next.number} →</Link>}
        </div>
      </div>
      <p className="muted small">{heading}</p>

      {!lesson.plan ? (
        <div className="card">
          <h1>{lesson.title}</h1>
          <p>{lesson.summary}</p>
          {error && <div className="error">{error}</div>}
          <button className="primary" disabled={busy} onClick={regenerate}>
            {busy ? <><span className="spinner" /> Writing lesson…</> : "Generate this lesson"}
          </button>
        </div>
      ) : (
        <>
          <div className="row no-print" style={{ marginBottom: "1rem" }}>
            {editing ? (
              <>
                <button className="primary" onClick={saveEdits}>Save changes</button>
                <button onClick={() => { setEditing(false); setDraft(null); }}>Cancel</button>
              </>
            ) : (
              <>
                <button onClick={() => { setDraft(lesson.plan!); setEditing(true); }}>Edit</button>
                <button onClick={() => window.print()}>Print / save as PDF</button>
                <button onClick={() => downloadWord(lesson.plan!, heading, `Y6 English - ${unit.title} - L${number}`)}>Download for Word</button>
              </>
            )}
          </div>

          <LessonPlanView plan={editing && draft ? draft : lesson.plan} editing={editing} onChange={setDraft} />

          <div className="card no-print">
            <h3 style={{ marginTop: 0 }}>Not quite right?</h3>
            <p className="small muted">Tell the planner what to change and it will rewrite the lesson. This replaces your edits.</p>
            <textarea value={revision} onChange={(e) => setRevision(e.target.value)} placeholder="e.g. Make the starter more active, add a drama activity, use a 45-minute lesson, more scaffolding for lower attainers" />
            {error && <div className="error">{error}</div>}
            <button disabled={busy || editing} onClick={regenerate} style={{ marginTop: "0.5rem" }}>
              {busy ? <><span className="spinner" /> Rewriting…</> : "Rewrite lesson"}
            </button>
          </div>

          <div className="card no-print">
            <h3 style={{ marginTop: 0 }}>After teaching</h3>
            {lesson.taught ? (
              <>
                <p>
                  Taught on {lesson.taught.date}.{" "}
                  {lesson.taught.reflection.map((r) => (
                    <span key={r} className="tag good">{REFLECTIONS.find((x) => x.id === r)?.label}</span>
                  ))}
                </p>
                {lesson.taught.notes && <p className="pre">{lesson.taught.notes}</p>}
                <button onClick={unmarkTaught}>Undo</button>
              </>
            ) : (
              <>
                <p className="small muted">Your reflections are used to adapt the next lessons in this unit.</p>
                <div className="row">
                  {REFLECTIONS.map((r) => (
                    <label key={r.id} style={{ fontWeight: 400, margin: 0, display: "flex", gap: "0.3rem" }}>
                      <input
                        type="checkbox"
                        checked={reflection.includes(r.id)}
                        onChange={() => setReflection((cur) => (cur.includes(r.id) ? cur.filter((x) => x !== r.id) : [...cur, r.id]))}
                      />
                      {r.label}
                    </label>
                  ))}
                </div>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional), e.g. many confused colons and semi-colons; recap next lesson" style={{ marginTop: "0.5rem" }} />
                <button className="primary" onClick={markTaught} style={{ marginTop: "0.5rem" }}>Mark as taught</button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

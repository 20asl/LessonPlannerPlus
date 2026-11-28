"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ObjectivePicker } from "@/src/components/ObjectivePicker";
import { newId, postJson } from "@/src/lib/api";
import type { UnitPlanDraft } from "@/src/lib/schemas";
import { addUnit, useProfile } from "@/src/lib/storage";
import type { StoredUnit } from "@/src/lib/types";

const IDEAS = [
  "Persuasive writing: a letter to the council",
  "Narrative: building suspense",
  "Non-chronological report",
  "Balanced argument / discussion",
  "Biography",
  "Poetry: performance poetry",
  "Newspaper report",
  "Explanation text",
];

function defaultTerm(): StoredUnit["term"] {
  const month = new Date().getMonth(); // 0 = January
  if (month >= 8) return "Autumn";
  if (month <= 2) return "Spring";
  return "Summer";
}

export default function NewUnitPage() {
  const router = useRouter();
  const [profile] = useProfile();
  const [topic, setTopic] = useState("");
  const [textType, setTextType] = useState("");
  const [classText, setClassText] = useState("");
  const [term, setTerm] = useState<StoredUnit["term"]>(defaultTerm);
  const [lessonCount, setLessonCount] = useState(10);
  const [codes, setCodes] = useState<string[]>([]);
  const [extraNotes, setExtraNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { unit } = await postJson<{ unit: UnitPlanDraft }>("/api/units", {
        topic,
        textType,
        classText,
        objectiveCodes: codes,
        lessonCount,
        extraNotes,
        profile,
      });
      const now = new Date().toISOString();
      const stored: StoredUnit = {
        id: newId(),
        createdAt: now,
        updatedAt: now,
        term,
        topic,
        textType,
        classText,
        title: unit.title,
        overview: unit.overview,
        finalOutcome: unit.finalOutcome,
        textSuggestions: unit.textSuggestions,
        lessons: unit.lessons.map((l, i) => ({ ...l, number: i + 1 })),
      };
      addUnit(stored);
      router.push(`/units/${stored.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>Plan a new unit</h1>
      <p className="muted">Describe the unit and Lesson Planner+ will draft a lesson-by-lesson sequence. You can then generate each lesson.</p>

      <div className="card">
        <label htmlFor="topic">Topic or theme</label>
        <input id="topic" type="text" required minLength={2} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Persuasive letters about saving our local library" />
        <div className="row" style={{ marginTop: "0.5rem" }}>
          {IDEAS.map((idea) => (
            <button type="button" key={idea} className="small" onClick={() => setTopic(idea)}>{idea}</button>
          ))}
        </div>

        <label htmlFor="textType">Text type / genre <span className="hint">(optional)</span></label>
        <input id="textType" type="text" value={textType} onChange={(e) => setTextType(e.target.value)} placeholder="e.g. Formal letter" />

        <label htmlFor="classText">Class text <span className="hint">(optional, leave blank for suggestions)</span></label>
        <input id="classText" type="text" value={classText} onChange={(e) => setClassText(e.target.value)} placeholder="e.g. Kensuke's Kingdom by Michael Morpurgo" />

        <div className="row" style={{ gap: "1rem" }}>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label htmlFor="term">Term</label>
            <select id="term" value={term} onChange={(e) => setTerm(e.target.value as StoredUnit["term"])}>
              <option>Autumn</option>
              <option>Spring</option>
              <option>Summer</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label htmlFor="count">Number of lessons</label>
            <input id="count" type="number" min={1} max={25} value={lessonCount} onChange={(e) => setLessonCount(Number(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="card">
        <label style={{ marginTop: 0 }}>Objectives to prioritise <span className="hint">(optional, or let the planner choose)</span></label>
        <ObjectivePicker selected={codes} onChange={setCodes} />

        <label htmlFor="notes">Anything else? <span className="hint">(optional)</span></label>
        <textarea id="notes" value={extraNotes} onChange={(e) => setExtraNotes(e.target.value)} placeholder="e.g. Link to our History topic on the Victorians. Include a drama lesson. Pupils struggled with paragraph cohesion last term." />
      </div>

      {error && <div className="error">{error}</div>}
      <button className="primary" type="submit" disabled={busy}>
        {busy ? <><span className="spinner" /> Planning your unit… (about a minute)</> : "Plan unit"}
      </button>
    </form>
  );
}

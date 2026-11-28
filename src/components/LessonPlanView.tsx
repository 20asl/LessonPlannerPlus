"use client";

import { getObjective } from "@/src/lib/curriculum";
import type { LessonPlanDraft } from "@/src/lib/schemas";

type Props = {
  plan: LessonPlanDraft;
  editing: boolean;
  onChange: (plan: LessonPlanDraft) => void;
};

function Text({ value, editing, onChange, rows = 3 }: { value: string; editing: boolean; onChange: (v: string) => void; rows?: number }) {
  if (editing) return <textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)} />;
  return <div className="pre">{value}</div>;
}

function Lines({ value, editing, onChange }: { value: string[]; editing: boolean; onChange: (v: string[]) => void }) {
  if (editing) {
    return (
      <>
        <span className="hint">One per line</span>
        <textarea value={value.join("\n")} rows={Math.max(3, value.length + 1)} onChange={(e) => onChange(e.target.value.split("\n"))} />
      </>
    );
  }
  return <ul>{value.filter((v) => v.trim()).map((v, i) => <li key={i}>{v}</li>)}</ul>;
}

export function LessonPlanView({ plan, editing, onChange }: Props) {
  const set = <K extends keyof LessonPlanDraft>(key: K, value: LessonPlanDraft[K]) => onChange({ ...plan, [key]: value });
  const totalMinutes = plan.phases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0);

  return (
    <>
      <div className="card">
        {editing ? (
          <>
            <label style={{ marginTop: 0 }}>Title</label>
            <input type="text" value={plan.title} onChange={(e) => set("title", e.target.value)} />
            <label>Learning objective</label>
            <input type="text" value={plan.learningObjective} onChange={(e) => set("learningObjective", e.target.value)} />
          </>
        ) : (
          <>
            <h2 style={{ marginTop: 0 }}>{plan.title}</h2>
            <p><strong>LO:</strong> {plan.learningObjective}</p>
          </>
        )}
        <h3>National Curriculum objectives</h3>
        <ul className="small">
          {plan.objectiveCodes.map((code) => (
            <li key={code}><code>{code}</code> {getObjective(code)?.text}</li>
          ))}
        </ul>
        <h3>Success criteria</h3>
        <Lines value={plan.successCriteria} editing={editing} onChange={(v) => set("successCriteria", v)} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Key vocabulary</h3>
        {editing ? (
          <>
            <span className="hint">One per line, as: word — meaning</span>
            <textarea
              rows={Math.max(3, plan.keyVocabulary.length + 1)}
              value={plan.keyVocabulary.map((k) => `${k.term} — ${k.meaning}`).join("\n")}
              onChange={(e) =>
                set(
                  "keyVocabulary",
                  e.target.value.split("\n").map((line) => {
                    const [term, ...rest] = line.split(" — ");
                    return { term: term ?? "", meaning: rest.join(" — ") };
                  }),
                )
              }
            />
          </>
        ) : (
          <table>
            <tbody>
              {plan.keyVocabulary.map((k, i) => (
                <tr key={i}><th style={{ width: "30%" }}>{k.term}</th><td>{k.meaning}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        <h3>Teacher subject knowledge</h3>
        <Text value={plan.subjectKnowledge} editing={editing} onChange={(v) => set("subjectKnowledge", v)} rows={5} />
      </div>

      <div className="card">
        <div className="spread">
          <h3 style={{ marginTop: 0 }}>Lesson sequence</h3>
          <span className="small muted">{totalMinutes} minutes total</span>
        </div>
        {plan.phases.map((phase, i) => {
          const setPhase = (patch: Partial<typeof phase>) =>
            set("phases", plan.phases.map((p, j) => (j === i ? { ...p, ...patch } : p)));
          return (
            <div key={i} className="phase">
              {editing ? (
                <div className="row">
                  <input type="text" value={phase.name} onChange={(e) => setPhase({ name: e.target.value })} style={{ flex: 3 }} />
                  <input type="number" value={phase.minutes} onChange={(e) => setPhase({ minutes: Number(e.target.value) })} style={{ flex: 1 }} aria-label="Minutes" />
                </div>
              ) : (
                <strong>{phase.name} <span className="muted small">({phase.minutes} min)</span></strong>
              )}
              <div className="small muted" style={{ marginTop: "0.4rem" }}>Teacher</div>
              <Text value={phase.teacher} editing={editing} onChange={(v) => setPhase({ teacher: v })} rows={5} />
              <div className="small muted" style={{ marginTop: "0.4rem" }}>Pupils</div>
              <Text value={phase.pupils} editing={editing} onChange={(v) => setPhase({ pupils: v })} />
            </div>
          );
        })}
      </div>

      {(plan.modelText || editing) && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Model text / WAGOLL</h3>
          {editing ? (
            <textarea rows={8} value={plan.modelText} onChange={(e) => set("modelText", e.target.value)} />
          ) : (
            <div className="model-text">{plan.modelText}</div>
          )}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Adaptive teaching</h3>
        <div className="small muted">Support</div>
        <Text value={plan.differentiation.support} editing={editing} onChange={(v) => set("differentiation", { ...plan.differentiation, support: v })} />
        <div className="small muted" style={{ marginTop: "0.5rem" }}>Core</div>
        <Text value={plan.differentiation.core} editing={editing} onChange={(v) => set("differentiation", { ...plan.differentiation, core: v })} />
        <div className="small muted" style={{ marginTop: "0.5rem" }}>Greater depth</div>
        <Text value={plan.differentiation.greaterDepth} editing={editing} onChange={(v) => set("differentiation", { ...plan.differentiation, greaterDepth: v })} />
        <div className="small muted" style={{ marginTop: "0.5rem" }}>SEND</div>
        <Text value={plan.adaptations.send} editing={editing} onChange={(v) => set("adaptations", { ...plan.adaptations, send: v })} />
        <div className="small muted" style={{ marginTop: "0.5rem" }}>EAL</div>
        <Text value={plan.adaptations.eal} editing={editing} onChange={(v) => set("adaptations", { ...plan.adaptations, eal: v })} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Assessment</h3>
        <div className="small muted">Hinge question</div>
        <Text value={plan.assessment.hingeQuestion} editing={editing} onChange={(v) => set("assessment", { ...plan.assessment, hingeQuestion: v })} />
        <div className="small muted" style={{ marginTop: "0.5rem" }}>Exit ticket</div>
        <Text value={plan.assessment.exitTicket} editing={editing} onChange={(v) => set("assessment", { ...plan.assessment, exitTicket: v })} />
        <div className="small muted" style={{ marginTop: "0.5rem" }}>Look-fors in books</div>
        <Lines value={plan.assessment.lookFors} editing={editing} onChange={(v) => set("assessment", { ...plan.assessment, lookFors: v })} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Resources</h3>
        <Lines value={plan.resources} editing={editing} onChange={(v) => set("resources", v)} />
      </div>
    </>
  );
}

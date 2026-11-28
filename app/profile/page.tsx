"use client";

import { useEffect, useRef, useState } from "react";
import { exportBackup, importBackup, useProfile } from "@/src/lib/storage";
import type { ClassProfile } from "@/src/lib/types";

export default function ProfilePage() {
  const [profile, saveProfile] = useProfile();
  const [form, setForm] = useState<ClassProfile>(profile);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setForm(profile), [profile]);

  return (
    <>
      <h1>My class</h1>
      <p className="muted">This profile is sent with every plan request so lessons fit your class.</p>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          saveProfile(form);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }}
      >
        <label htmlFor="className" style={{ marginTop: 0 }}>Class name <span className="hint">(optional)</span></label>
        <input id="className" type="text" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} placeholder="e.g. 6B" />

        <label htmlFor="minutes">Usual English lesson length (minutes)</label>
        <input id="minutes" type="number" min={20} max={120} value={form.lessonMinutes} onChange={(e) => setForm({ ...form, lessonMinutes: Number(e.target.value) })} />

        <label htmlFor="notes">Class profile</label>
        <p className="hint" style={{ margin: "0 0 0.4rem" }}>
          Describe the class in general terms. <strong>Do not include pupils&rsquo; names or other identifying details.</strong>
        </p>
        <textarea
          id="notes"
          rows={8}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder={"e.g.\n30 pupils, mixed attainment. About a third working towards ARE in writing, mainly sentence boundaries and paragraph cohesion.\n4 pupils with dyslexia (use coloured overlays, word banks).\n3 pupils new to English (EAL, early stage).\nStrong readers enjoy debate and drama. Class is very into football and space."}
        />
        <div className="row" style={{ marginTop: "0.75rem" }}>
          <button className="primary" type="submit">Save</button>
          {saved && <span className="tag good">Saved</span>}
        </div>
      </form>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Backup</h2>
        <p className="small muted">
          Your plans are saved in this browser only. Download a backup regularly, or to move to another computer.
        </p>
        <div className="row">
          <button onClick={exportBackup}>Download backup</button>
          <button onClick={() => fileRef.current?.click()}>Restore from backup…</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!confirm("Restoring replaces all units currently in this browser. Continue?")) return;
              try {
                const count = importBackup(await file.text());
                alert(`Restored ${count} units.`);
              } catch (err) {
                alert(err instanceof Error ? err.message : String(err));
              }
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </>
  );
}

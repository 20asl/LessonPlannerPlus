"use client";

import Link from "next/link";
import { OBJECTIVES } from "@/src/lib/curriculum";
import { computeCoverage } from "@/src/lib/coverage";
import { useProfile, useUnits } from "@/src/lib/storage";
import type { StoredUnit } from "@/src/lib/types";

const TERMS: StoredUnit["term"][] = ["Autumn", "Spring", "Summer"];

export default function HomePage() {
  const [units, , hydrated] = useUnits();
  const [profile] = useProfile();
  const coverage = computeCoverage(units);
  const plannedPct = Math.round((coverage.size / OBJECTIVES.length) * 100);
  const taughtCount = [...coverage.values()].filter((c) => c.taught > 0).length;
  const taughtPct = Math.round((taughtCount / OBJECTIVES.length) * 100);

  if (!hydrated) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="spread">
        <div>
          <h1>Year 6 English{profile.className ? `: ${profile.className}` : ""}</h1>
          <p className="muted">Plan a unit, then generate each lesson in a click. Everything is editable.</p>
        </div>
        <Link href="/units/new" className="button primary">
          + New unit
        </Link>
      </div>

      {!profile.notes && (
        <div className="card">
          <strong>Tip:</strong> add a short <Link href="/profile">class profile</Link> (attainment, SEND, EAL,
          interests) and every plan will be adapted to your class.
        </div>
      )}

      <div className="card">
        <div className="spread">
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="small muted">Objectives planned</div>
            <div className="bar"><div style={{ width: `${plannedPct}%` }} /></div>
            <div className="small">{coverage.size} of {OBJECTIVES.length} ({plannedPct}%)</div>
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="small muted">Objectives taught</div>
            <div className="bar"><div style={{ width: `${taughtPct}%` }} /></div>
            <div className="small">{taughtCount} of {OBJECTIVES.length} ({taughtPct}%)</div>
          </div>
          <Link href="/coverage">See coverage →</Link>
        </div>
      </div>

      {units.length === 0 ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>No units yet</h2>
          <p>
            Start with a unit, for example &ldquo;Persuasive letters about plastic pollution&rdquo;, &ldquo;Narrative:
            suspense writing&rdquo; or &ldquo;Non-chronological reports on WW2 evacuees&rdquo;.
          </p>
          <Link href="/units/new" className="button primary">Plan my first unit</Link>
        </div>
      ) : (
        TERMS.map((term) => {
          const termUnits = units.filter((u) => u.term === term);
          if (!termUnits.length) return null;
          return (
            <section key={term}>
              <h2>{term} term</h2>
              <div className="grid">
                {termUnits.map((unit) => {
                  const ready = unit.lessons.filter((l) => l.plan).length;
                  const taught = unit.lessons.filter((l) => l.taught).length;
                  return (
                    <Link key={unit.id} href={`/units/${unit.id}`} className="card" style={{ textDecoration: "none", color: "inherit" }}>
                      <strong>{unit.title}</strong>
                      <p className="small muted" style={{ margin: "0.25rem 0 0.5rem" }}>{unit.topic}</p>
                      <span className="tag">{unit.lessons.length} lessons</span>
                      <span className={`tag ${ready === unit.lessons.length ? "good" : "warn"}`}>{ready} planned</span>
                      {taught > 0 && <span className="tag good">{taught} taught</span>}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </>
  );
}

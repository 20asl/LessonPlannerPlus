"use client";

import Link from "next/link";
import { objectivesByStrand, STRANDS } from "@/src/lib/curriculum";
import { computeCoverage } from "@/src/lib/coverage";
import { useUnits } from "@/src/lib/storage";

export default function CoveragePage() {
  const [units, , hydrated] = useUnits();
  if (!hydrated) return <p className="muted">Loading…</p>;
  const coverage = computeCoverage(units);

  return (
    <>
      <h1>Curriculum coverage</h1>
      <p className="muted">
        Every Year 6 English objective, with how many of your lessons plan or have taught it. Gaps show what
        to build into your next unit.
      </p>
      {STRANDS.map((strand) => {
        const objectives = objectivesByStrand(strand.id);
        const covered = objectives.filter((o) => coverage.get(o.code)?.taught).length;
        const planned = objectives.filter((o) => coverage.get(o.code)).length;
        return (
          <div className="card" key={strand.id}>
            <div className="spread">
              <h2 style={{ margin: 0 }}>{strand.name}</h2>
              <span className="small muted">{planned}/{objectives.length} planned · {covered}/{objectives.length} taught</span>
            </div>
            <table style={{ marginTop: "0.5rem" }}>
              <tbody>
                {objectives.map((obj) => {
                  const entry = coverage.get(obj.code);
                  return (
                    <tr key={obj.code}>
                      <td style={{ width: "4.5rem" }}><code className="small">{obj.code}</code></td>
                      <td className="small">{obj.text}</td>
                      <td style={{ width: "8rem", textAlign: "right" }}>
                        {entry?.taught ? (
                          <span className="tag good">taught ×{entry.taught}</span>
                        ) : entry ? (
                          <span className="tag">planned ×{entry.planned}</span>
                        ) : (
                          <span className="tag warn">not yet</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
      <p className="small muted">
        Contains public sector information licensed under the Open Government Licence v3.0 (National Curriculum in
        England: English programmes of study). <Link href="/units/new">Plan a unit</Link>
      </p>
    </>
  );
}

"use client";

import { objectivesByStrand, STRANDS } from "@/src/lib/curriculum";

export function ObjectivePicker({ selected, onChange }: { selected: string[]; onChange: (codes: string[]) => void }) {
  const toggle = (code: string) =>
    onChange(selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code]);

  return (
    <div className="picker">
      {STRANDS.map((strand) => {
        const objectives = objectivesByStrand(strand.id);
        const count = objectives.filter((obj) => selected.includes(obj.code)).length;
        return (
          <details key={strand.id}>
            <summary>
              {strand.name} {count > 0 && <span className="tag">{count} selected</span>}
            </summary>
            {objectives.map((obj) => (
              <label key={obj.code}>
                <input type="checkbox" checked={selected.includes(obj.code)} onChange={() => toggle(obj.code)} />
                <span>
                  {obj.text} <code>{obj.code}</code>
                </span>
              </label>
            ))}
          </details>
        );
      })}
    </div>
  );
}

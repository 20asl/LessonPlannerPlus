import type { StoredUnit } from "./types";

export interface CoverageEntry {
  planned: number;
  taught: number;
}

/** Count how many lessons plan / have taught each objective code. */
export function computeCoverage(units: readonly StoredUnit[]): Map<string, CoverageEntry> {
  const map = new Map<string, CoverageEntry>();
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      const codes = lesson.plan?.objectiveCodes ?? lesson.objectiveCodes;
      for (const code of new Set(codes)) {
        const entry = map.get(code) ?? { planned: 0, taught: 0 };
        entry.planned += 1;
        if (lesson.taught) entry.taught += 1;
        map.set(code, entry);
      }
    }
  }
  return map;
}

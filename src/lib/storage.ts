"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { ClassProfile, StoredUnit } from "./types";

/**
 * Local-first storage: everything lives in this browser's localStorage.
 * Fine for one teacher on one device; swap this module for a database
 * when the app grows to multiple users or devices.
 */

const UNITS_KEY = "lpp.units.v1";
const PROFILE_KEY = "lpp.profile.v1";

export const DEFAULT_PROFILE: ClassProfile = { className: "", lessonMinutes: 60, notes: "" };

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    alert("Couldn't save: your browser storage may be full or disabled.");
    console.error(error);
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY_UNITS: StoredUnit[] = [];

export function useUnits(): [StoredUnit[], (units: StoredUnit[]) => void, boolean] {
  const units = useSyncExternalStore(
    subscribe,
    () => read<StoredUnit[]>(UNITS_KEY, EMPTY_UNITS),
    () => EMPTY_UNITS,
  );
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const save = useCallback((next: StoredUnit[]) => write(UNITS_KEY, next), []);
  return [units, save, hydrated];
}

export function useUnit(id: string) {
  const [units, saveUnits, hydrated] = useUnits();
  const unit = units.find((u) => u.id === id);
  const saveUnit = useCallback(
    (next: StoredUnit) => {
      const updated = { ...next, updatedAt: new Date().toISOString() };
      const current = read<StoredUnit[]>(UNITS_KEY, EMPTY_UNITS);
      saveUnits(current.some((u) => u.id === id) ? current.map((u) => (u.id === id ? updated : u)) : [...current, updated]);
    },
    [id, saveUnits],
  );
  const deleteUnit = useCallback(() => {
    saveUnits(read<StoredUnit[]>(UNITS_KEY, EMPTY_UNITS).filter((u) => u.id !== id));
  }, [id, saveUnits]);
  return { unit, saveUnit, deleteUnit, hydrated };
}

export function useProfile(): [ClassProfile, (p: ClassProfile) => void] {
  const profile = useSyncExternalStore(
    subscribe,
    () => read<ClassProfile>(PROFILE_KEY, DEFAULT_PROFILE),
    () => DEFAULT_PROFILE,
  );
  const save = useCallback((p: ClassProfile) => write(PROFILE_KEY, p), []);
  return [profile, save];
}

export function addUnit(unit: StoredUnit) {
  write(UNITS_KEY, [...read<StoredUnit[]>(UNITS_KEY, EMPTY_UNITS), unit]);
}

/** Download everything as a JSON backup file. */
export function exportBackup() {
  const data = {
    exportedAt: new Date().toISOString(),
    units: read<StoredUnit[]>(UNITS_KEY, EMPTY_UNITS),
    profile: read<ClassProfile>(PROFILE_KEY, DEFAULT_PROFILE),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lesson-planner-backup-${data.exportedAt.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackup(text: string): number {
  const data = JSON.parse(text) as { units?: StoredUnit[]; profile?: ClassProfile };
  if (!Array.isArray(data.units)) throw new Error("This file isn't a Lesson Planner+ backup.");
  write(UNITS_KEY, data.units);
  if (data.profile) write(PROFILE_KEY, data.profile);
  return data.units.length;
}

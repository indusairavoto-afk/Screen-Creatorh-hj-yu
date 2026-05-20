import * as React from "react";
import type { ThemeId, Device } from "./types";

export const FREE_THEME_IDS: ThemeId[] = ["clean-light", "dark-bold"];
export const FREE_DEVICE_IDS: Device[] = ["iphone", "android"];
export const PRO_PROMO_CODES = ["SCREENCRAFT-PRO", "PRO-DEMO", "LAUNCH2024"];

const PLAN_KEY = "screencraft:plan:v1";
const SESSION_KEY = "screencraft:session:v1";

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export type PlanContextValue = {
  isPro: boolean;
  showUpgrade: (feature?: string) => void;
  activatePro: (code: string) => boolean;
  setPro: (value: boolean) => void;
};

export const PlanContext = React.createContext<PlanContextValue>({
  isPro: false,
  showUpgrade: () => {},
  activatePro: () => false,
  setPro: () => {},
});

export function usePlan() {
  return React.useContext(PlanContext);
}

export function isThemeFree(id: ThemeId): boolean {
  return FREE_THEME_IDS.includes(id);
}

export function isDeviceFree(id: Device): boolean {
  return FREE_DEVICE_IDS.includes(id);
}

export function readPlanFromStorage(): boolean {
  try { return localStorage.getItem(PLAN_KEY) === "pro"; }
  catch { return false; }
}

export function writePlanToStorage(isPro: boolean) {
  try { localStorage.setItem(PLAN_KEY, isPro ? "pro" : "free"); }
  catch {}
}

export async function fetchServerPlanStatus(): Promise<boolean> {
  try {
    const sessionId = getOrCreateSessionId();
    const resp = await fetch(`/api/plan?sessionId=${encodeURIComponent(sessionId)}`);
    if (!resp.ok) return false;
    const data = await resp.json() as { ok?: boolean; isPro?: boolean };
    return data.ok === true && data.isPro === true;
  } catch {
    return false;
  }
}

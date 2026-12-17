import { DailyScheduleItem, RoadmapSaveState, SkillStatus } from '@/types/roadmap';

export const ROADMAP_STORAGE_KEY = 'summit29.v3.roadmap';

export const DEFAULT_ROADMAP_STATE: RoadmapSaveState = {
  v: 3,
  activeCampId: 0,
  activeSprintId: 'SP-01',
  skillStatus: {},
  skillNotes: {},
  campMilestones: {},
  sprintStepDone: {},
  dailySchedules: {},
  dailyReflections: {},
};

export function formatLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return formatLocalDateKey(dt);
}

export function formatPrettyDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function loadRoadmapState(): RoadmapSaveState {
  if (typeof window === 'undefined') return DEFAULT_ROADMAP_STATE;
  try {
    const raw = window.localStorage.getItem(ROADMAP_STORAGE_KEY);
    if (!raw) return DEFAULT_ROADMAP_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_ROADMAP_STATE;
    return {
      v: 3,
      activeCampId: typeof parsed.activeCampId === 'number' ? parsed.activeCampId : 0,
      activeSprintId:
        typeof parsed.activeSprintId === 'string' && parsed.activeSprintId
          ? parsed.activeSprintId
          : 'SP-01',
      skillStatus: (parsed.skillStatus as Record<string, SkillStatus>) || {},
      skillNotes: (parsed.skillNotes as Record<string, string>) || {},
      campMilestones: (parsed.campMilestones as Record<number, boolean>) || {},
      sprintStepDone: (parsed.sprintStepDone as Record<string, boolean>) || {},
      dailySchedules:
        (parsed.dailySchedules as Record<string, DailyScheduleItem[]>) || {},
      dailyReflections:
        (parsed.dailyReflections as Record<string, string>) || {},
    };
  } catch {
    return DEFAULT_ROADMAP_STATE;
  }
}

export function saveRoadmapState(state: RoadmapSaveState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(state));
}

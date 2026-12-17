import { RoadmapSaveState, SkillStatus } from '@/types/roadmap';

export const ROADMAP_STORAGE_KEY = 'summit29.v3.roadmap';

export const DEFAULT_ROADMAP_STATE: RoadmapSaveState = {
  v: 3,
  activeCampId: 0,
  skillStatus: {},
  skillNotes: {},
  campMilestones: {},
};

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
      skillStatus: (parsed.skillStatus as Record<string, SkillStatus>) || {},
      skillNotes: (parsed.skillNotes as Record<string, string>) || {},
      campMilestones: (parsed.campMilestones as Record<number, boolean>) || {},
    };
  } catch {
    return DEFAULT_ROADMAP_STATE;
  }
}

export function saveRoadmapState(state: RoadmapSaveState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(state));
}

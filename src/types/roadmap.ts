export type SkillTrack = 'technical' | 'soft';

export type SkillFutureTag =
  | 'Future-Proof Moat'
  | 'Core Foundation'
  | '2027-2030 AI Era'
  | 'Fast-Pass Literacy';

export type SkillStatus = 'todo' | 'studying' | 'done';

export interface ExternalResource {
  label: string;
  provider: string;
  url: string;
  scope: string; // e.g. "Complete End-to-End Course"
}

export interface RoadmapSkill {
  id: string; // T01..T76 or S01..S70
  campId: number; // 0..9 (10 timeline camps Dec 2026 -> Sep 2029)
  track: SkillTrack;
  title: string;
  whatToMaster: string;
  futureTag: SkillFutureTag;
  udsMatch: string; // Exact Krish Naik UDS 3.0 module match (or "Outside UDS 3.0 — use Primary Resource")
  iitmMatch: string; // Exact IITM BS course match
  executionRule: string; // How to combine UDS 3.0 + IITM + External without repeating
  primaryResource: ExternalResource;
  extraResources: ExternalResource[];
}

export interface CampLevel {
  id: number;
  number: string; // "01".."10"
  name: string;
  subtitle: string;
  dates: string;
  biomeArt: string;
  darkHeroText: boolean;
  iitmTermFocus: string;
  udsBatchFocus: string;
  milestoneBadge: string;
  milestoneGoal: string;
}

export interface WholeSubjectGuide {
  id: string;
  subject: string;
  timelineWindow: string;
  futureProofVerdict: string;
  uds3Path: string;
  iitmPath: string;
  bestExternalComplete: ExternalResource;
  backupExternal?: ExternalResource;
  noConfusionRule: string;
  linkedSkillIds: string[];
}

export interface RoadmapSaveState {
  v: 3;
  activeCampId: number;
  skillStatus: Record<string, SkillStatus>;
  skillNotes: Record<string, string>;
  campMilestones: Record<number, boolean>;
}

export type SkillTrack = 'technical' | 'soft';

export type SkillFutureTag =
  | 'Future-Proof Moat'
  | 'Core Foundation'
  | '2027-2030 AI Era'
  | 'Fast-Pass Literacy';

export type SkillStatus = 'todo' | 'studying' | 'done';

export interface ExternalResource {
  label: string;
  expertOrOrg: string;
  url: string;
  note: string;
}

export interface RoadmapSkill {
  id: string; // T01..T76 or S01..S70
  campId: number; // 0..9 (10 timeline camps Dec 2026 -> Sep 2029)
  track: SkillTrack;
  subjectGroup: string; // e.g. "Complete Python" — enforces 1 Lecture Teacher per group!
  title: string;
  whatToMaster: string;
  futureTag: SkillFutureTag;
  udsMatch: string;
  iitmMatch: string;
  executionRule: string;
  lectureSource: ExternalResource;   // 1 Single Lecture Teacher (0% -> 100%)
  revisionResource: ExternalResource; // Best World-Expert Docs / Book / Visual Revision
  practiceResource: ExternalResource; // Best Hands-On Problem Set / Coding Lab / Practice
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
  oneLectureTeacher: ExternalResource;
  bestRevisionDoc: ExternalResource;
  bestPracticeArena: ExternalResource;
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

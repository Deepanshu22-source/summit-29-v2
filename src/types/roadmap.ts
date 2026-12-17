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
  lectureSource: ExternalResource; // 1 Single Lecture Teacher (0% -> 100%)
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

export interface SprintMilestoneStep {
  id: string; // e.g. "SP-04-1"
  dayWindow: string; // e.g. "Days 1–2"
  title: string; // e.g. "Weeks 1–3: Relational Model, ER Diagrams & 3NF/BCNF"
  deliverable: string; // Concrete proof that this chunk is done
}

export interface CourseSprintPack {
  id: string; // SP-01 .. SP-15
  orderNumber: string; // "01".."15"
  tier: 'pre-jan25-blitz' | 'solo-course-sprint';
  shortName: string; // e.g. "IITM DBMS Solo Blitz"
  title: string;
  targetWindow: string; // e.g. "11 Jan – 18 Jan 2027 (8-Day Full Solo Lock)"
  dailyHours: string; // e.g. "9–10 hrs/day (100% Single-Subject Focus)"
  whyThisOrder: string;
  completionTarget: string;
  oneLectureTeacher: ExternalResource;
  bestRevisionDoc: ExternalResource;
  bestPracticeArena: ExternalResource;
  steps: SprintMilestoneStep[];
  linkedSkillIds: string[];
}

export type DailyBlockMode =
  | 'lecture'
  | 'cold-practice'
  | 'revision'
  | 'college'
  | 'english';

export interface DailyScheduleItem {
  id: string;
  timeSlot: string; // e.g. "07:00 – 10:00" or "Morning Block"
  hours: number; // e.g. 3
  mode: DailyBlockMode;
  title: string; // What specifically to learn/finish today
  linkedSkillId?: string; // Optional T01..T76 / S01..S70 to pull 3-slot links automatically
  linkedSprintStepId?: string; // Optional SP-xx-y step ID
  done: boolean;
}

export interface RoadmapSaveState {
  v: 3;
  activeCampId: number;
  activeSprintId: string;
  skillStatus: Record<string, SkillStatus>;
  skillNotes: Record<string, string>;
  campMilestones: Record<number, boolean>;
  sprintStepDone: Record<string, boolean>;
  dailySchedules: Record<string, DailyScheduleItem[]>; // keyed by YYYY-MM-DD local date
  dailyReflections: Record<string, string>; // keyed by YYYY-MM-DD local date
}

export type AIZone = 'cold' | 'socratic' | 'spec-supervised';

export type SkillVerdict = 'ironclad' | 'transforming' | 'fast-pass' | 'new-2027';

export type DepthSpike = 'applied-ai' | 'ai-infra' | 'data-systems';

export interface ResourceLink {
  title: string;
  provider: string;
  url: string;
  note: string;
}

export interface ScenarioCheck {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ModuleSkill {
  id: string;
  phaseId: number;
  title: string;
  legacyIds: string;
  verdict: SkillVerdict;
  aiZone: AIZone;
  spike?: DepthSpike;
  summary: string;
  deliverable: string;
  primaryResource: ResourceLink;
  iitmLink?: string;
  arenaChallengeId?: string;
  scenario: ScenarioCheck;
  socraticPrompt: string;
}

export interface PhaseInfo {
  id: number;
  code: string;
  title: string;
  window: string;
  mission: string;
  gate: string;
  badge: string;
}

export interface PythonTestCase {
  name: string;
  callCode: string;
  expectedJson: string;
  hidden?: boolean;
}

export interface CodingChallenge {
  id: string;
  phaseId: number;
  lang: 'python' | 'sql';
  title: string;
  difficulty: 'Foundation' | 'Core' | 'Interview';
  xp: number;
  prompt: string;
  constraints: string[];
  starterCode: string;
  hint: string;
  requiresNumpy?: boolean;
  pythonTests?: PythonTestCase[];
  schemaSql?: string;
  referenceSql?: string;
  orderedComparison?: boolean;
}

export interface LiveHabit {
  id: string;
  title: string;
  cadence: 'Daily (30m)' | 'Daily' | 'Every Task' | 'Weekly' | 'Bi-Weekly' | 'Per Project' | 'Quarterly';
  replaces: string;
  rule: string;
  proof: string;
}

export interface DailySprintItem {
  date: string; // YYYY-MM-DD
  label: string;
  coldTask: string;
  collegeTask: string;
  englishTask: string;
  arenaChallengeId?: string;
}

export interface SRSItem {
  id: string; // challengeId or moduleId or mistakeId
  kind: 'challenge' | 'module' | 'mistake';
  title: string;
  stage: 1 | 2 | 3; // 1 = due Day+2, 2 = due Day+7, 3 = graduated (cold-retained)
  dueDate: string; // YYYY-MM-DD
  lastReviewed: string;
  failures: number;
}

export type MistakeCategory =
  | 'concept-gap'
  | 'edge-case'
  | 'planning-skip'
  | 'syntax-memory'
  | 'ai-crutch';

export interface MistakeEntry {
  id: string;
  createdAt: string;
  topic: string;
  category: MistakeCategory;
  whatFailed: string;
  fixRule: string;
  retestedCold: boolean;
}

export interface IITMCourseEntry {
  id: string;
  name: string;
  credits: number;
  weeklyHours: number;
  targetGrade: number; // S=10, A=9, B=8, C=7, D=6, E=4
  active: boolean;
}

export interface CGPAState {
  currentCgpa: number;
  completedCredits: number;
  dailyLectureAndStudyCap: number;
  weeklyPaidWorkHours: number;
  courses: IITMCourseEntry[];
}

export type IncomeLane = 'Lane A: Math/Python Tutoring' | 'Lane B: STEM AI Eval / RLHF' | 'Lane C: Engineering Internship';

export interface IncomeLead {
  id: string;
  dateSent: string;
  organization: string;
  role: string;
  lane: IncomeLane;
  monthlyInr: number;
  status: 'Planned' | 'Applied' | 'Interview / Test' | 'Active / Won' | 'Rejected';
  learningNote: string;
}

export interface SundayTestEntry {
  id: string;
  date: string;
  taskTitle: string;
  approachScore: number; // /2
  correctnessScore: number; // /4
  edgeCaseScore: number; // /2
  englishScore: number; // /2
  errorToFix: string;
}

export interface VoiceRecordingMeta {
  id: string;
  createdAt: string;
  topic: string;
  durationSec: number;
  mimeType: string;
  rubricChecks: {
    noScript: boolean;
    conclusionFirst: boolean;
    pausedAtNumbers: boolean;
    pastTenseClean: boolean;
    underTwoFillers: boolean;
  };
  selfNote: string;
}

export interface ModuleProgress {
  scenarioPassed: boolean;
  proofNote: string;
  completedAt?: string;
}

export interface ChallengeProgress {
  passed: boolean;
  attempts: number;
  lastCode: string;
  firstPassedAt?: string;
  lastPassedAt?: string;
}

export interface SummitState {
  v: 2;
  activePhaseId: number;
  selectedSpike: DepthSpike;
  dailyChecks: Record<string, { cold: boolean; college: boolean; english: boolean }>;
  modules: Record<string, ModuleProgress>;
  challenges: Record<string, ChallengeProgress>;
  habitLogs: Record<string, string[]>; // habitId -> array of YYYY-MM-DD dates
  srs: Record<string, SRSItem>;
  mistakes: MistakeEntry[];
  cgpa: CGPAState;
  leads: IncomeLead[];
  sundayTests: SundayTestEntry[];
  voiceLogs: VoiceRecordingMeta[];
  bossProofs?: Record<number, string>;
  pinHash?: string;
}

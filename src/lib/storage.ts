import { SRSItem, SummitState } from '@/types/summit';

export const STORAGE_KEY = 'summit29.v2.state';

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function daysUntilIso(targetIso: string, fromIso = todayIso()): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = targetIso.split('-').map(Number);
  const t1 = new Date(y1, m1 - 1, d1).getTime();
  const t2 = new Date(y2, m2 - 1, d2).getTime();
  return Math.ceil((t2 - t1) / 86400000);
}

export const DEFAULT_STATE: SummitState = {
  v: 2,
  activePhaseId: 0,
  selectedSpike: 'applied-ai',
  dailyChecks: {},
  modules: {},
  challenges: {},
  habitLogs: {},
  srs: {},
  mistakes: [
    {
      id: 'seed-m1',
      createdAt: '2026-12-17',
      topic: 'Zero vs None in Python score filtering',
      category: 'edge-case',
      whatFailed: 'Used `if score:` which dropped valid 0 marks alongside None.',
      fixRule: 'Always write explicit `if score is not None:` when 0 or empty string is valid data.',
      retestedCold: false,
    },
  ],
  cgpa: {
    currentCgpa: 6.85,
    completedCredits: 32,
    dailyLectureAndStudyCap: 8.5,
    weeklyPaidWorkHours: 0,
    courses: [
      { id: 'c-dbms', name: 'DBMS (Diploma)', credits: 4, weeklyHours: 10, targetGrade: 9, active: true },
      { id: 'c-mlf', name: 'Machine Learning Foundations (MLF)', credits: 4, weeklyHours: 10, targetGrade: 9, active: true },
      { id: 'c-madi', name: 'Modern App Dev I (MAD I)', credits: 4, weeklyHours: 10, targetGrade: 9, active: true },
      { id: 'c-bdm', name: 'Business Data Management (BDM - Revision)', credits: 4, weeklyHours: 6, targetGrade: 8, active: true },
      { id: 'c-madi-proj', name: 'MAD I Project', credits: 2, weeklyHours: 8, targetGrade: 9, active: true },
      { id: 'c-bdm-proj', name: 'BDM Project (Defer if CGPA at risk)', credits: 2, weeklyHours: 8, targetGrade: 8, active: false },
    ],
  },
  leads: [
    {
      id: 'lead-1',
      dateSent: '2027-01-20',
      organization: 'IITM Foundation / Class 11-12 Maths Batch',
      role: 'Online Math & Python Doubt Tutor (6 hrs/wk)',
      lane: 'Lane A: Math/Python Tutoring',
      monthlyInr: 6000,
      status: 'Planned',
      learningNote: 'Leverages 8/10 Linear Algebra & Stats immediately while training live spoken explanation.',
    },
    {
      id: 'lead-2',
      dateSent: '2027-03-01',
      organization: 'Outlier / Alignerr / Mercor STEM',
      role: 'Python & Math AI Evaluation Contributor',
      lane: 'Lane B: STEM AI Eval / RLHF',
      monthlyInr: 12000,
      status: 'Planned',
      learningNote: 'Apply once cold Python + B1 English clear Phase 1.',
    },
  ],
  sundayTests: [],
  voiceLogs: [],
};

export function loadSummitState(): SummitState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      v: 2,
      cgpa: {
        ...DEFAULT_STATE.cgpa,
        ...(parsed.cgpa || {}),
        courses: Array.isArray(parsed.cgpa?.courses) ? parsed.cgpa.courses : DEFAULT_STATE.cgpa.courses,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveSummitState(state: SummitState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function scheduleOrAdvanceSrs(
  existing: SRSItem | undefined,
  id: string,
  kind: SRSItem['kind'],
  title: string,
  passedCold: boolean,
  nowIso = todayIso()
): SRSItem {
  if (!existing) {
    return {
      id,
      kind,
      title,
      stage: 1,
      dueDate: addDaysIso(nowIso, 2), // Day +2 first cold retest!
      lastReviewed: nowIso,
      failures: passedCold ? 0 : 1,
    };
  }

  if (!passedCold) {
    return {
      ...existing,
      stage: 1,
      dueDate: addDaysIso(nowIso, 2),
      lastReviewed: nowIso,
      failures: existing.failures + 1,
    };
  }

  // Only advance stage if reviewed on or after dueDate (or if advancing from stage 1 -> 2 -> 3)
  const isDueOrLater = nowIso >= existing.dueDate;
  if (!isDueOrLater) {
    return {
      ...existing,
      lastReviewed: nowIso,
    };
  }

  if (existing.stage === 1) {
    return {
      ...existing,
      stage: 2,
      dueDate: addDaysIso(nowIso, 7), // Day +7 second cold retest!
      lastReviewed: nowIso,
    };
  }

  return {
    ...existing,
    stage: 3, // Graduated (Cold-Retained!)
    dueDate: addDaysIso(nowIso, 30),
    lastReviewed: nowIso,
  };
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Backward-compatible importer for ChatGPT's v1 `Summit29_practice.json`
 */
export function importLegacyV1Backup(current: SummitState, legacyObj: Record<string, unknown>): {
  next: SummitState;
  importedCount: number;
} {
  const done = (legacyObj.done as Record<string, boolean>) || {};
  const notes = (legacyObj.notes as Record<string, string>) || {};
  const study = (legacyObj.study as Record<string, { note?: string }>) || {};
  let importedCount = 0;

  const nextModules = { ...current.modules };
  for (const [legacyKey, isDone] of Object.entries(done)) {
    if (isDone) {
      const note = study[legacyKey]?.note || '';
      const mappedKey = `legacy-${legacyKey}`;
      nextModules[mappedKey] = {
        scenarioPassed: true,
        proofNote: note || `Imported from Summit 29 v1 (${legacyKey})`,
        completedAt: todayIso(),
      };
      importedCount++;
    }
  }

  const nextMistakes = [...current.mistakes];
  for (const [lvl, noteText] of Object.entries(notes)) {
    if (typeof noteText === 'string' && noteText.trim().length > 0) {
      nextMistakes.push({
        id: `v1-note-${lvl}-${Date.now()}`,
        createdAt: todayIso(),
        topic: `Summit 29 v1 Level ${Number(lvl) + 1} Boss Proof`,
        category: 'concept-gap',
        whatFailed: 'Imported v1 reflection note',
        fixRule: noteText.trim().slice(0, 400),
        retestedCold: true,
      });
    }
  }

  return {
    next: {
      ...current,
      modules: nextModules,
      mistakes: nextMistakes,
    },
    importedCount,
  };
}

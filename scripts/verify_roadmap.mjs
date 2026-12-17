import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const techSrc = fs.readFileSync(path.join(root, 'src/data/technicalSkills.ts'), 'utf8');
const softSrc = fs.readFileSync(path.join(root, 'src/data/softSkills.ts'), 'utf8');
const campsSrc = fs.readFileSync(path.join(root, 'src/data/campsAndGuides.ts'), 'utf8');
const sprintsSrc = fs.readFileSync(path.join(root, 'src/data/sprintPacks.ts'), 'utf8');

const techIds = [...techSrc.matchAll(/id:\s*'(T\d+)'/g)].map((m) => m[1]);
const softIds = [...softSrc.matchAll(/id:\s*'(S\d+)'/g)].map((m) => m[1]);
const allSkillSet = new Set([...techIds, ...softIds]);
const campNums = [...campsSrc.matchAll(/number:\s*'(\d+)'/g)].map((m) => m[1]);
const wsIds = [...campsSrc.matchAll(/id:\s*'(WS-\d+)'/g)].map((m) => m[1]);
const spIds = [...sprintsSrc.matchAll(/id:\s*'(SP-\d+)'/g)].map((m) => m[1]);

if (techIds.length !== 76) throw new Error(`Expected 76 Technical skills, got ${techIds.length}`);
if (softIds.length !== 70) throw new Error(`Expected 70 Soft skills, got ${softIds.length}`);
if (allSkillSet.size !== 146) throw new Error('Duplicate skill ID detected');
if (campNums.length !== 10) throw new Error(`Expected 10 Camps, got ${campNums.length}`);
if (wsIds.length !== 14) throw new Error(`Expected 14 Whole-Subject Guides, got ${wsIds.length}`);
if (spIds.length !== 15) throw new Error(`Expected 15 Course Sprint Packs, got ${spIds.length}`);

// Verify every linkedSkillIds reference in sprintPacks.ts & campsAndGuides.ts exists in 146 skills
for (const src of [campsSrc, sprintsSrc]) {
  for (const m of src.matchAll(/linkedSkillIds:\s*\[([^\]]+)\]/g)) {
    const ids = [...m[1].matchAll(/'([TS]\d+)'/g)].map((x) => x[1]);
    for (const id of ids) {
      if (!allSkillSet.has(id)) {
        throw new Error(`Invalid linkedSkillIds reference: ${id}`);
      }
    }
  }
}

// Verify 3-slot fields counts
const lectureCount =
  [...techSrc.matchAll(/lectureSource:/g)].length +
  [...softSrc.matchAll(/lectureSource:/g)].length;
const revisionCount =
  [...techSrc.matchAll(/revisionResource:/g)].length +
  [...softSrc.matchAll(/revisionResource:/g)].length;
const practiceCount =
  [...techSrc.matchAll(/practiceResource:/g)].length +
  [...softSrc.matchAll(/practiceResource:/g)].length;

if (lectureCount !== 146 || revisionCount !== 146 || practiceCount !== 146) {
  throw new Error(
    `Expected 146 lecture/revision/practice slots, got ${lectureCount}/${revisionCount}/${practiceCount}`
  );
}

// Verify 1-Teacher-Per-Subject consistency
const lecConstMap = new Map();
for (const src of [techSrc, softSrc]) {
  for (const m of src.matchAll(
    /const\s+(LEC_[A-Z0-9_]+):\s*ExternalResource\s*=\s*\{[\s\S]*?expertOrOrg:\s*'([^']+)'[\s\S]*?\};/g
  )) {
    lecConstMap.set(m[1], m[2]);
  }
}

const subjectTeachers = new Map();
for (const src of [techSrc, softSrc]) {
  const blocks = src.split(/\n  \{\n    id:\s*'/g).slice(1);
  for (const b of blocks) {
    const id = b.slice(0, b.indexOf("'"));
    const sgMatch = b.match(/subjectGroup:\s*'([^']+)'/);
    if (!sgMatch) throw new Error(`Missing subjectGroup on ${id}`);
    const sg = sgMatch[1];

    let teacher = null;
    const constMatch = b.match(/lectureSource:\s*(LEC_[A-Z0-9_]+)/);
    if (constMatch) {
      teacher = lecConstMap.get(constMatch[1]);
    } else {
      const inlineMatch = b.match(/lectureSource:\s*\{[\s\S]*?expertOrOrg:\s*'([^']+)'/);
      if (inlineMatch) teacher = inlineMatch[1];
    }
    if (!teacher) throw new Error(`Could not resolve lecture teacher on ${id}`);

    if (!subjectTeachers.has(sg)) subjectTeachers.set(sg, new Set());
    subjectTeachers.get(sg).add(teacher);
  }
}

for (const [sg, teachers] of subjectTeachers.entries()) {
  if (sg === 'IITM College Fast-Pass') continue;
  if (teachers.size !== 1) {
    throw new Error(
      `1-Teacher-Per-Subject violated for "${sg}": found ${[...teachers].join(' | ')}`
    );
  }
}

const allUrls = [
  ...techSrc.matchAll(/url:\s*'([^']+)'/g),
  ...softSrc.matchAll(/url:\s*'([^']+)'/g),
  ...campsSrc.matchAll(/url:\s*'([^']+)'/g),
  ...sprintsSrc.matchAll(/url:\s*'([^']+)'/g),
].map((m) => m[1]);

for (const u of allUrls) {
  if (!u.startsWith('https://')) {
    throw new Error(`Invalid URL: ${u}`);
  }
}

console.log(
  `✓ Verified 10 Camps, 15 Solo Sprint Packs, 14 Whole-Subject Guides, 76 Technical + 70 Soft = 146 Skills, and ${allUrls.length} HTTPS links!`
);

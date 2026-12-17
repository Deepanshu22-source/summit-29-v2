import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const techSrc = fs.readFileSync(path.join(root, 'src/data/technicalSkills.ts'), 'utf8');
const softSrc = fs.readFileSync(path.join(root, 'src/data/softSkills.ts'), 'utf8');
const campsSrc = fs.readFileSync(path.join(root, 'src/data/campsAndGuides.ts'), 'utf8');

const techIds = [...techSrc.matchAll(/id:\s*'(T\d+)'/g)].map((m) => m[1]);
const softIds = [...softSrc.matchAll(/id:\s*'(S\d+)'/g)].map((m) => m[1]);
const campNums = [...campsSrc.matchAll(/number:\s*'(\d+)'/g)].map((m) => m[1]);
const wsIds = [...campsSrc.matchAll(/id:\s*'(WS-\d+)'/g)].map((m) => m[1]);

if (techIds.length !== 76) throw new Error(`Expected 76 Technical skills, got ${techIds.length}`);
if (softIds.length !== 70) throw new Error(`Expected 70 Soft skills, got ${softIds.length}`);
if (new Set([...techIds, ...softIds]).size !== 146) throw new Error('Duplicate skill ID detected');
if (campNums.length !== 10) throw new Error(`Expected 10 Camps, got ${campNums.length}`);
if (wsIds.length !== 14) throw new Error(`Expected 14 Whole-Subject Guides, got ${wsIds.length}`);

const allUrls = [
  ...techSrc.matchAll(/url:\s*'([^']+)'/g),
  ...softSrc.matchAll(/url:\s*'([^']+)'/g),
  ...campsSrc.matchAll(/url:\s*'([^']+)'/g),
].map((m) => m[1]);

for (const u of allUrls) {
  if (!u.startsWith('https://')) {
    throw new Error(`Invalid URL: ${u}`);
  }
}

console.log(`✓ Verified 10 Camps, 14 Whole-Subject Guides, 76 Technical + 70 Soft = 146 Skills, and ${allUrls.length} HTTPS resource links!`);

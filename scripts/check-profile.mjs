import { access, readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const profile = JSON.parse(await readFile(join(root, 'data/profile.json'), 'utf8'));
const proofSnapshot = JSON.parse(await readFile(join(root, 'data/proof-snapshot.json'), 'utf8'));
const errors = [];

// Check the existing artwork and the saved contribution data.
const uniqueAssets = (await readdir(join(root, 'assets')))
  .filter(name => name.endsWith('.svg'))
  .map(name => `./assets/${name}`);

if (uniqueAssets.length !== 8) {
  errors.push(`Expected 8 generated SVGs; found ${uniqueAssets.length}.`);
}

for (const ref of uniqueAssets) {
  const normalized = ref.replace(/^\.\//, '');
  const fullPath = join(root, normalized);
  try {
    await access(fullPath);
  } catch {
    errors.push(`Missing asset: ${ref}`);
    continue;
  }

  const svg = await readFile(fullPath, 'utf8');
  const metadata = await stat(fullPath);
  if (metadata.size > 80_000) errors.push(`${ref} exceeds the 80 KB asset budget.`);
  if (!/<svg\b[^>]*\bwidth="\d+"[^>]*\bheight="\d+"[^>]*\bviewBox="[^"]+"/i.test(svg)) errors.push(`${ref} needs numeric intrinsic dimensions and a viewBox.`);
  if (!/<svg\b[^>]*\brole="img"/i.test(svg)) errors.push(`${ref} has no image role.`);
  if (!/<title\b/i.test(svg) || !/<desc\b/i.test(svg)) errors.push(`${ref} needs title and desc elements.`);
  if (/<(?:script|foreignObject|iframe|image|use)\b/i.test(svg)) errors.push(`${ref} contains an unsafe, externalizable, or fragile SVG element.`);
  if (/(?:href|xlink:href|url\()\s*["']?https?:\/\//i.test(svg)) errors.push(`${ref} contains an external SVG dependency.`);
  if (ref.includes('-mobile')) {
    const fontSizes = [...svg.matchAll(/font-size="([\d.]+)"/g)].map((match) => Number(match[1]));
    if (!fontSizes.length || Math.min(...fontSizes) < 10) errors.push(`${ref} uses text smaller than the 10-unit mobile floor.`);
  }
}

const contributions = new Map(proofSnapshot.upstreamMerges.map(pr => [pr.url, pr]));
for (const [url, pr] of contributions) {
  if (!pr.mergedAt || url !== `https://github.com/${pr.repository}/pull/${pr.number}`) {
    errors.push(`Invalid merge in contribution snapshot: ${url}`);
  }
}
if (profile.verifiedAt !== proofSnapshot.verifiedAt ||
    contributions.size !== proofSnapshot.summary.upstreamMerges) {
  errors.push('The dated contribution snapshot is inconsistent.');
}

if (errors.length) {
  console.error('Profile integrity check failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Verified ${uniqueAssets.length} assets and ${contributions.size} recorded merges.`);

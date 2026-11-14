import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchContributions } from './parse.mjs';

const username = process.env.GITHUB_USERNAME || 'roviczzz';
const target = fileURLToPath(new URL('../src/data/github-contributions.json', import.meta.url));

const snapshot = await fetchContributions(username);
await mkdir(dirname(target), { recursive: true });
await writeFile(target, `${JSON.stringify(snapshot, null, 2)}\n`);

console.log(`Wrote ${snapshot.days.length} days for ${snapshot.username} to ${target}`);

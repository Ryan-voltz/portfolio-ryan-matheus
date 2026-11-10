// Launch guard: lists every fact the site still needs before going live.
// Usage: node scripts/launch-guard.mjs [--strict]   (--strict exits 1 when anything is missing)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const missing = [];

// 1. Placeholders left in any message file.
const files = ['en', 'pt', 'es'].flatMap((l) => {
  const out = [`messages/${l}.json`];
  const dir = path.join(root, 'messages', l);
  if (existsSync(dir)) out.push(...readdirSync(dir).map((f) => `messages/${l}/${f}`));
  return out;
});
for (const f of files) {
  const text = readFileSync(path.join(root, f), 'utf8');
  for (const m of text.matchAll(/\[(FILL IN|A CONFIRMAR|A PREENCHER|TODO)[^\]]*\]/g)) missing.push(`${f}: ${m[0]}`);
}

// 2. Featured cases still waiting for a result.
const projects = readFileSync(path.join(root, 'src/content/projects.ts'), 'utf8');
for (const m of projects.matchAll(/slug: '([^']+)'[\s\S]*?result: '(pending)'/g)) missing.push(`src/content/projects.ts: result of "${m[1]}" is still pending`);

// 3. The production URL.
if (!process.env.NEXT_PUBLIC_SITE_URL) missing.push('NEXT_PUBLIC_SITE_URL is not set (falls back to https://ryanmatheus.com.br)');

if (missing.length) {
  console.warn(`launch-guard: ${missing.length} item(s) to settle before launch:`);
  for (const m of missing) console.warn(`  - ${m}`);
  if (process.argv.includes('--strict')) process.exit(1);
} else {
  console.log('launch-guard: nothing missing.');
}

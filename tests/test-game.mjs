// Headless checks: scene data sanity + every difference inside its panel.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('../game/src/data.js', import.meta.url), 'utf8'), ctx);
const { panel, scenes } = ctx.window.TWIN;
let fail = 0;
const ok = (cond, msg) => { console.log(cond ? 'ok' : 'FAIL', msg); if (!cond) fail++; };
ok(scenes.length === 3, 'three scenes');
for (const s of scenes) {
  ok(s.diffs.length === 12, `${s.id}: 12 differences`);
  ok(new Set(s.diffs.map(d => d.id)).size === 12, `${s.id}: unique diff ids`);
  for (const d of s.diffs) {
    ok(d.x - d.r >= -6 && d.x + d.r <= panel.w + 6 && d.y - d.r >= -6 && d.y + d.r <= panel.h + 6,
      `${s.id}/${d.id} inside panel`);
    ok(typeof d.label === 'string' && d.label.length > 8, `${s.id}/${d.id} has a label`);
  }
  // no two differences overlap so much that one click is ambiguous
  for (let i = 0; i < s.diffs.length; i++) for (let j = i + 1; j < s.diffs.length; j++) {
    const a = s.diffs[i], b = s.diffs[j];
    ok(Math.hypot(a.x - b.x, a.y - b.y) > Math.min(a.r, b.r), `${s.id}: ${a.id}/${b.id} separable`);
  }
}
console.log(fail ? `${fail} FAILURES` : 'all checks passed');
process.exit(fail ? 1 : 0);

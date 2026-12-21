// Compiles every exercise with the local JDK: starters must compile and fail, solutions must pass. Also checks the "what does it print" answers.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFile } from 'child_process';
globalThis.window = {}; (0, eval)(fs.readFileSync(new URL('../data.js', import.meta.url), 'utf8')); const D = window.LAB_DATA;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'labs-')); let bad = 0;
let n = 0; const java = src => new Promise(res => { const d = path.join(dir, String(n++)); fs.mkdirSync(d); const f = path.join(d, 'Main.java'); fs.writeFileSync(f, src); execFile('java', [f], { timeout: 60000 }, (e, out, err) => res({ out, err })); });
const each = async (list, fn) => { const q = [...list]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await fn(q.shift()); })); };
const expect = (ok, msg) => { if (!ok) { bad++; console.log('BAD  ' + msg); } };
await each(D.exercises, async x => {
  const s = await java(D.wrap(x.sol, x.tests)); expect(/ALL PASSED/.test(s.out) && !/FAIL/.test(s.out), x.id + ' solution\n' + s.out + s.err.slice(0, 800));
  if (x.id === 'w1-shapes') { const st = await java(D.wrap(x.start, x.tests)); expect(!/ALL PASSED/.test(st.out), x.id + ' starter passes'); return; }
  const st = await java(D.wrap(x.start, x.tests)); expect(!/error:/.test(st.err) || x.compileFail, x.id + ' starter does not compile\n' + st.err.slice(0, 500)); expect(!/ALL PASSED/.test(st.out), x.id + ' starter already passes');
});
// wrong answers that must be caught
const swap = (id, a, b) => { const x = D.exercises.find(x => x.id === id); expect(x.sol.includes(a), id + ' mutation is stale'); return [id, x.sol.replaceAll(a, b), x.tests, false]; };
const extra = [swap('w2-words', 'new TreeMap', 'new HashMap'), swap('w2-streams', 'Emp::dept, TreeMap::new,', 'Emp::dept, HashMap::new,'), swap('w7-singleton', 'private Config() {}', 'Config() {}'), swap('w1-bank', 'if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");', 'if (amount == 0) throw new IllegalArgumentException("x");'),
  ['w7-counter', 'static class Counter { private final Lock l = new ReentrantLock(); private int c; void increment() { l.lock(); try { c++; } finally { l.unlock(); } } int get() { return c; } }', D.exercises.find(x => x.id === 'w7-counter').tests, true]];
await each(extra, async ([id, code, tests, good]) => { const r = await java(D.wrap(code, tests)); expect(/ALL PASSED/.test(r.out) === good && !/error:/.test(r.err), id + (good ? ' valid answer refused' : ' wrong answer accepted') + r.out + r.err.slice(0, 300)); });
await each(D.predict, async p => { const r = await java('import java.util.*; public class Main { public static void main(String[] args) {\n' + p.code + '\n} }'); expect(r.out.trim() === p.out, 'predict: ' + p.code + ' -> ' + r.out + r.err.slice(0, 300)); });
console.log(`${D.exercises.length} exercises, ${D.predict.length} predictions, ${bad} problems`); process.exit(bad ? 1 : 0);

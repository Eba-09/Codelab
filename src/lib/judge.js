import 'server-only';
import hiddenTests from '@/data/tests.json';
import { getProblem } from '@/lib/data';
import { LIMITS, mapLimit } from '@/lib/runners';

/**
 * Илгээсэн кодыг бодлогын бүх тестээр (жишээ + нууц) шалгана.
 * Нууц тестүүд (src/data/tests.json) ЗӨВХӨН сервер дээр байна — хөтөч рүү хэзээ ч илгээгдэхгүй.
 * Тест үүсгэх/шинэчлэх: `npm run gen:tests`
 */

/** Мөр бүрийн төгсгөлийн зай, файлын төгсгөлийн хоосон мөрийг үл тооно */
export const normalize = (s = '') =>
  String(s)
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');

const tokens = (s) => String(s).split(/\s+/).filter(Boolean);

/**
 * Хариу зөв эсэх. Эхлээд мөр мөрөөр яг адилхан эсэхийг, тэгээгүй бол (strict биш бодлогод)
 * үг/тоо бүр дарааллаараа адил эсэхийг шалгана — "1 2 3" ба "1\n2\n3" хоёулаа зөв.
 */
export function isCorrect(expected, got, strict = false) {
  const e = normalize(expected);
  const g = normalize(got);
  if (e === g) return true;
  if (strict) return false;
  const a = tokens(e);
  const b = tokens(g);
  return a.length === b.length && a.every((t, i) => t === b[i]);
}

export function getJudgeData(problemId) {
  const data = getProblem(problemId);
  if (!data) return null;
  const extra = hiddenTests[String(data.problem.id)] ?? { tests: [] };
  return {
    strict: extra.strict === true,
    cases: [
      ...data.problem.examples.map((e, i) => ({ kind: 'example', index: i + 1, input: e.input, output: e.output })),
      ...extra.tests.map((t, i) => ({ kind: 'hidden', index: i + 1, input: t.input, output: t.output })),
    ],
  };
}

const VERDICT_ORDER = ['compile_error', 'runtime_error', 'timeout', 'fail'];

/**
 * @returns {{ verdict, passed, total, compileError?, cases: Array }}
 *   verdict: 'accepted' | 'wrong_answer' | 'runtime_error' | 'timeout' | 'compile_error'
 */
export async function judge({ code, problemId, run }) {
  const data = getJudgeData(problemId);
  if (!data) return null;
  const { cases, strict } = data;

  let compileError = null;
  const results = await mapLimit(cases, LIMITS.concurrency, async (c) => {
    if (compileError !== null) return { status: 'compile_error' };
    const r = await run({ code, stdin: c.input });
    if (r.status === 'compile_error') compileError = r.compileOutput || 'Хөрвүүлэлтийн алдаа';
    return r;
  });

  if (compileError !== null) {
    return { verdict: 'compile_error', compileError, passed: 0, total: cases.length, cases: [] };
  }

  const out = cases.map((c, i) => {
    const r = results[i];
    const status = r.status === 'ok' ? (isCorrect(c.output, r.stdout, strict) ? 'pass' : 'fail') : r.status;
    const base = { kind: c.kind, index: c.index, status, timeMs: r.timeMs };
    // Нууц тестийн оролт/хариуг хэзээ ч буцаахгүй
    if (c.kind === 'hidden') return base;
    return { ...base, input: c.input, expected: c.output, got: r.stdout, stderr: r.stderr };
  });

  const passed = out.filter((c) => c.status === 'pass').length;
  const firstBad = VERDICT_ORDER.find((v) => out.some((c) => c.status === v));
  const verdict = passed === out.length ? 'accepted' : firstBad === 'fail' ? 'wrong_answer' : firstBad;
  return { verdict, passed, total: out.length, cases: out };
}

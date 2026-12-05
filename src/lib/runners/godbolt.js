import 'server-only';
import { stripAnsi, TIME_GUARD, truncate } from './index';

/** https://github.com/compiler-explorer/compiler-explorer/blob/main/docs/API.md */
const COMPILER = process.env.GODBOLT_COMPILER || 'g132'; // x86-64 gcc 13.2
const ENDPOINT = `https://godbolt.org/api/compiler/${COMPILER}/compile`;

const join = (arr) => stripAnsi((arr ?? []).map((l) => l.text).join('\n'));

export async function run({ code, stdin }) {
  const started = Date.now();
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        source: code,
        files: [TIME_GUARD],
        options: {
          userArguments: `-std=c++17 -O2 -fdiagnostics-color=never -include ${TIME_GUARD.filename}`,
          executeParameters: { args: [], stdin: stdin ?? '' },
          compilerOptions: { executorRequest: true, skipAsm: true },
          filters: { execute: true },
          tools: [],
          libraries: [],
        },
        lang: 'c++',
        allowStoreCodeDebug: false,
      }),
      signal: AbortSignal.timeout(25000),
      cache: 'no-store',
    });
  } catch (e) {
    throw new Error(`Godbolt сүлжээ: ${e.message}`);
  }
  if (!res.ok) throw new Error(`Godbolt ${res.status}`);
  const d = await res.json();

  const build = d.buildResult ?? {};
  const compileOutput = truncate(join(build.stderr));
  if (build.code !== undefined && build.code !== 0) {
    return { status: 'compile_error', stdout: '', stderr: '', compileOutput, exitCode: build.code, timeMs: 0 };
  }
  if (d.didExecute === false) throw new Error('Godbolt: програм ажиллаагүй');

  const exitCode = Number(d.code ?? 0);
  const stderr = join(d.stderr);
  const timeMs = Number.isFinite(Number(d.execTime)) ? Number(d.execTime) : Date.now() - started;
  const timedOut = d.timedOut === true || /SIGALRM|SIGXCPU|processing time exceeded/i.test(stderr) || exitCode === 142;
  return {
    status: timedOut ? 'timeout' : exitCode !== 0 ? 'runtime_error' : 'ok',
    stdout: truncate(join(d.stdout)),
    stderr: truncate(stderr),
    compileOutput,
    exitCode,
    timeMs,
  };
}

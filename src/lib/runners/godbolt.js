import 'server-only';
import { truncate } from './index';

/** https://github.com/compiler-explorer/compiler-explorer/blob/main/docs/API.md */
const COMPILER = process.env.GODBOLT_COMPILER || 'g132'; // x86-64 gcc 13.2
const ENDPOINT = `https://godbolt.org/api/compiler/${COMPILER}/compile`;

const join = (arr) => (arr ?? []).map((l) => l.text).join('\n');

export async function run({ code, stdin }) {
  const started = Date.now();
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      source: code,
      options: {
        userArguments: '-std=c++17 -O2',
        executeParameters: { args: [], stdin: stdin ?? '' },
        compilerOptions: { executorRequest: true },
        filters: { execute: true },
        tools: [],
        libraries: [],
      },
      lang: 'c++',
      allowStoreCodeDebug: false,
    }),
    signal: AbortSignal.timeout(20000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Godbolt ${res.status}`);
  const d = await res.json();
  const timeMs = Number(d.execTime) || Date.now() - started;

  const build = d.buildResult ?? {};
  const compileOutput = truncate(join(build.stderr));
  if (build.code && build.code !== 0) {
    return { status: 'compile_error', stdout: '', stderr: '', compileOutput, exitCode: build.code, timeMs };
  }
  const exitCode = Number(d.code ?? 0);
  const timedOut = d.timedOut === true || exitCode === -1;
  return {
    status: timedOut ? 'timeout' : exitCode !== 0 ? 'runtime_error' : 'ok',
    stdout: truncate(join(d.stdout)),
    stderr: truncate(join(d.stderr)),
    compileOutput,
    exitCode,
    timeMs,
  };
}

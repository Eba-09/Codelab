import 'server-only';
import { LIMITS, truncate } from './index';

/** https://github.com/melpon/wandbox/blob/master/kennel2/API.rst */
const ENDPOINT = 'https://wandbox.org/api/compile.json';
const COMPILER = process.env.WANDBOX_COMPILER || 'gcc-head';

export async function run({ code, stdin }) {
  const started = Date.now();
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      compiler: COMPILER,
      code,
      stdin: stdin ?? '',
      'compiler-option-raw': '-std=c++17\n-O2',
      save: false,
    }),
    signal: AbortSignal.timeout(20000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Wandbox ${res.status}`);
  const d = await res.json();
  const timeMs = Date.now() - started;

  const compileOutput = truncate(d.compiler_error || '');
  // Хөрвүүлэлт амжилтгүй: program_* талбар байхгүй, status 1 гэх мэт
  if (d.compiler_error && d.program_output === undefined && d.program_error === undefined && String(d.status) !== '0') {
    return { status: 'compile_error', stdout: '', stderr: '', compileOutput, exitCode: Number(d.status) || 1, timeMs };
  }

  const signal = d.signal || '';
  const exitCode = Number(d.status ?? 0);
  let status = 'ok';
  if (/Killed|SIGKILL|SIGXCPU/i.test(signal)) status = 'timeout';
  else if (signal || exitCode !== 0) status = 'runtime_error';

  return {
    status,
    stdout: truncate(d.program_output || ''),
    stderr: truncate([d.program_error, signal && `Signal: ${signal}`].filter(Boolean).join('\n')),
    compileOutput,
    exitCode,
    timeMs,
    timeLimitSec: LIMITS.timeLimitSec,
  };
}

import 'server-only';
import { truncate } from './index';

/** https://github.com/melpon/wandbox/blob/master/kennel2/API.rst */
const ENDPOINT = 'https://wandbox.org/api/compile.json';
const COMPILER = process.env.WANDBOX_COMPILER || 'gcc-head';

/** Wandbox өөрөө ажиллахгүй үед ("OCI runtime error", status 126/127 гэх мэт) — сурагчийн алдаа биш */
const isInfraError = (d) =>
  /OCI runtime|Resource temporarily unavailable|crun:|runc:/i.test(`${d.compiler_message || ''}${d.program_message || ''}`) ||
  ['126', '127'].includes(String(d.status));

export async function run({ code, stdin }) {
  const started = Date.now();
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compiler: COMPILER,
        code,
        stdin: stdin ?? '',
        'compiler-option-raw': '-std=c++17\n-O2\n-fdiagnostics-color=never',
        save: false,
      }),
      signal: AbortSignal.timeout(25000),
      cache: 'no-store',
    });
  } catch (e) {
    throw new Error(`Wandbox сүлжээ: ${e.message}`);
  }
  if (!res.ok) throw new Error(`Wandbox ${res.status}`);
  const d = await res.json();
  if (isInfraError(d)) throw new Error(`Wandbox: ${String(d.compiler_message || d.program_message || d.status).trim()}`);
  const timeMs = Date.now() - started;

  const compileOutput = truncate(d.compiler_error || '');
  // Хөрвүүлэлт амжилтгүй: program_* талбар байхгүй
  if (d.compiler_error && !d.program_output && !d.program_error && String(d.status) !== '0' && !d.signal) {
    return { status: 'compile_error', stdout: '', stderr: '', compileOutput, exitCode: Number(d.status) || 1, timeMs: 0 };
  }

  const signal = d.signal || '';
  const exitCode = Number(d.status ?? 0);
  let status = 'ok';
  if (/Killed|SIGKILL|SIGXCPU|Alarm|SIGALRM/i.test(signal)) status = 'timeout';
  else if (signal || exitCode !== 0) status = 'runtime_error';

  return {
    status,
    stdout: truncate(d.program_output || ''),
    stderr: truncate([d.program_error, signal && `Signal: ${signal}`].filter(Boolean).join('\n')),
    compileOutput,
    exitCode,
    timeMs,
  };
}

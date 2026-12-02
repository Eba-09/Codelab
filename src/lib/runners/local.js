import 'server-only';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { LIMITS, truncate } from './index';

/**
 * ЗӨВХӨН ЛОКАЛ ХӨГЖҮҮЛЭЛТЭД (RUNNER=local). Компьютер дээр g++ суусан байх ёстой.
 * Production-д идэвхждэггүй — хамгаалалтгүй тул олон нийтэд нээж болохгүй.
 */
function exec(cmd, args, { input = '', timeoutMs, cwd }) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { cwd });
    let stdout = '';
    let stderr = '';
    let killed = false;
    const timer = setTimeout(() => {
      killed = true;
      p.kill('SIGKILL');
    }, timeoutMs);
    p.stdout.on('data', (b) => {
      if (stdout.length < LIMITS.outputBytes * 2) stdout += b;
    });
    p.stderr.on('data', (b) => {
      if (stderr.length < LIMITS.outputBytes * 2) stderr += b;
    });
    p.on('error', (e) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: String(e), killed });
    });
    p.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, killed });
    });
    p.stdin.on('error', () => {});
    p.stdin.end(input);
  });
}

export async function run({ code, stdin }) {
  const dir = await mkdtemp(path.join(tmpdir(), 'codelab-'));
  try {
    await writeFile(path.join(dir, 'main.cpp'), code);
    const c = await exec('g++', ['-std=c++17', '-O2', '-o', 'main', 'main.cpp'], { cwd: dir, timeoutMs: 20000 });
    if (c.code !== 0) {
      return { status: 'compile_error', stdout: '', stderr: '', compileOutput: truncate(c.stderr), exitCode: c.code, timeMs: 0 };
    }
    const started = Date.now();
    const r = await exec(path.join(dir, 'main'), [], { cwd: dir, input: stdin ?? '', timeoutMs: LIMITS.timeLimitSec * 1000 });
    const timeMs = Date.now() - started;
    return {
      status: r.killed ? 'timeout' : r.code !== 0 ? 'runtime_error' : 'ok',
      stdout: truncate(r.stdout),
      stderr: truncate(r.stderr),
      compileOutput: truncate(c.stderr),
      exitCode: r.code,
      timeMs,
    };
  } finally {
    rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

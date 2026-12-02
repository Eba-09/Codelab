import { NextResponse } from 'next/server';
import { getRunner, LIMITS } from '@/lib/runners';
import { AccessError, checkRateLimit, checkRunAccess } from '@/lib/runAccess';
import { runnerConfig } from '@/config/runner';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const bytes = (s) => Buffer.byteLength(String(s ?? ''), 'utf8');

/**
 * POST /api/run
 * Header: Authorization: Bearer <Firebase ID token>
 * Body:   { code: string, inputs: string[] }   (1–4 оролт)
 * Хариу:  { results: [{ status, stdout, stderr, compileOutput, exitCode, timeMs }] }
 */
export async function POST(request) {
  if (!runnerConfig.enabled) return NextResponse.json({ error: 'Код ажиллуулах түр хаалттай.' }, { status: 503 });

  try {
    const { uid } = await checkRunAccess(request);

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Буруу хүсэлт.' }, { status: 400 });
    }
    const code = typeof body?.code === 'string' ? body.code : '';
    const inputs = Array.isArray(body?.inputs) ? body.inputs.map((x) => String(x ?? '')) : [''];

    if (!code.trim()) return NextResponse.json({ error: 'Код хоосон байна.' }, { status: 400 });
    if (bytes(code) > LIMITS.codeBytes) return NextResponse.json({ error: 'Код хэт урт байна (64 KB хүртэл).' }, { status: 413 });
    if (inputs.length < 1 || inputs.length > LIMITS.maxInputs) return NextResponse.json({ error: 'Оролтын тоо буруу.' }, { status: 400 });
    if (inputs.some((i) => bytes(i) > LIMITS.inputBytes)) return NextResponse.json({ error: 'Оролт хэт урт байна (64 KB хүртэл).' }, { status: 413 });

    checkRateLimit(uid);
    const run = await getRunner();

    const results = [];
    for (const stdin of inputs) {
      const r = await run({ code, stdin });
      results.push(r);
      if (r.status === 'compile_error') break; // дахин хөрвүүлэх нь утгагүй
    }
    return NextResponse.json({ results });
  } catch (err) {
    if (err instanceof AccessError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[api/run]', err);
    return NextResponse.json({ error: 'Код ажиллуулах сервер хариу өгсөнгүй. Түр хүлээгээд дахин оролдоно уу.' }, { status: 502 });
  }
}

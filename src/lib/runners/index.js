import 'server-only';

/**
 * Код ажиллуулах арын серверийг сонгоно. Сайтын бусад хэсэгт гар хүрэлгүй солигдоно:
 *   RUNNER=wandbox   (анхдагч, үнэгүй)
 *   RUNNER=godbolt   (үнэгүй, нөөц)
 *   RUNNER=local     (зөвхөн локал хөгжүүлэлт — компьютер дээр g++ хэрэгтэй)
 *   хожим: RUNNER=judge0 (өөрийн сервер)
 *
 * Бүх runner нэг ижил хариу буцаана:
 *   { status: 'ok' | 'compile_error' | 'runtime_error' | 'timeout' | 'error',
 *     stdout, stderr, compileOutput, exitCode, timeMs }
 */
export const LIMITS = {
  codeBytes: 64 * 1024,
  inputBytes: 64 * 1024,
  outputBytes: 64 * 1024,
  maxInputs: 4,
  timeLimitSec: 2,
};

export function truncate(s = '') {
  const str = String(s ?? '');
  return str.length > LIMITS.outputBytes ? `${str.slice(0, LIMITS.outputBytes)}\n… (гаралт хэт урт тул тасаллаа)` : str;
}

export async function getRunner() {
  const name = (process.env.RUNNER || 'wandbox').toLowerCase();
  switch (name) {
    case 'local':
      if (process.env.NODE_ENV === 'production') throw new Error('RUNNER=local нь зөвхөн хөгжүүлэлтэд');
      return (await import('./local')).run;
    case 'godbolt':
      return (await import('./godbolt')).run;
    case 'wandbox':
    default:
      return (await import('./wandbox')).run;
  }
}

import 'server-only';

/**
 * Код ажиллуулах арын серверийг сонгоно. Сайтын бусад хэсэгт гар хүрэлгүй солигдоно:
 *   RUNNER=godbolt   (анхдагч, үнэгүй, хурдан — Compiler Explorer)
 *   RUNNER=wandbox   (үнэгүй, нөөц)
 *   RUNNER=local     (зөвхөн локал хөгжүүлэлт — компьютер дээр g++ хэрэгтэй)
 *
 * Үндсэн сервер унасан (сүлжээ/5xx) үед нөгөө үнэгүй сервер рүү автоматаар шилжинэ.
 *
 * Бүх runner нэг ижил хариу буцаана:
 *   { status: 'ok' | 'compile_error' | 'runtime_error' | 'timeout',
 *     stdout, stderr, compileOutput, exitCode, timeMs }
 * Дэд бүтцийн алдаа (сервер ажиллахгүй) бол throw хийнэ — сурагчийн кодын алдаа гэж тооцохгүй.
 */
export const LIMITS = {
  codeBytes: 64 * 1024,
  inputBytes: 64 * 1024,
  outputBytes: 64 * 1024,
  maxInputs: 4, // "Өөрийн оролт" горимд нэг удаад
  /** Програмын ажиллах хугацааны дээд хязгаар (ханын цаг, сек). Алсын сервер удаан тул бодлогын хязгаараас илүү өгнө. */
  wallLimitSec: 3,
  /** Нэг илгээлтийн тестүүдийг зэрэг хэдээр ажиллуулах */
  concurrency: 8,
};

export function truncate(s = '') {
  const str = String(s ?? '');
  return str.length > LIMITS.outputBytes ? `${str.slice(0, LIMITS.outputBytes)}\n… (гаралт хэт урт тул тасаллаа)` : str;
}

/** Терминалын өнгөний кодыг арилгана */
export const stripAnsi = (s = '') => String(s).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');

/**
 * Хязгааргүй давталттай код алсын сервер дээр 20+ секунд гацахаас сэргийлж
 * програм эхлэхэд alarm() тавина → хугацаа хэтэрвэл SIGALRM-оор зогсоно.
 * Тусдаа header болгоод `-include`-ээр оруулна: хэрэглэгчийн код өөрчлөгдөхгүй, алдааны
 * мөрийн дугаар зөв хэвээр, `#define int long long` гэх мэт макро нөлөөлөхгүй.
 */
export const TIME_GUARD = {
  filename: 'codelab_guard.h',
  contents:
    `extern "C" unsigned int alarm(unsigned int) noexcept;\n` +
    `namespace codelab_guard_ { struct T { T() { alarm(${LIMITS.wallLimitSec}); } } t_; }\n`,
};

const loaders = {
  godbolt: () => import('./godbolt'),
  wandbox: () => import('./wandbox'),
  local: () => import('./local'),
};

export async function getRunner() {
  const name = (process.env.RUNNER || 'godbolt').toLowerCase();
  if (name === 'local') {
    if (process.env.NODE_ENV === 'production') throw new Error('RUNNER=local нь зөвхөн хөгжүүлэлтэд');
    return (await loaders.local()).run;
  }
  const primaryName = loaders[name] ? name : 'godbolt';
  const fallbackName = primaryName === 'godbolt' ? 'wandbox' : 'godbolt';
  const [primary, fallback] = await Promise.all([loaders[primaryName](), loaders[fallbackName]()]);

  return async (job) => {
    try {
      return await primary.run(job);
    } catch (err) {
      console.warn(`[runner] ${primaryName} амжилтгүй (${err.message}) → ${fallbackName}`);
      return fallback.run(job);
    }
  };
}

/** `items` бүрт `fn`-ийг зэрэг (ихдээ `limit`-ээр) ажиллуулж, дарааллыг хадгалан буцаана */
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

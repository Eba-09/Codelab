/**
 * Бодлого бүрийн НУУЦ тестийг үүсгэнэ → src/data/tests.json
 *
 *   node scripts/gen-tests.mjs
 *
 * Бодлого бүрт:
 *   solve(input) — зөв хариу гаргах лавлах шийдэл (JS)
 *   gen(i)       — i-р тестийн оролтыг үүсгэнэ (i = 0..count-1)
 * Шийдэл бүрийг эхлээд problems.js доторх жишээнүүдээр шалгана — тохирохгүй бол скрипт зогсоно.
 * Санамсаргүй тоо бодлого бүрт тогтмол seed-тэй тул дахин ажиллуулахад ижил тест гарна.
 *
 * Шинэ бодлого нэмэхдээ доорх `P` объектод { solve, gen } нэмээд скриптээ дахин ажиллуулна.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { problems } = await import(pathToFileURL(path.join(root, 'src/data/problems.js')).href);

/* ───────── Туслах функцууд ───────── */
let state = 1;
const seed = (s) => {
  state = (s * 2654435761) >>> 0 || 1;
};
const rnd = () => {
  // mulberry32
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (xs) => xs[ri(0, xs.length - 1)];
const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
const shuffle = (xs) => {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs;
};
const B = BigInt;
/** [lo, hi] мужаас санамсаргүй BigInt */
const rbig = (lo, hi) => {
  const span = B(hi) - B(lo) + 1n;
  let x = 0n;
  for (let i = 0; i < 4; i++) x = (x << 30n) + B(Math.floor(rnd() * 2 ** 30));
  return B(lo) + (x % span);
};
const word = (n, alpha = 'abcdefghijklmnopqrstuvwxyz') => Array.from({ length: n }, () => pick(alpha)).join('');
const toks = (s) => s.trim().split(/\s+/).filter(Boolean);
const nums = (s) => toks(s).map(Number);
const lines = (s) => s.replace(/\r/g, '').split('\n');
const J = (xs) => xs.join(' ');
const L = (xs) => xs.join('\n');
const isqrt = (n) => {
  if (n < 2n) return n;
  let x = B(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
};
const gcd = (a, b) => {
  while (b) [a, b] = [b, a % b];
  return a;
};
const MOD = 1000000007;
const MODN = 1000000007n;
const fixed = (x, d) => {
  // printf("%.*f")-тай зөрөх "яг хагас" тохиолдлыг тестэд оруулахгүй
  const s = Math.abs(x) * 10 ** d;
  if (Math.abs(s - Math.floor(s) - 0.5) < 1e-6) throw new Error('TIE');
  return x.toFixed(d);
};
const matrix = (n, m, a, b) => Array.from({ length: n }, () => arr(m, a, b));
const matStr = (M) => L(M.map(J));
/** Санамсаргүй холбоост граф (мод + нэмэлт ирмэг), олон ирмэг/гогцоогүй */
function randGraph(n, m, { connected = true, directed = false } = {}) {
  const seen = new Set();
  const E = [];
  const add = (u, v) => {
    if (u === v) return false;
    const k = directed ? `${u},${v}` : `${Math.min(u, v)},${Math.max(u, v)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    E.push([u, v]);
    return true;
  };
  if (connected) for (let v = 2; v <= n; v++) add(ri(1, v - 1), v);
  const maxE = (n * (n - 1)) / 2;
  let guard = 0;
  while (E.length < Math.min(m, maxE) && guard++ < m * 20) add(ri(1, n), ri(1, n));
  return shuffle(E);
}
const NAMES = ['Bat', 'Dorj', 'Anu', 'Saraa', 'Tuya', 'Bold', 'Ganaa', 'Nomin', 'Temuulen', 'Uyanga', 'Erdene', 'Zaya', 'Munkh', 'Oyun', 'Khulan', 'Sukh', 'Enkh', 'Badral', 'Tseren', 'Ariun'];

/* ───────── Бодлогууд ───────── */
// gen: (i) => оролт. `count` өгөөгүй бол 5 тест.
const P = {
  1: { solve: () => 'Hello, World!', gen: null },
  2: {
    solve: (s) => String(nums(s)[0] + nums(s)[1]),
    gen: (i) => [`1000000000 1000000000`, `-1000000000 -1000000000`, `0 0`, `${ri(-1e9, 1e9)} ${ri(-1e9, 1e9)}`, `-1000000000 999999999`][i],
  },
  3: {
    solve: (s) => String(nums(s).reduce((a, b) => a + b, 0)),
    gen: (i) => [`1000000 1000000 1000000`, `-1000000 -1000000 -1000000`, `0 0 0`, J(arr(3, -1e6, 1e6)), J(arr(3, -1e6, 1e6))][i],
  },
  4: {
    solve: (s) => String(B(toks(s)[0]) ** 2n),
    gen: (i) => ['1000000000', '-1000000000', '0', String(ri(-1e9, 1e9)), String(ri(46341, 1e9))][i],
  },
  5: {
    solve: (s) => {
      const [a, b] = nums(s);
      return `${a * b} ${2 * (a + b)}`;
    },
    gen: (i) => [`1 1`, `10000 10000`, `1 10000`, J(arr(2, 1, 1e4)), J(arr(2, 1, 1e4))][i],
  },
  6: {
    solve: (s) => {
      const [a, b] = nums(s);
      return fixed(a / b, 2);
    },
    gen: (i) => [`1 3`, `1000000 1`, `2 3`, J(arr(2, 1, 1e6)), `${ri(1, 1000)} ${ri(1, 1e6)}`][i],
  },
  7: {
    solve: (s) => {
      const n = nums(s)[0];
      const p = (x) => String(x).padStart(2, '0');
      return `${p(Math.floor(n / 3600))}:${p(Math.floor((n % 3600) / 60))}:${p(n % 60)}`;
    },
    gen: (i) => ['0', '86399', '59', '3600', String(ri(0, 86399))][i],
  },
  8: {
    solve: (s) => fixed((nums(s)[0] * 9) / 5 + 32, 1),
    gen: (i) => ['-273', '1000', '0', '-40', String(ri(-273, 1000))][i],
  },
  9: {
    solve: (s) => toks(s)[0].slice(-1),
    gen: (i) => ['0', '1000000000000000000', '7', String(rbig(1, '1000000000000000000')), String(rbig(1, '999999999999999999'))][i],
  },
  10: {
    solve: (s) => {
      const [a, b] = toks(s);
      return `${b} ${a}`;
    },
    gen: (i) => [`-1000000000 1000000000`, `0 0`, `7 7`, J(arr(2, -1e9, 1e9)), J(arr(2, -1e9, 1e9))][i],
  },
  11: {
    solve: (s) => (nums(s)[0] % 2 === 0 ? 'EVEN' : 'ODD'),
    gen: (i) => ['-7', '0', '-1000000000', '999999999', String(ri(-1e9, 1e9))][i],
  },
  12: {
    solve: (s) => {
      const n = nums(s)[0];
      return n > 0 ? 'POSITIVE' : n < 0 ? 'NEGATIVE' : 'ZERO';
    },
    gen: (i) => ['0', '1000000000', '-1', '1', String(ri(-1e9, 1e9))][i],
  },
  13: {
    solve: (s) => String(Math.max(...nums(s))),
    gen: (i) => [`-5 -3`, `7 7`, `1000000000 -1000000000`, J(arr(2, -1e9, 1e9)), J(arr(2, -1e9, 1e9))][i],
  },
  14: {
    solve: (s) => String(Math.max(...nums(s))),
    gen: (i) => [`-5 -3 -9`, `7 7 7`, `1 2 3`, `3 2 1`, J(arr(3, -1e9, 1e9))][i],
  },
  15: {
    solve: (s) => {
      const y = nums(s)[0];
      return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 'YES' : 'NO';
    },
    gen: (i) => ['2000', '2023', '1000000000', '4', '2100'][i],
  },
  16: {
    solve: (s) => {
      const [a, b, c] = nums(s);
      return a + b > c && a + c > b && b + c > a ? 'YES' : 'NO';
    },
    gen: (i) => [`1000000000 1000000000 1000000000`, `1 1 2`, `10 1 1`, `2 3 4`, `1 10 1`][i],
  },
  17: {
    solve: (s) => {
      const x = nums(s)[0];
      return x >= 90 ? 'A' : x >= 80 ? 'B' : x >= 70 ? 'C' : x >= 60 ? 'D' : 'F';
    },
    gen: (i) => ['100', '90', '79', '60', '0'][i],
  },
  18: {
    solve: (s) => {
      const m = nums(s)[0];
      return m === 12 || m <= 2 ? 'Өвөл' : m <= 5 ? 'Хавар' : m <= 8 ? 'Зун' : 'Намар';
    },
    gen: (i) => ['12', '1', '7', '9', '5'][i],
  },
  19: {
    solve: (s) => J(Array.from({ length: nums(s)[0] }, (_, i) => i + 1)),
    gen: (i) => ['1', '1000', '2', String(ri(3, 999)), String(ri(3, 999))][i],
  },
  20: {
    solve: (s) => {
      const n = B(toks(s)[0]);
      return String((n * (n + 1n)) / 2n);
    },
    gen: (i) => ['1', '1000000000', '100000', String(ri(1, 1e9)), String(ri(65536, 1e9))][i],
  },
  21: {
    solve: (s) => {
      let f = 1n;
      for (let i = 2n; i <= B(toks(s)[0]); i++) f *= i;
      return String(f);
    },
    gen: (i) => ['0', '1', '20', '13', '17'][i],
  },
  22: {
    solve: (s) => String([...toks(s)[0]].reduce((a, c) => a + Number(c), 0)),
    gen: (i) => ['0', '999999999999999999', '1000000000000000000', '7', String(rbig(1, '1000000000000000000'))][i],
  },
  23: {
    solve: (s) => String(Number([...toks(s)[0]].reverse().join(''))),
    gen: (i) => ['1', '1000000000', '987654321', '120', String(ri(1, 1e9))][i],
  },
  24: {
    solve: (s) => {
      const n = nums(s)[0];
      return L(Array.from({ length: 10 }, (_, i) => `${n} x ${i + 1} = ${n * (i + 1)}`));
    },
    gen: (i) => ['1', '100', '7', '12', String(ri(13, 99))][i],
  },
  25: {
    solve: (s) => {
      const n = nums(s)[0];
      if (n < 2) return 'NO';
      for (let i = 2; i * i <= n; i++) if (n % i === 0) return 'NO';
      return 'YES';
    },
    gen: (i) => ['2', '999999999989', '1000000000000', '999966000289', '4'][i],
  },
  26: {
    solve: (s) => {
      const n = nums(s)[0];
      const d = [];
      for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i);
      return J(d);
    },
    gen: (i) => ['1', '1000000', '999983', '720720', String(ri(2, 1e6))][i],
  },
  27: {
    solve: (s) => {
      const n = nums(s)[0];
      let sum = 0;
      for (let i = 1; i * i <= n; i++) {
        if (n % i) continue;
        sum += i;
        if (i !== n / i) sum += n / i;
      }
      return sum - n === n ? 'YES' : 'NO';
    },
    gen: (i) => ['6', '1', '33550336', '999999999', '496'][i],
  },
  28: {
    solve: (s) => {
      const [a, b] = toks(s).map(B);
      const g = gcd(a, b);
      return `${g} ${(a / g) * b}`;
    },
    gen: (i) => [`1000000000 999999999`, `7 7`, `1 1`, `${ri(1, 1e9)} ${ri(1, 1e9)}`, `${ri(1, 1e5) * 6} ${ri(1, 1e5) * 4}`][i],
  },
  29: {
    solve: (s) => {
      let [a, b] = [0n, 1n];
      for (let i = 0; i < nums(s)[0]; i++) [a, b] = [b, a + b];
      return String(a);
    },
    gen: (i) => ['0', '1', '90', '2', '50'][i],
  },
  30: {
    solve: (s) => L(Array.from({ length: nums(s)[0] }, (_, i) => '*'.repeat(i + 1))),
    gen: (i) => ['1', '100', '5', '2', String(ri(6, 99))][i],
  },
  31: {
    solve: (s) => B(toks(s)[0]).toString(2),
    gen: (i) => ['1', '1000000000000000000', String(2n ** 59n), '255', String(rbig(1, '1000000000000000000'))][i],
  },
  32: {
    solve: (s) => {
      const a = nums(s).slice(1);
      return `${Math.min(...a)} ${Math.max(...a)} ${a.reduce((x, y) => x + y, 0)}`;
    },
    gen: (i) => {
      const n = [1, 1500, 3, 50, 1000][i];
      const a = i === 0 ? [-1e9] : i === 1 ? Array(n).fill(1e9) : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  33: {
    solve: (s) => J(toks(s).slice(1).reverse()),
    gen: (i) => {
      const n = [1, 2, 7, 1000, 1500][i];
      return `${n}\n${J(arr(n, -1e9, 1e9))}`;
    },
  },
  34: {
    solve: (s) => String(nums(s).slice(1).filter((x) => x % 2 === 0).length),
    gen: (i) => {
      const n = [1, 6, 10, 1000, 1500][i];
      const a = i === 1 ? [-2, -4, -3, -1, 0, 7] : i === 0 ? [-7] : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  35: {
    solve: (s) => {
      const a = nums(s).slice(1);
      const sum = a.reduce((x, y) => x + y, 0);
      return String(a.filter((x) => x * a.length > sum).length);
    },
    gen: (i) => {
      const n = [1, 4, 5, 1000, 1500][i];
      const a = i === 1 ? [5, 5, 5, 5] : i === 0 ? [1000000000] : i === 2 ? [1000000000, 1000000000, 999999999, 1, 0] : arr(n, 0, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  36: {
    solve: (s) => {
      const cnt = new Map();
      for (const x of nums(s).slice(1)) cnt.set(x, (cnt.get(x) || 0) + 1);
      let best = null;
      for (const [k, v] of cnt) if (!best || v > best[1] || (v === best[1] && k < best[0])) best = [k, v];
      return String(best[0]);
    },
    gen: (i) => {
      const n = [1, 6, 8, 2000, 2000][i];
      const a = i === 1 ? [5, 4, 5, 4, 3, 3] : i === 2 ? [100000, 100000, 1, 2, 3, 4, 5, 6] : i === 0 ? [42] : arr(n, 1, i === 3 ? 50 : 1e5);
      return `${n}\n${J(a)}`;
    },
  },
  37: {
    solve: (s) => {
      const a = nums(s).slice(1);
      return a.every((x, i) => i === 0 || a[i - 1] <= x) ? 'YES' : 'NO';
    },
    gen: (i) => {
      if (i === 0) return '1\n5';
      if (i === 1) return '4\n7 7 7 7';
      const n = 1000;
      const a = arr(n, -1e9, 1e9).sort((x, y) => x - y);
      if (i === 3) [a[500], a[501]] = [a[501] + 1, a[500]];
      if (i === 4) a[n - 1] = a[n - 2] - 1;
      return `${n}\n${J(a)}`;
    },
  },
  38: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const out = [];
      for (let i = 0; i < n; i++) out.push(t.slice(2 + i * m, 2 + (i + 1) * m).reduce((a, b) => a + b, 0));
      return L(out);
    },
    gen: (i) => {
      const [n, m] = [[1, 1], [1, 5], [5, 1], [30, 30], [100, 20]][i];
      return `${n} ${m}\n${matStr(matrix(n, m, -1e6, 1e6))}`;
    },
  },
  39: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const out = [];
      for (let j = 0; j < m; j++) out.push(J(Array.from({ length: n }, (_, i) => t[2 + i * m + j])));
      return L(out);
    },
    gen: (i) => {
      const [n, m] = [[1, 1], [1, 5], [5, 1], [3, 7], [40, 30]][i];
      return `${n} ${m}\n${matStr(matrix(n, m, -1000, 1000))}`;
    },
  },
  40: {
    solve: (s) => {
      const w = toks(s)[0];
      return w === [...w].reverse().join('') ? 'YES' : 'NO';
    },
    gen: (i) => {
      if (i === 0) return 'a';
      if (i === 1) return 'ab';
      if (i === 2) return 'abba';
      const h = word(5000);
      const r = [...h].reverse().join('');
      return i === 3 ? h + 'x' + r : h + 'xy' + r;
    },
  },
  41: {
    solve: (s) => String([...toks(s)[0]].filter((c) => 'aeiou'.includes(c)).length),
    gen: (i) => ['a', 'rhythm', 'aeiouaeiou', word(5000), word(3000, 'aeiouxyz')][i],
  },
  42: {
    solve: (s) => String(toks(lines(s)[0]).length),
    gen: (i) =>
      ['hello', 'a b c d e', '   many    spaces   here  ', Array.from({ length: 500 }, () => word(ri(1, 8))).join(' '), Array.from({ length: 300 }, () => word(ri(1, 6)) + ' '.repeat(ri(1, 4))).join('')][i],
  },
  43: {
    solve: (s) => lines(s)[0].toUpperCase(),
    gen: (i) => ['a', 'ALREADY UPPER', 'C++ is fun! 123', 'MiXeD cAsE, with-punctuation.', Array.from({ length: 300 }, () => word(ri(1, 8), 'abcdefgXYZ0189.,')).join(' ')][i],
  },
  44: {
    solve: (s) => {
      const [a, b] = toks(s);
      const k = (w) => [...w].sort().join('');
      return k(a) === k(b) ? 'YES' : 'NO';
    },
    gen: (i) => {
      if (i === 0) return 'abc abcd';
      if (i === 1) return 'aab abb';
      if (i === 2) return 'a a';
      const w = word(5000);
      const t = shuffle([...w]).join('');
      return i === 3 ? `${w} ${t}` : `${w} ${t.slice(0, -1)}${t.slice(-1) === 'z' ? 'a' : 'z'}`;
    },
  },
  45: {
    solve: (s) => {
      const w = toks(s)[0];
      let out = '';
      for (let i = 0; i < w.length; ) {
        let j = i;
        while (j < w.length && w[j] === w[i]) j++;
        out += w[i] + (j - i);
        i = j;
      }
      return out;
    },
    gen: (i) => ['a', 'abc', 'zzzzzzzzzzzz', 'x'.repeat(1000), Array.from({ length: 300 }, () => pick('abc').repeat(ri(1, 15))).join('')][i],
  },
  46: {
    solve: (s) => {
      const n = nums(s)[0];
      const out = [];
      const used = Array(n + 1).fill(false);
      const cur = [];
      const go = () => {
        if (cur.length === n) return out.push(J(cur));
        for (let v = 1; v <= n; v++) {
          if (used[v]) continue;
          used[v] = true;
          cur.push(v);
          go();
          cur.pop();
          used[v] = false;
        }
        return undefined;
      };
      go();
      return L(out);
    },
    gen: (i) => ['1', '2', '4', '5', '6'][i],
  },
  47: {
    solve: (s) => {
      const n = nums(s)[0];
      const out = [];
      const h = (k, a, b, c) => {
        if (!k) return;
        h(k - 1, a, c, b);
        out.push(`${a} ${b}`);
        h(k - 1, c, b, a);
      };
      h(n, 1, 3, 2);
      return `${out.length}\n${L(out)}`;
    },
    gen: (i) => ['1', '3', '5', '10', '12'][i],
  },
  48: {
    solve: (s) => {
      const t = nums(s);
      const [n, S] = t;
      const dp = new Float64Array(S + 1);
      dp[0] = 1;
      for (const x of t.slice(2, 2 + n)) for (let v = S; v >= x; v--) dp[v] += dp[v - x];
      return String(dp[S]);
    },
    gen: (i) => {
      if (i === 0) return '1 7\n7';
      if (i === 1) return `20 10\n${J(Array(20).fill(1))}`;
      if (i === 2) return '3 100\n1 2 3';
      if (i === 3) return `20 1000000\n${J(Array(20).fill(50000))}`;
      const a = arr(20, 1, 30);
      return `20 ${ri(20, 200)}\n${J(a)}`;
    },
  },
  49: {
    solve: (s) => J(nums(s).slice(1).sort((a, b) => a - b)),
    gen: (i) => {
      const n = [1, 5, 6, 1500, 1500][i];
      const a = i === 1 ? [5, 4, 3, 2, 1] : i === 2 ? [-1e9, 1e9, 0, -1e9, 1e9, 0] : arr(n, i === 3 ? -5 : -1e9, i === 3 ? 5 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  50: {
    solve: (s) => {
      const t = nums(s);
      const [n, k] = t;
      return String(t.slice(2, 2 + n).sort((a, b) => a - b)[k - 1]);
    },
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const k = [1, 1, 5, ri(1, n), n][i];
      const a = i === 0 ? [-3] : arr(n, -1e9, 1e9);
      return `${n} ${k}\n${J(a)}`;
    },
  },
  51: {
    solve: (s) => String(new Set(nums(s).slice(1)).size),
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const a = i === 1 ? [7, 7, 7, 7, 7] : i === 2 ? [1, 2, 3, 4, 5] : arr(n, 1, i === 3 ? 100 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  52: {
    solve: (s) => {
      const ls = lines(s.trim());
      const n = Number(ls[0]);
      const st = ls.slice(1, n + 1).map((l) => {
        const [name, sc] = toks(l);
        return [name, Number(sc)];
      });
      st.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      return L(st.map(([a, b]) => `${a} ${b}`));
    },
    gen: (i) => {
      const n = [1, 3, 5, 200, 800][i];
      const used = new Set();
      const rows = [];
      while (rows.length < n) {
        const nm = n <= 20 ? pick(NAMES) : pick(NAMES) + ri(1, 999);
        if (used.has(nm)) continue;
        used.add(nm);
        rows.push(`${nm} ${i === 1 ? 50 : ri(0, 100)}`);
      }
      return `${n}\n${L(rows)}`;
    },
  },
  53: {
    solve: (s) => {
      const st = [];
      const m = { ')': '(', ']': '[', '}': '{' };
      for (const c of toks(s)[0]) {
        if ('([{'.includes(c)) st.push(c);
        else if (st.pop() !== m[c]) return 'NO';
      }
      return st.length ? 'NO' : 'YES';
    },
    gen: (i) => {
      if (i === 0) return '(';
      if (i === 1) return ')(';
      if (i === 2) return '([)]';
      let x = '';
      for (let k = 0; k < 2000; k++) {
        const [o, c] = pick([['(', ')'], ['[', ']'], ['{', '}']]);
        x = rnd() < 0.5 ? o + x + c : x + o + c;
      }
      return i === 3 ? x : x + '(';
    },
  },
  54: {
    solve: (s) => {
      const t = nums(s);
      const [n, q] = t;
      const a = t.slice(2, 2 + n).sort((x, y) => x - y);
      const ub = (x) => {
        let lo = 0;
        let hi = n;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] <= x) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      return L(t.slice(2 + n, 2 + n + q).map(ub));
    },
    gen: (i) => {
      const n = [1, 5, 10, 1000, 1000][i];
      const q = [3, 5, 10, 1000, 1000][i];
      const a = arr(n, i === 2 ? 1 : -1e9, i === 2 ? 3 : 1e9);
      const xs = Array.from({ length: q }, () => (rnd() < 0.5 && n ? pick(a) : ri(-1e9, 1e9)));
      if (i === 0) xs.splice(0, 3, -1e9, a[0], 1e9);
      return `${n} ${q}\n${J(a)}\n${L(xs)}`;
    },
  },
  55: {
    solve: (s) => {
      const t = nums(s);
      const [n, q] = t;
      const p = [0];
      for (let i = 0; i < n; i++) p.push(p[i] + t[2 + i]);
      const out = [];
      for (let k = 0; k < q; k++) {
        const l = t[2 + n + 2 * k];
        const r = t[3 + n + 2 * k];
        out.push(p[r] - p[l - 1]);
      }
      return L(out);
    },
    gen: (i) => {
      const n = [1, 5, 1000, 1000, 1000][i];
      const q = [1, 5, 500, 1000, 1000][i];
      const a = i === 3 ? Array(n).fill(1e9) : arr(n, -1e9, 1e9);
      const qs = Array.from({ length: q }, () => {
        const l = ri(1, n);
        return `${l} ${ri(l, n)}`;
      });
      if (i === 3) qs[0] = `1 ${n}`;
      return `${n} ${q}\n${J(a)}\n${L(qs)}`;
    },
  },
  56: {
    solve: (s) => {
      const t = nums(s);
      const [n, S] = t;
      const set = new Set(t.slice(2, 2 + n));
      let c = 0;
      for (const x of set) if (S - x > x && set.has(S - x)) c++;
      return String(c);
    },
    gen: (i) => {
      if (i === 0) return '1 2\n1';
      if (i === 1) return '4 100\n1 2 3 4';
      if (i === 2) return '2 2000000000\n999999999 1000000000';
      const set = new Set();
      while (set.size < 1500) set.add(ri(1, i === 3 ? 3000 : 1e9));
      const a = [...set].sort((x, y) => x - y);
      const S = i === 3 ? 3001 : a[ri(0, 1499)] + a[ri(0, 1499)];
      return `1500 ${S}\n${J(a)}`;
    },
  },
  57: {
    solve: (s) => {
      const a = nums(s).slice(1);
      let best = -Infinity;
      let cur = 0;
      for (const x of a) {
        cur = Math.max(x, cur + x);
        best = Math.max(best, cur);
      }
      return String(best);
    },
    gen: (i) => {
      const n = [1, 5, 4, 1500, 1500][i];
      const a = i === 0 ? [-5] : i === 1 ? [-3, -1, -7, -2, -9] : i === 2 ? Array(4).fill(1e9) : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  58: {
    solve: (s) => String(isqrt(B(toks(s)[0]))),
    gen: (i) => ['0', '1000000000000000000', '999999999999999999', '3', String(rbig('1000000000000', '1000000000000000000'))][i],
  },
  59: {
    solve: (s) => {
      let n = nums(s)[0];
      let c = 0;
      for (const d of [20000, 10000, 5000, 1000, 500, 100, 50, 20, 10, 5, 1]) {
        c += Math.floor(n / d);
        n %= d;
      }
      return String(c);
    },
    gen: (i) => ['1', '1000000000', '39999', '20000', String(ri(1, 1e9))][i],
  },
  60: {
    solve: (s) => {
      const t = nums(s);
      const n = t[0];
      const ev = Array.from({ length: n }, (_, i) => [t[1 + 2 * i], t[2 + 2 * i]]).sort((a, b) => a[1] - b[1]);
      let end = -Infinity;
      let c = 0;
      for (const [a, b] of ev)
        if (a >= end) {
          c++;
          end = b;
        }
      return String(c);
    },
    gen: (i) => {
      if (i === 0) return '1\n0 1000000000';
      if (i === 1) return '3\n1 2\n2 3\n3 4';
      if (i === 2) return '3\n1 10\n2 3\n4 5';
      const n = 1000;
      const ev = Array.from({ length: n }, () => {
        const a = ri(0, i === 3 ? 100 : 1e9 - 1);
        return `${a} ${ri(a + 1, Math.min(a + (i === 3 ? 10 : 1e7), 1e9))}`;
      });
      return `${n}\n${L(ev)}`;
    },
  },
  61: {
    solve: (s) => {
      const n = nums(s)[0];
      let [a, b] = [1, 1];
      for (let i = 2; i <= n; i++) [a, b] = [b, (a + b) % MOD];
      return String(b);
    },
    gen: (i) => ['1', '2', '1000000', '100', String(ri(1000, 999999))][i],
  },
  62: {
    solve: (s) => {
      const t = nums(s);
      const [n, W] = t;
      const dp = new Float64Array(W + 1);
      for (let i = 0; i < n; i++) {
        const w = t[2 + 2 * i];
        const v = t[3 + 2 * i];
        for (let j = W; j >= w; j--) dp[j] = Math.max(dp[j], dp[j - w] + v);
      }
      return String(dp[W]);
    },
    gen: (i) => {
      if (i === 0) return '1 5\n5 1000000000';
      if (i === 1) return '3 4\n4 10\n4 20\n4 30';
      const n = [0, 0, 10, 100, 100][i];
      const W = [0, 0, 50, 100000, 1000][i];
      const items = Array.from({ length: n }, () => `${ri(1, Math.min(W, i === 3 ? 20000 : W))} ${ri(1, 1e9)}`);
      return `${n} ${W}\n${L(items)}`;
    },
  },
  63: {
    solve: (s) => {
      const a = nums(s).slice(1);
      const d = [];
      for (const x of a) {
        let lo = 0;
        let hi = d.length;
        while (lo < hi) {
          const m = (lo + hi) >> 1;
          if (d[m] < x) lo = m + 1;
          else hi = m;
        }
        d[lo] = x;
      }
      return String(d.length);
    },
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const a = i === 0 ? [7] : i === 1 ? [5, 5, 5, 5, 5] : i === 2 ? [5, 4, 3, 2, 1] : arr(n, i === 3 ? 1 : -1e9, i === 3 ? 100 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  64: {
    solve: (s) => {
      const [x, y] = toks(s);
      let prev = new Int32Array(y.length + 1);
      for (let i = 1; i <= x.length; i++) {
        const cur = new Int32Array(y.length + 1);
        for (let j = 1; j <= y.length; j++) cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
        prev = cur;
      }
      return String(prev[y.length]);
    },
    gen: (i) => {
      if (i === 0) return 'A\nB';
      if (i === 1) return 'ABC\nABC';
      if (i === 2) return 'AAAA\nAA';
      return i === 3 ? `${word(2000, 'ACGT')}\n${word(2000, 'ACGT')}` : `${word(3000, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}\n${word(1500, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}`;
    },
  },
  65: {
    solve: (s) => {
      const ls = lines(s.trim());
      const [n, m] = nums(ls[0]);
      const g = ls.slice(1, n + 1);
      const dp = Array.from({ length: n }, () => new Array(m).fill(0));
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          if (g[i][j] === '#') continue;
          if (i === 0 && j === 0) dp[i][j] = 1;
          else dp[i][j] = ((i ? dp[i - 1][j] : 0) + (j ? dp[i][j - 1] : 0)) % MOD;
        }
      return String(dp[n - 1][m - 1]);
    },
    gen: (i) => {
      const [n, m, p] = [[1, 1, 0], [1, 5, 0], [3, 3, 0], [100, 100, 0.1], [100, 100, 0.3]][i];
      const g = Array.from({ length: n }, () => Array.from({ length: m }, () => (rnd() < p ? '#' : '.')));
      g[0][0] = '.';
      if (i !== 4) g[n - 1][m - 1] = '.';
      else g[n - 1][m - 1] = '#';
      if (i === 2) g[1][1] = '#';
      return `${n} ${m}\n${L(g.map((r) => r.join('')))}`;
    },
  },
  66: {
    solve: (s) => {
      const t = nums(s);
      const [n, S] = t;
      const dp = new Float64Array(S + 1).fill(Infinity);
      dp[0] = 0;
      for (const c of t.slice(2, 2 + n)) for (let v = c; v <= S; v++) if (dp[v - c] + 1 < dp[v]) dp[v] = dp[v - c] + 1;
      return String(dp[S] === Infinity ? -1 : dp[S]);
    },
    gen: (i) => {
      if (i === 0) return '1 3\n2';
      if (i === 1) return '3 6\n1 3 4';
      if (i === 2) return '1 1000000\n1';
      if (i === 3) return '2 999999\n2 1000000';
      return `10 ${ri(50000, 100000)}\n${J(arr(10, 3, 500))}`;
    },
  },
  67: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const p = Array.from({ length: n + 1 }, (_, i) => i);
      const f = (x) => {
        while (p[x] !== x) x = p[x] = p[p[x]];
        return x;
      };
      let c = n;
      for (let i = 0; i < m; i++) {
        const a = f(t[2 + 2 * i]);
        const b = f(t[3 + 2 * i]);
        if (a !== b) {
          p[a] = b;
          c--;
        }
      }
      return String(c);
    },
    gen: (i) => {
      if (i === 0) return '1 0';
      if (i === 1) return '5 0';
      const n = [0, 0, 6, 2000, 2000][i];
      const E = i === 2 ? [[1, 2], [3, 4], [5, 6]] : randGraph(n, [0, 0, 0, 1000, 3000][i], { connected: false });
      return `${n} ${E.length}\n${L(E.map(J))}`.trim();
    },
  },
  68: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const adj = Array.from({ length: n + 1 }, () => []);
      for (let i = 0; i < m; i++) {
        adj[t[2 + 2 * i]].push(t[3 + 2 * i]);
        adj[t[3 + 2 * i]].push(t[2 + 2 * i]);
      }
      const d = new Array(n + 1).fill(-1);
      d[1] = 0;
      const q = [1];
      for (let h = 0; h < q.length; h++) for (const v of adj[q[h]]) if (d[v] < 0) d[v] = d[q[h]] + 1, q.push(v);
      return String(d[n]);
    },
    gen: (i) => {
      if (i === 0) return '2 1\n1 2';
      if (i === 1) return '2 0';
      if (i === 2) return '4 2\n1 2\n3 4';
      if (i === 3) {
        const n = 2000;
        return `${n} ${n - 1}\n${L(Array.from({ length: n - 1 }, (_, k) => `${k + 1} ${k + 2}`))}`;
      }
      const E = randGraph(2000, 3000, { connected: true });
      return `2000 ${E.length}\n${L(E.map(J))}`;
    },
  },
  69: {
    solve: (s) => {
      const ls = lines(s.trim());
      const [n, m] = nums(ls[0]);
      const g = ls.slice(1, n + 1).map((r) => [...r]);
      let c = 0;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          if (g[i][j] !== '#') continue;
          c++;
          const st = [[i, j]];
          g[i][j] = '.';
          while (st.length) {
            const [x, y] = st.pop();
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const a = x + dx;
              const b = y + dy;
              if (a >= 0 && b >= 0 && a < n && b < m && g[a][b] === '#') {
                g[a][b] = '.';
                st.push([a, b]);
              }
            }
          }
        }
      return String(c);
    },
    gen: (i) => {
      const [n, m, p] = [[1, 1, 0], [3, 3, 1], [5, 5, 0], [100, 100, 0.4], [100, 100, 0.6]][i];
      let g = Array.from({ length: n }, () => Array.from({ length: m }, () => (rnd() < p ? '#' : '.')));
      if (i === 2) g = ['#.#.#', '.#.#.', '#.#.#', '.#.#.', '#.#.#'].map((r) => [...r]);
      return `${n} ${m}\n${L(g.map((r) => r.join('')))}`;
    },
  },
  70: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const adj = Array.from({ length: n + 1 }, () => []);
      for (let i = 0; i < m; i++) {
        const [u, v, w] = [t[2 + 3 * i], t[3 + 3 * i], t[4 + 3 * i]];
        adj[u].push([v, w]);
        adj[v].push([u, w]);
      }
      const d = new Array(n + 1).fill(Infinity);
      const done = new Array(n + 1).fill(false);
      d[1] = 0;
      // O(n²) — тестийн хэмжээнд хангалттай
      for (let it = 0; it < n; it++) {
        let u = -1;
        for (let v = 1; v <= n; v++) if (!done[v] && d[v] < Infinity && (u < 0 || d[v] < d[u])) u = v;
        if (u < 0) break;
        done[u] = true;
        for (const [v, w] of adj[u]) if (d[u] + w < d[v]) d[v] = d[u] + w;
      }
      return J(d.slice(1).map((x) => (x === Infinity ? -1 : x)));
    },
    gen: (i) => {
      if (i === 0) return '1 0';
      if (i === 1) return '3 1\n1 2 1000000000';
      if (i === 2) {
        const n = 1000;
        return `${n} ${n - 1}\n${L(Array.from({ length: n - 1 }, (_, k) => `${k + 1} ${k + 2} 1000000000`))}`;
      }
      const n = 800;
      const E = randGraph(n, 1500, { connected: i === 3 });
      return `${n} ${E.length}\n${L(E.map(([u, v]) => `${u} ${v} ${ri(1, i === 3 ? 100 : 1e9)}`))}`;
    },
  },
  71: {
    solve: (s) => {
      let [a, b] = toks(s).map(B);
      a %= MODN;
      let r = 1n;
      while (b > 0n) {
        if (b & 1n) r = (r * a) % MODN;
        a = (a * a) % MODN;
        b >>= 1n;
      }
      return String(r);
    },
    gen: (i) => ['0 5', '1000000000000000000 1000000000000000000', '2 0', '1000000007 3', `${rbig(1, '1000000000000000000')} ${rbig(1, '1000000000000000000')}`][i],
  },
  72: {
    solve: (s) => {
      const n = nums(s)[0];
      const comp = new Uint8Array(n + 1);
      let c = 0;
      for (let i = 2; i <= n; i++) {
        if (comp[i]) continue;
        c++;
        for (let j = i * i; j <= n; j += i) comp[j] = 1;
      }
      return String(c);
    },
    gen: (i) => ['1', '2', '10000000', '1000000', String(ri(100, 9999999))][i],
  },
  73: {
    solve: (s) => {
      const [a, b] = toks(s).map(B);
      return `${a - b} ${a * b}`;
    },
    gen: (i) => [`-1000000000 1000000000`, `1000000000 1000000000`, `0 5`, J(arr(2, -1e9, 1e9)), J(arr(2, -1e9, 1e9))][i],
  },
  74: {
    solve: (s) => {
      const r = nums(s)[0];
      return fixed(3.14159265 * r * r, 2);
    },
    gen: (i) => ['1', '1000', '7', String(ri(2, 999)), String(ri(2, 999))][i],
  },
  75: {
    solve: (s) => {
      const n = nums(s)[0];
      return `${Math.floor(n / 60)} ${n % 60}`;
    },
    gen: (i) => ['0', '59', '60', '1000000000', String(ri(61, 1e9))][i],
  },
  76: {
    solve: (s) => fixed(nums(s).reduce((a, b) => a + b, 0) / 3, 2),
    gen: (i) => [`1000000 1000000 1000000`, `-1 0 0`, `-1000000 -1000000 999999`, `0 0 0`, J(arr(3, -1e6, 1e6))][i],
  },
  77: {
    solve: (s) => {
      const [a, b] = nums(s);
      return `${Math.floor(a / b)} ${a % b}`;
    },
    gen: (i) => [`1 1000000000`, `1000000000 1`, `1000000000 7`, `12 4`, J(arr(2, 1, 1e9))][i],
  },
  78: {
    solve: (s) => {
      const [n, k] = nums(s);
      return String(Math.ceil(n / k));
    },
    gen: (i) => [`1 1000000000`, `1000000000 1`, `1000000000 999999999`, `30 10`, J(arr(2, 1, 1e9))][i],
  },
  79: {
    solve: (s) => {
      const [h, m, x] = nums(s);
      return String(h * 3600 + m * 60 + x);
    },
    gen: (i) => [`1000000 59 59`, `0 0 0`, `0 59 59`, `24 0 0`, `${ri(0, 1e6)} ${ri(0, 59)} ${ri(0, 59)}`][i],
  },
  80: {
    solve: (s) => {
      const [a, b, c, d] = nums(s);
      return fixed(Math.sqrt((a - c) ** 2 + (b - d) ** 2), 2);
    },
    gen: (i) => [`0 0 0 0`, `-10000 -10000 10000 10000`, `1 1 2 2`, J(arr(4, -1e4, 1e4)), J(arr(4, -100, 100))][i],
  },
  81: {
    solve: (s) => {
      const [a, b] = nums(s);
      return a % b === 0 ? 'YES' : 'NO';
    },
    gen: (i) => [`1 1`, `3 10`, `1000000000 1000000000`, `999999999 3`, `1000000000 999999999`][i],
  },
  82: {
    solve: (s) => {
      const [a, b, c] = nums(s);
      return a === b && b === c ? 'EQUILATERAL' : a === b || b === c || a === c ? 'ISOSCELES' : 'SCALENE';
    },
    gen: (i) => [`1000000000 1000000000 1000000000`, `5 5 8`, `8 5 5`, `5 8 5`, `999999998 999999999 1000000000`][i],
  },
  83: {
    solve: (s) => {
      const [x, y] = nums(s);
      return String(x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
    },
    gen: (i) => [`1 1`, `-1000000000 -1000000000`, `1000000000 -1`, `-5 7`, `3 -3`][i],
  },
  84: {
    solve: (s) => J(nums(s).sort((a, b) => a - b)),
    gen: (i) => [`3 2 1`, `1 1 1`, `-1000000000 1000000000 0`, `2 1 2`, J(arr(3, -1e9, 1e9))][i],
  },
  85: {
    solve: (s) => {
      const p = nums(s)[0];
      return String(p >= 100000 ? Math.floor((p * 90) / 100) : p >= 50000 ? Math.floor((p * 95) / 100) : p);
    },
    gen: (i) => ['100000', '99999', '50000', '1000000000', '49999'][i],
  },
  86: {
    solve: (s) => ('aeiou'.includes(toks(s)[0]) ? 'VOWEL' : 'CONSONANT'),
    gen: (i) => ['a', 'u', 'z', 'y', 'b'][i],
  },
  87: {
    solve: (s) => String(nums(s).sort((a, b) => a - b)[1]),
    gen: (i) => [`1 2 3`, `3 2 1`, `5 5 1`, `-1000000000 1000000000 0`, J(arr(3, -1e9, 1e9))][i],
  },
  88: {
    solve: (s) => {
      const n = nums(s)[0];
      return n % 15 === 0 ? 'FizzBuzz' : n % 3 === 0 ? 'Fizz' : n % 5 === 0 ? 'Buzz' : String(n);
    },
    gen: (i) => ['3', '5', '1', '999999990', '1000000000'][i],
  },
  89: {
    solve: (s) => L(Array.from({ length: nums(s)[0] }, (_, i) => P[88].solve(String(i + 1)))),
    gen: (i) => ['1', '15', '3000', '31', String(ri(100, 2000))][i],
  },
  90: {
    solve: (s) => {
      const m = Math.floor(nums(s)[0] / 2);
      return String(m * (m + 1));
    },
    gen: (i) => ['1', '2', '1000000', '999999', String(ri(3, 1e6))][i],
  },
  91: {
    solve: (s) => String(toks(s)[0].length),
    gen: (i) => ['1000000000000000000', '9', '10', '999999999999999999', String(rbig(1, '1000000000000'))][i],
  },
  92: {
    solve: (s) => String(Math.max(...[...toks(s)[0]].map(Number))),
    gen: (i) => ['0', '1000000000000000000', '7', '123456789012345678', String(rbig(1, '100000000000000000'))][i],
  },
  93: {
    solve: (s) => {
      const [a, b] = toks(s).map(B);
      return String(a ** b);
    },
    gen: (i) => ['1 60', '2 59', '10 18', '100 9', '7 0'][i],
  },
  94: {
    solve: (s) => {
      const w = toks(s)[0];
      const k = w.length;
      return [...w].reduce((a, c) => a + B(c) ** B(k), 0n) === B(w) ? 'YES' : 'NO';
    },
    gen: (i) => ['9474', '9475', '1', '912985153', '1000000000'][i],
  },
  95: {
    solve: (s) => {
      let n = nums(s)[0];
      let c = 0;
      while (n !== 1) {
        n = n % 2 ? 3 * n + 1 : n / 2;
        c++;
      }
      return String(c);
    },
    gen: (i) => ['1', '27', '837799', '1000000', '97'][i],
  },
  96: {
    solve: (s) => {
      const [n, m] = nums(s);
      return L(Array(n).fill('#'.repeat(m)));
    },
    gen: (i) => [`1 1`, `100 100`, `1 100`, `100 1`, `${ri(2, 99)} ${ri(2, 99)}`][i],
  },
  97: {
    strict: true,
    solve: (s) => {
      const n = nums(s)[0];
      return L(Array.from({ length: n }, (_, k) => ' '.repeat(n - k - 1) + '*'.repeat(2 * k + 1)));
    },
    gen: (i) => ['1', '2', '5', '100', String(ri(6, 50))][i],
  },
  98: {
    solve: (s) => {
      const n = nums(s)[0];
      const out = [];
      for (let i = 2; i <= n; i++) {
        let ok = true;
        for (let j = 2; j * j <= i; j++) if (i % j === 0) ok = false;
        if (ok) out.push(i);
      }
      return J(out);
    },
    gen: (i) => ['2', '3', '10000', '100', String(ri(101, 9999))][i],
  },
  99: {
    solve: (s) => {
      const n = B(toks(s)[0]);
      return (n & (n - 1n)) === 0n ? 'YES' : 'NO';
    },
    gen: (i) => ['1', String(2n ** 59n), '1000000000000000000', '3', String(2n ** 59n - 1n)][i],
  },
  100: {
    solve: (s) => String([...toks(s)[0]].reduce((a, c) => a * B(c), 1n)),
    gen: (i) => ['1000000000000000000', '999999999999999999', '1', '5', String(rbig('100000000000', '999999999999'))][i],
  },
  101: {
    solve: (s) => {
      const n = nums(s)[0];
      let c = 0;
      for (let i = 1; i * i <= n; i++) if (n % i === 0) c += i * i === n ? 1 : 2;
      return String(c);
    },
    gen: (i) => ['1', '963761198400', '999999999989', '1000000000000', '735134400'][i],
  },
  102: {
    solve: (s) => {
      const w = toks(s)[0];
      return w === [...w].reverse().join('') ? 'YES' : 'NO';
    },
    gen: (i) => ['0', '1000000000000000000', '999999999999999999', '10', '1234554321'][i],
  },
  103: {
    solve: (s) => {
      const u = [...new Set(nums(s).slice(1))].sort((a, b) => b - a);
      return String(u[1]);
    },
    gen: (i) => {
      const n = [2, 4, 5, 1500, 1500][i];
      const a = i === 0 ? [-1e9, 1e9] : i === 1 ? [5, 5, 5, 4] : i === 2 ? [-1, -1, -2, -3, -1] : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  104: {
    solve: (s) => {
      const t = toks(s);
      const n = Number(t[0]);
      const k = Number(t[1]) % n;
      const a = t.slice(2, 2 + n);
      return J([...a.slice(n - k), ...a.slice(0, n - k)]);
    },
    gen: (i) => {
      const n = [1, 5, 5, 1000, 1000][i];
      const k = [1000000000, 0, 5, 1000000000, ri(1, 999)][i];
      return `${n} ${k}\n${J(arr(n, -1e9, 1e9))}`;
    },
  },
  105: {
    solve: (s) => {
      const t = nums(s);
      const [n, x] = t;
      const i = t.slice(2, 2 + n).indexOf(x);
      return String(i < 0 ? -1 : i + 1);
    },
    gen: (i) => {
      const n = [1, 1, 5, 1000, 1000][i];
      const a = arr(n, -1000, 1000);
      const x = [a[0], a[0] + 1, 7, a[n - 1], 5000][i];
      if (i === 2) a.splice(0, 5, 1, 2, 3, 4, 7);
      return `${n} ${x}\n${J(a)}`;
    },
  },
  106: {
    solve: (s) => String(nums(s).slice(1).filter((x) => x > 0).reduce((a, b) => a + b, 0)),
    gen: (i) => {
      const n = [1, 3, 1500, 1500, 5][i];
      const a = i === 0 ? [-5] : i === 1 ? [0, 0, 0] : i === 2 ? Array(n).fill(1e9) : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  107: {
    solve: (s) => {
      const t = nums(s);
      const n = t[0];
      let r = 0;
      for (let i = 0; i < n; i++) r += t[1 + i] * t[1 + n + i];
      return String(r);
    },
    gen: (i) => {
      const n = [1, 3, 2000, 2000, 10][i];
      const fill = (v) => (i === 2 ? Array(n).fill(v) : arr(n, -1e4, 1e4));
      return `${n}\n${J(fill(10000))}\n${J(fill(i === 2 ? 10000 : 0))}`;
    },
  },
  108: {
    solve: (s) => J([...new Set(nums(s).slice(1))]),
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const a = i === 1 ? [7, 7, 7, 7, 7] : i === 2 ? [5, 4, 3, 2, 1] : arr(n, 1, i === 3 ? 30 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  109: {
    solve: (s) => {
      const t = nums(s);
      const n = t[0];
      let r = 0;
      for (let i = 0; i < n; i++) r += t[1 + i * n + i];
      return String(r);
    },
    gen: (i) => {
      const n = [1, 2, 4, 50, 70][i];
      return `${n}\n${matStr(matrix(n, n, -1000, 1000))}`;
    },
  },
  110: {
    solve: (s) => {
      const t = nums(s);
      const n = t[0];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (t[1 + i * n + j] !== t[1 + j * n + i]) return 'NO';
      return 'YES';
    },
    gen: (i) => {
      const n = [1, 3, 3, 60, 60][i];
      const M = matrix(n, n, -100, 100);
      if (i !== 2) for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) M[a][b] = M[b][a];
      if (i === 4) M[n - 1][0] += 1;
      return `${n}\n${matStr(M)}`;
    },
  },
  111: {
    solve: (s) => {
      const t = nums(s);
      const [n, m, k] = t;
      const A = (i, j) => t[3 + i * m + j];
      const Bm = (i, j) => t[3 + n * m + i * k + j];
      const out = [];
      for (let i = 0; i < n; i++) {
        const row = [];
        for (let j = 0; j < k; j++) {
          let x = 0;
          for (let q = 0; q < m; q++) x += A(i, q) * Bm(q, j);
          row.push(x);
        }
        out.push(J(row));
      }
      return L(out);
    },
    gen: (i) => {
      const [n, m, k] = [[1, 1, 1], [1, 3, 1], [3, 1, 3], [10, 20, 5], [30, 30, 30]][i];
      return `${n} ${m} ${k}\n${matStr(matrix(n, m, -100, 100))}\n${matStr(matrix(m, k, -100, 100))}`;
    },
  },
  112: {
    solve: (s) => {
      const a = nums(s).slice(1);
      let best = 1;
      let cur = 1;
      for (let i = 1; i < a.length; i++) {
        cur = a[i] > a[i - 1] ? cur + 1 : 1;
        best = Math.max(best, cur);
      }
      return String(best);
    },
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const a = i === 1 ? [3, 3, 3, 3, 3] : i === 2 ? [1, 2, 3, 4, 5] : arr(n, i === 3 ? 1 : -1e9, i === 3 ? 4 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  113: {
    solve: (s) => [...toks(s)[0]].reverse().join(''),
    gen: (i) => ['a', 'ab', 'racecar', word(5000), word(1000, 'abcXYZ0123')][i],
  },
  114: {
    solve: (s) => J(toks(lines(s)[0]).reverse()),
    gen: (i) => ['single', 'a b', 'Hello, World! 123', Array.from({ length: 500 }, () => word(ri(1, 8))).join(' '), Array.from({ length: 50 }, () => word(ri(1, 4), 'abc+-')).join(' ')][i],
  },
  115: {
    solve: (s) => {
      const [w, c] = toks(s);
      return String([...w].filter((x) => x === c).length);
    },
    gen: (i) => ['a a', 'abc z', 'zzzzzzzzzz z', `${word(5000, 'ab')} a`, `${word(5000)} ${pick('abcdefghijklmnopqrstuvwxyz')}`][i],
  },
  116: {
    solve: (s) => {
      let best = '';
      for (const w of toks(lines(s)[0])) if (w.length > best.length) best = w;
      return best;
    },
    gen: (i) => ['word', 'ab cd ef', 'a bb cc ddd eee', Array.from({ length: 500 }, () => word(ri(1, 12))).join(' '), 'short loooong loooong'][i],
  },
  117: {
    solve: (s) => {
      const t = toks(s);
      const k = Number(t[0]) % 26;
      return [...t[1]].map((c) => String.fromCharCode(((c.charCodeAt(0) - 97 + k) % 26) + 97)).join('');
    },
    gen: (i) => [`0\nabc`, `26\nxyz`, `1000000000\nhello`, `25\n${word(1000)}`, `${ri(1, 1e9)}\n${word(5000)}`][i],
  },
  118: {
    solve: (s) =>
      [...lines(s)[0]].map((c) => (c >= 'a' && c <= 'z' ? c.toUpperCase() : c >= 'A' && c <= 'Z' ? c.toLowerCase() : c)).join(''),
    gen: (i) => ['a', 'ABC xyz', 'C++ 2024!', 'ALL CAPS HERE', Array.from({ length: 300 }, () => word(ri(1, 8), 'abcXYZ019!?')).join(' ')][i],
  },
  119: {
    solve: (s) => String([...lines(s)[0]].filter((c) => c >= '0' && c <= '9').reduce((a, c) => a + Number(c), 0)),
    gen: (i) => ['abc', '9', '0000', word(5000, '0123456789'), word(5000, 'abcxyz0123456789')][i],
  },
  120: {
    solve: (s) => {
      const cnt = {};
      for (const c of toks(s)[0]) cnt[c] = (cnt[c] || 0) + 1;
      return L(Object.keys(cnt).sort().map((c) => `${c} ${cnt[c]}`));
    },
    gen: (i) => ['a', 'zyxa', 'aaaaa', word(5000), word(3000, 'mno')][i],
  },
  121: {
    solve: (s) => String(B('0b' + toks(s)[0])),
    gen: (i) => ['0', '1', '1'.repeat(60), '0001', '1' + word(59, '01')][i],
  },
  122: {
    solve: (s) => {
      const [x, y] = toks(s);
      let c = 0;
      for (let i = 0; i + y.length <= x.length; i++) if (x.startsWith(y, i)) c++;
      return String(c);
    },
    gen: (i) => ['abc\nabc', 'abc\nd', `${'a'.repeat(5000)}\n${'a'.repeat(100)}`, `${word(5000, 'ab')}\naba`, `${'ab'.repeat(2500)}\nabab`][i],
  },
  123: {
    solve: (s) => {
      let n = B(toks(s)[0]);
      while (n >= 10n) n = [...String(n)].reduce((a, c) => a + B(c), 0n);
      return String(n);
    },
    gen: (i) => ['0', '9', '10', '999999999999999999', '1000000000000000000'][i],
  },
  124: {
    solve: (s) => {
      const n = nums(s)[0];
      return L(Array.from({ length: 2 ** n }, (_, k) => k.toString(2).padStart(n, '0')));
    },
    gen: (i) => ['1', '3', '5', '8', '11'][i],
  },
  125: {
    solve: (s) => {
      const [n, k] = nums(s);
      let r = 1n;
      for (let i = 1; i <= k; i++) r = (r * B(n - k + i)) / B(i);
      return String(r);
    },
    gen: (i) => ['60 30', '0 0', '60 0', '60 60', '40 17'][i],
  },
  126: {
    solve: (s) => {
      const [n, k] = nums(s);
      const out = [];
      const cur = [];
      const go = (st) => {
        if (cur.length === k) return out.push(J(cur));
        for (let v = st; v <= n; v++) {
          cur.push(v);
          go(v + 1);
          cur.pop();
        }
        return undefined;
      };
      go(1);
      return L(out);
    },
    gen: (i) => ['1 1', '5 5', '5 1', '12 6', '10 3'][i],
  },
  127: {
    solve: (s) => {
      const n = nums(s)[0];
      const c = [1n];
      for (let i = 1; i <= n; i++) {
        let x = 0n;
        for (let j = 0; j < i; j++) x += c[j] * c[i - 1 - j];
        c.push(x);
      }
      return String(c[n]);
    },
    gen: (i) => ['0', '1', '30', '10', '20'][i],
  },
  128: {
    solve: (s) => String([1, 1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2680][nums(s)[0]]),
    gen: (i) => ['1', '2', '6', '10', '11'][i],
  },
  129: {
    solve: (s) => J(nums(s).slice(1).sort((a, b) => b - a)),
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const a = i === 1 ? [1, 2, 3, 4, 5] : i === 2 ? [-1, -1, 0, -5, 3] : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  130: {
    solve: (s) => {
      const cnt = new Map();
      for (const x of nums(s).slice(1)) cnt.set(x, (cnt.get(x) || 0) + 1);
      return L([...cnt.keys()].sort((a, b) => a - b).map((k) => `${k} ${cnt.get(k)}`));
    },
    gen: (i) => {
      const n = [1, 5, 6, 1500, 1500][i];
      const a = i === 1 ? [3, 3, 3, 3, 3] : i === 2 ? [-1e9, 1e9, -1e9, 0, 0, 1e9] : arr(n, i === 3 ? -20 : -1e9, i === 3 ? 20 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  131: {
    solve: (s) => L(toks(s).slice(1).sort()),
    gen: (i) => {
      const n = [1, 3, 4, 1000, 1000][i];
      const ws = i === 2 ? ['b', 'ab', 'a', 'abc'] : Array.from({ length: n }, () => word(ri(1, i === 3 ? 3 : 20), i === 3 ? 'ab' : undefined));
      return `${n}\n${L(ws)}`;
    },
  },
  132: {
    solve: (s) => {
      const a = nums(s).slice(1).sort((x, y) => x - y);
      let d = Infinity;
      for (let i = 1; i < a.length; i++) d = Math.min(d, a[i] - a[i - 1]);
      return String(d);
    },
    gen: (i) => {
      const n = [2, 3, 5, 1500, 1500][i];
      const a = i === 0 ? [-1e9, 1e9] : i === 1 ? [5, 5, 1] : i === 2 ? [100, -100, 50, -50, 0] : arr(n, -1e9, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  133: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const A = new Set(t.slice(2, 2 + n));
      const r = [...new Set(t.slice(2 + n, 2 + n + m))].filter((x) => A.has(x)).sort((a, b) => a - b);
      return r.length ? J(r) : '-1';
    },
    gen: (i) => {
      if (i === 0) return '1 1\n5\n6';
      if (i === 1) return '3 4\n2 2 2\n2 2 1 1';
      if (i === 2) return '4 4\n-5 -1 0 3\n3 0 -5 -7';
      const n = 1000;
      return `${n} ${n}\n${J(arr(n, -1e9, i === 3 ? -1e9 + 2000 : 1e9))}\n${J(arr(n, -1e9, i === 3 ? -1e9 + 2000 : 1e9))}`;
    },
  },
  134: {
    solve: (s) => {
      const ls = lines(s.trim());
      const q = Number(ls[0]);
      const st = [];
      const out = [];
      for (const l of ls.slice(1, q + 1)) {
        const [c, x] = toks(l);
        if (c === 'push') st.push(x);
        else if (c === 'pop') st.pop();
        else out.push(st.length ? st[st.length - 1] : 'EMPTY');
      }
      return L(out);
    },
    gen: (i) => {
      if (i === 0) return '1\ntop';
      if (i === 1) return '4\npop\npop\npush -1000000000\ntop';
      const q = [0, 0, 20, 1500, 1500][i];
      const cmds = Array.from({ length: q - 1 }, () => {
        const r = rnd();
        return r < 0.45 ? `push ${ri(-1e9, 1e9)}` : r < 0.75 ? 'pop' : 'top';
      });
      cmds.push('top');
      return `${q}\n${L(cmds)}`;
    },
  },
  135: {
    solve: (s) => {
      const [n, k] = nums(s);
      const a = Array.from({ length: n }, (_, i) => i + 1);
      const out = [];
      let idx = 0;
      while (a.length) {
        idx = (idx + k - 1) % a.length;
        out.push(a.splice(idx, 1)[0]);
      }
      return J(out);
    },
    gen: (i) => ['1 1', '5 1', '10 1000000000', '5000 3', `${ri(100, 5000)} ${ri(2, 1e9)}`][i],
  },
  136: {
    solve: (s) => {
      const a = nums(s).slice(1);
      const res = new Array(a.length).fill(-1);
      const st = [];
      for (let i = a.length - 1; i >= 0; i--) {
        while (st.length && st[st.length - 1] <= a[i]) st.pop();
        if (st.length) res[i] = st[st.length - 1];
        st.push(a[i]);
      }
      return J(res);
    },
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const a = i === 1 ? [4, 4, 4, 4, 4] : i === 2 ? [5, 4, 3, 2, 1] : arr(n, i === 3 ? 1 : 0, i === 3 ? 10 : 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  137: {
    solve: (s) => {
      const t = nums(s);
      const [n, x] = t;
      const a = t.slice(2, 2 + n);
      const f = a.indexOf(x);
      return f < 0 ? '-1 -1' : `${f + 1} ${a.lastIndexOf(x) + 1}`;
    },
    gen: (i) => {
      if (i === 0) return '1 5\n5';
      if (i === 1) return '5 3\n1 2 4 5 6';
      if (i === 2) return '5 7\n7 7 7 7 7';
      const n = 1500;
      const a = arr(n, -1e9, i === 3 ? -1e9 + 100 : 1e9).sort((p, q) => p - q);
      return `${n} ${i === 3 ? a[700] : a[n - 1] + 1}\n${J(a)}`;
    },
  },
  138: {
    solve: (s) => {
      const t = nums(s);
      const [n, M] = t;
      const h = t.slice(2, 2 + n);
      let lo = 0;
      let hi = Math.max(...h);
      while (lo < hi) {
        const mid = Math.floor((lo + hi + 1) / 2);
        const got = h.reduce((a, x) => a + Math.max(0, x - mid), 0);
        if (got >= M) lo = mid;
        else hi = mid - 1;
      }
      return String(lo);
    },
    gen: (i) => {
      if (i === 0) return '1 1\n1000000000';
      if (i === 1) return '3 6\n2 2 2';
      if (i === 2) return '2 2000000000\n1000000000 1000000000';
      const n = 1500;
      const h = arr(n, 1, 1e9);
      const total = h.reduce((a, b) => a + b, 0);
      return `${n} ${Math.max(1, Math.min(2e9, Math.floor(total * (i === 3 ? 0.001 : 1e-6))))}\n${J(h)}`;
    },
  },
  139: {
    solve: (s) => {
      const t = nums(s);
      const [n, m, q] = t;
      const S = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
      for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) S[i][j] = t[3 + (i - 1) * m + (j - 1)] + S[i - 1][j] + S[i][j - 1] - S[i - 1][j - 1];
      const out = [];
      for (let k = 0; k < q; k++) {
        const [x1, y1, x2, y2] = t.slice(3 + n * m + 4 * k, 7 + n * m + 4 * k);
        out.push(S[x2][y2] - S[x1 - 1][y2] - S[x2][y1 - 1] + S[x1 - 1][y1 - 1]);
      }
      return L(out);
    },
    gen: (i) => {
      const [n, m, q] = [[1, 1, 1], [2, 3, 3], [50, 50, 200], [55, 55, 300], [30, 80, 500]][i];
      const M = matrix(n, m, i === 3 ? 1000000 : 0, 1000000);
      const qs = Array.from({ length: q }, () => {
        const x1 = ri(1, n);
        const y1 = ri(1, m);
        return `${x1} ${y1} ${ri(x1, n)} ${ri(y1, m)}`;
      });
      qs[0] = `1 1 ${n} ${m}`;
      return `${n} ${m} ${q}\n${matStr(M)}\n${L(qs)}`;
    },
  },
  140: {
    solve: (s) => {
      const t = nums(s);
      const [n, k] = t;
      const a = t.slice(2, 2 + n);
      let cur = a.slice(0, k).reduce((x, y) => x + y, 0);
      let best = cur;
      for (let i = k; i < n; i++) {
        cur += a[i] - a[i - k];
        best = Math.max(best, cur);
      }
      return String(best);
    },
    gen: (i) => {
      const n = [1, 5, 5, 1500, 1500][i];
      const k = [1, 5, 2, 700, 1][i];
      const a = i === 1 ? [-1, -2, -3, -4, -5] : arr(n, i === 3 ? 1e9 - 1000 : -10000, i === 3 ? 1e9 : 10000);
      return `${n} ${k}\n${J(a)}`;
    },
  },
  141: {
    solve: (s) => {
      const t = toks(s);
      const n = Number(t[0]);
      const S = B(t[1]);
      const a = t.slice(2, 2 + n).map(B);
      let l = 0;
      let sum = 0n;
      let best = 0;
      for (let r = 0; r < n; r++) {
        sum += a[r];
        while (sum > S) sum -= a[l++];
        best = Math.max(best, r - l + 1);
      }
      return String(best);
    },
    gen: (i) => {
      if (i === 0) return '3 1\n2 3 4';
      if (i === 1) return '3 1000000000000000000\n1000000000 1000000000 1000000000';
      if (i === 2) return '1 5\n5';
      const n = 1500;
      const a = arr(n, 1, i === 3 ? 100 : 1e9);
      return `${n} ${i === 3 ? 2000 : 30000000000}\n${J(a)}`;
    },
  },
  142: {
    solve: (s) => {
      const a = nums(s).slice(1).sort((x, y) => x - y);
      let t = 0n;
      let tot = 0n;
      for (const x of a) {
        t += B(x);
        tot += t;
      }
      return String(tot);
    },
    gen: (i) => {
      const n = [1, 3, 5, 1500, 1500][i];
      const a = i === 0 ? [1e9] : i === 1 ? [5, 5, 5] : i === 3 ? Array(n).fill(1e9) : arr(n, 1, 1e9);
      return `${n}\n${J(a)}`;
    },
  },
  143: {
    solve: (s) => {
      const t = nums(s);
      const [n, Lm] = t;
      const w = t.slice(2, 2 + n).sort((a, b) => a - b);
      let i = 0;
      let j = n - 1;
      let c = 0;
      while (i <= j) {
        if (i < j && w[i] + w[j] <= Lm) i++;
        j--;
        c++;
      }
      return String(c);
    },
    gen: (i) => {
      if (i === 0) return '1 10\n10';
      if (i === 1) return '4 10\n5 5 5 5';
      if (i === 2) return '3 1000000000\n1000000000 1000000000 1000000000';
      const n = 1500;
      const L_ = i === 3 ? 100 : 1e9;
      return `${n} ${L_}\n${J(arr(n, 1, L_))}`;
    },
  },
  144: {
    solve: (s) => {
      const t = nums(s);
      const n = t[0];
      const iv = Array.from({ length: n }, (_, i) => [t[1 + 2 * i], t[2 + 2 * i]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const out = [];
      for (const [l, r] of iv) {
        const last = out[out.length - 1];
        if (last && l <= last[1]) last[1] = Math.max(last[1], r);
        else out.push([l, r]);
      }
      return L(out.map(J));
    },
    gen: (i) => {
      if (i === 0) return '1\n5 5';
      if (i === 1) return '3\n1 2\n2 3\n3 4';
      if (i === 2) return '3\n5 6\n1 10\n3 4';
      const n = 1000;
      const iv = Array.from({ length: n }, () => {
        const l = ri(0, i === 3 ? 5000 : 1e9);
        return `${l} ${Math.min(i === 3 ? 100000 : 1e9, l + ri(0, i === 3 ? 5 : 1e6))}`;
      });
      return `${n}\n${L(iv)}`;
    },
  },
  145: {
    solve: (s) => {
      const h = nums(s).slice(1);
      const dp = [0, Math.abs(h[1] - h[0])];
      for (let i = 2; i < h.length; i++) dp[i] = Math.min(dp[i - 1] + Math.abs(h[i] - h[i - 1]), dp[i - 2] + Math.abs(h[i] - h[i - 2]));
      return String(dp[h.length - 1]);
    },
    gen: (i) => {
      const n = [2, 3, 5, 1500, 2000][i];
      const h = i === 1 ? [10, 10, 10] : i === 2 ? [30, 10, 60, 10, 60] : arr(n, 1, 1e4);
      return `${n}\n${J(h)}`;
    },
  },
  146: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const dp = Array.from({ length: n }, () => new Array(m).fill(0));
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const v = t[2 + i * m + j];
          dp[i][j] = v + Math.max(i ? dp[i - 1][j] : j ? -Infinity : 0, j ? dp[i][j - 1] : i ? -Infinity : 0);
        }
      return String(dp[n - 1][m - 1]);
    },
    gen: (i) => {
      const [n, m] = [[1, 1], [1, 5], [5, 1], [60, 60], [40, 90]][i];
      return `${n} ${m}\n${matStr(matrix(n, m, i === 3 ? 1000000 : 0, 1000000))}`;
    },
  },
  147: {
    solve: (s) => {
      const [x, y] = toks(s);
      let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
      for (let i = 1; i <= x.length; i++) {
        const cur = [i];
        for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
        prev = cur;
      }
      return String(prev[y.length]);
    },
    gen: (i) => {
      if (i === 0) return 'a\na';
      if (i === 1) return 'abc\nxyz';
      if (i === 2) return 'a\naaaaaaaaaa';
      return i === 3 ? `${word(2000, 'ab')}\n${word(2000, 'ab')}` : `${word(1500)}\n${word(800)}`;
    },
  },
  148: {
    solve: (s) => {
      const t = nums(s);
      const [n, S] = t;
      const dp = new Array(S + 1).fill(0);
      dp[0] = 1;
      for (const c of t.slice(2, 2 + n)) for (let v = c; v <= S; v++) dp[v] = (dp[v] + dp[v - c]) % MOD;
      return String(dp[S]);
    },
    gen: (i) => {
      if (i === 0) return '1 3\n2';
      if (i === 1) return '1 1000000\n1';
      if (i === 2) return '4 100\n1 5 10 25';
      if (i === 3) return '5 1000000\n1 2 5 10 20';
      const set = new Set();
      while (set.size < 20) set.add(ri(1, 200));
      return `20 ${ri(10000, 100000)}\n${J([...set])}`;
    },
  },
  149: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const adj = Array.from({ length: n + 1 }, () => []);
      const deg = new Array(n + 1).fill(0);
      for (let i = 0; i < m; i++) {
        adj[t[2 + 2 * i]].push(t[3 + 2 * i]);
        deg[t[3 + 2 * i]]++;
      }
      // жижиг n-д энгийн "хамгийн бага бэлэн оройг сонгох"
      const done = new Array(n + 1).fill(false);
      const out = [];
      for (let it = 0; it < n; it++) {
        let u = 1;
        while (done[u] || deg[u]) u++;
        done[u] = true;
        out.push(u);
        for (const v of adj[u]) deg[v]--;
      }
      return J(out);
    },
    gen: (i) => {
      if (i === 0) return '1 0';
      if (i === 1) return '3 0';
      if (i === 2) return '3 2\n3 2\n2 1';
      const n = 1000;
      const perm = shuffle(Array.from({ length: n }, (_, k) => k + 1));
      const pos = new Array(n + 1);
      perm.forEach((v, k) => (pos[v] = k));
      const E = randGraph(n, i === 3 ? 1500 : 3000, { connected: false, directed: true }).map(([u, v]) => (pos[u] < pos[v] ? [u, v] : [v, u]));
      const uniq = [...new Map(E.map((e) => [e.join(','), e])).values()];
      return `${n} ${uniq.length}\n${L(uniq.map(J))}`;
    },
  },
  150: {
    solve: (s) => {
      const t = nums(s);
      const [n, m] = t;
      const E = Array.from({ length: m }, (_, i) => [t[4 + 3 * i], t[2 + 3 * i], t[3 + 3 * i]]).sort((a, b) => a[0] - b[0]);
      const p = Array.from({ length: n + 1 }, (_, i) => i);
      const f = (x) => {
        while (p[x] !== x) x = p[x] = p[p[x]];
        return x;
      };
      let tot = 0;
      for (const [w, u, v] of E) {
        const a = f(u);
        const b = f(v);
        if (a !== b) {
          p[a] = b;
          tot += w;
        }
      }
      return String(tot);
    },
    gen: (i) => {
      if (i === 0) return '1 0';
      if (i === 1) return '2 1\n1 2 1000000000';
      if (i === 2) return '3 3\n1 2 5\n2 3 5\n1 3 5';
      const n = 1000;
      const E = randGraph(n, i === 3 ? 999 : 3000, { connected: true });
      return `${n} ${E.length}\n${L(E.map(([u, v]) => `${u} ${v} ${ri(1, i === 3 ? 1e9 : 50)}`))}`;
    },
  },
};

/* ───────── Ажиллуулах ───────── */
const norm = (s) =>
  String(s)
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');

const out = {};
let failed = 0;
let total = 0;
let bytes = 0;
for (const p of problems) {
  const def = P[p.id];
  if (!def) {
    console.warn(`⚠ P${p.id}: тест тодорхойлогдоогүй`);
    continue;
  }
  // 1) Лавлах шийдлийг жишээнүүдээр шалгах
  for (const [k, ex] of p.examples.entries()) {
    const got = norm(def.solve(ex.input));
    if (got !== norm(ex.output)) {
      failed++;
      console.error(`✗ P${p.id} жишээ ${k + 1}: хүлээсэн ${JSON.stringify(ex.output)}, гарсан ${JSON.stringify(got)}`);
    }
  }
  // 2) Нууц тест үүсгэх
  const tests = [];
  if (def.gen) {
    seed(p.id);
    const count = def.count ?? 5;
    for (let i = 0; i < count; i++) {
      for (let attempt = 0; ; attempt++) {
        const input = def.gen(i);
        try {
          const output = norm(def.solve(input));
          const dup = tests.some((t) => t.input === input) || p.examples.some((e) => norm(e.input) === norm(input));
          if (dup && attempt < 30) continue;
          tests.push({ input, output });
          bytes += input.length + output.length;
          break;
        } catch (e) {
          if (e.message === 'TIE' && attempt < 50) continue;
          throw new Error(`P${p.id} тест ${i + 1}: ${e.message}`);
        }
      }
    }
  }
  total += tests.length;
  out[p.id] = { ...(def.strict ? { strict: true } : {}), tests };
}

if (failed) {
  console.error(`\n${failed} жишээ тохирсонгүй — tests.json бичигдсэнгүй.`);
  process.exit(1);
}
const file = path.join(root, 'src/data/tests.json');
writeFileSync(file, JSON.stringify(out));
console.log(`✓ ${Object.keys(out).length} бодлого, ${total} нууц тест (${(bytes / 1024).toFixed(0)} KB) → src/data/tests.json`);

# AlgoAcademy — C++ видео хичээл ба бодлогын сан

C++ хэлийг сурагчдад анхан шатнаас өрсөлдөөнт программчлал хүртэл заах, **бүртгэлгүй, үнэгүй** вэбсайт.

- 10 видео хичээл (YouTube embed, татах боломжгүй)
- 72 бодлого — сэдэв, түвшингээр шүүх, хайх, санамсаргүй бодлого
- Ахиц (бодсон бодлого, үзсэн хичээл): нэвтрээгүй бол төхөөрөмж дээр, нэвтэрсэн бол Firebase-д (бүх төхөөрөмж дээр синк)
- Нэвтрэлт: Google, и-мэйл/нууц үг, нууц үг сэргээх, профайл хуудас
- Сургалтын зам (4 шат)
- Бүрэн responsive (утас, таблет, компьютер)

**Технологи:** Next.js 14 (App Router, JavaScript), React 18, Material UI 5, MUI Icons, Framer Motion.

---

## Ажиллуулах

Node.js **18.18** буюу түүнээс дээш хувилбар хэрэгтэй.

```bash
npm i
npm run dev
```

Дараа нь хөтөч дээр http://localhost:3000 нээнэ.

`npm run dev` нь Turbopack ашиглана (хуудсыг анх нээхэд webpack-аас хэд дахин хурдан хөрвүүлнэ). Асуудал гарвал `npm run dev:webpack`.
Dev горимд хуудас бүр анх нээгдэхдээ хөрвүүлэгддэг тул удаан санагдана — бодит хурдыг `npm run build && npm start`-ээр шалгана.

Production build:

```bash
npm run build
npm start
```

---

## Код шалгах (judge) ба нууц тестүүд

- «Илгээх» товч кодыг `/api/run` руу явуулж, **жишээ + нууц тестүүд**ээр сервер дээр шалгана. Бүх тест давбал бодлого «Бодсон» болно.
- Нууц тестүүд `src/data/tests.json`-д байх ба зөвхөн сервер уншина (хөтөч рүү очихгүй).
- Тестүүдийг `scripts/gen-tests.mjs` үүсгэнэ: бодлого бүрийн JS лавлах шийдлийг жишээнүүдээр шалгаад, санамсаргүй + хязгаарын оролтуудаар ~5 тест гаргана. Шинэ бодлого нэмбэл тэнд `solve`/`gen` нэмээд:

```bash
npm run gen:tests
```

- Код ажиллуулах сервер: `.env.local` → `RUNNER=godbolt` (анхдагч). Godbolt унавал Wandbox руу автоматаар шилжинэ.

---

## Видео хичээлийн холбоос солих

`src/data/lessons.js` файлд хичээл бүрийн `youtubeUrl` талбарт YouTube холбоосоо тавина:

```js
youtubeUrl: 'https://www.youtube.com/watch?v=XXXXXXXXXXX',
```

`youtu.be/...`, `/embed/...`, `/shorts/...` эсвэл зөвхөн ID — аль нь ч ажиллана.
Хоосон үлдээвэл "Видео удахгүй нэмэгдэнэ" гэсэн загвар харагдана.

> Зөвлөгөө: Бичлэгээ YouTube дээр **Unlisted** болгож байршуулбал зөвхөн энэ сайтаар л үзэгдэнэ.

Хичээлийн нэр, тайлбар, үргэлжлэх хугацаа, код жишээ, "сурах зүйлс"-ийг мөн эндээс засна.

---

## Бодлого нэмэх / засах

`src/data/problems.js` файлын массивын төгсгөлд шинэ объект нэмнэ:

```js
{
  id: 73,
  title: 'Шинэ бодлого',
  level: 'easy',            // 'easy' | 'medium' | 'hard'
  topics: ['loop'],         // src/data/topics.js доторх түлхүүрүүд
  lesson: 4,                // холбогдох хичээлийн id
  statement: ['Гараас n тоо орно.', '... гэж хэвлэ.'],
  input: 'Нэг бүхэл тоо `n` орно.',
  output: 'Хариуг хэвлэ.',
  constraints: ['1 ≤ n ≤ 100'],
  examples: [{ input: '5', output: '120', note: 'заавал биш' }],
  hint: 'Заавал биш',
},
```

Текстэд `` `код` `` гэж backtick ашиглавал код хэлбэрээр харагдана.
Шинэ бодлого нэмэхэд хуудас автоматаар үүснэ (`/problems/73`).

Шинэ сэдэв нэмэх бол `src/data/topics.js`-д нэр, өнгөтэй нь нэмнэ.

---

## Брэнд, өнгө солих

| Юу | Хаана |
| --- | --- |
| Сайтын нэр, лого бичиг, тайлбар, сошиал холбоос | `src/config/site.js` |
| Өнгө, фонт, бөөрөнхийлөлт | `src/theme/theme.js` |
| Сургалтын замын шатууд | `src/data/roadmap.js` |
| Favicon | `public/favicon.svg` |

---

## Бүтэц

```
src/
  app/                 Хуудаснууд (App Router)
    page.js            Нүүр
    lessons/           Видео хичээлүүд + [id]
    problems/          Бодлогын сан + [id]
    roadmap/           Сургалтын зам
  components/
    layout/            Header, Footer, Logo
    home/              Нүүр хуудасны хэсгүүд
    lessons/           VideoPlayer, LessonCard, LessonView
    problems/          ProblemsExplorer, ProblemView
    common/            CodeBlock, Chips, RichText, Reveal, PageHero
  data/                lessons, problems, topics, roadmap
  hooks/useLocalSet.js Бүртгэлгүй ахиц хадгалах
  lib/                 data helpers, youtube helper
  theme/theme.js       MUI theme (цэнхэр-цагаан)
```

---

## Бүртгэл, нэвтрэлт (Firebase)

Бүртгэл **заавал биш**: нэвтрээгүй хэрэглэгчийн ахиц төхөөрөмж дээр, нэвтэрсэн хэрэглэгчийнх Firestore-д хадгалагдана.
Нэвтрэх мөчид төхөөрөмж дээрх ахиц бүртгэл рүү автоматаар нэгтгэгдэнэ.

1. `.env.local.example` → `.env.local` болгож хуулна (Firebase утгууд бөглөгдсөн).
2. **Firebase console → Authentication → Sign-in method**: Google, Email/Password хоёрыг Enable.
3. **Firestore Database → Create database** (Production mode).
4. **Firestore → Rules**: `firestore.rules` файлын агуулгыг хуулж тавиад **Publish**.
5. **Authentication → Settings → Authorized domains**: сайтынхаа домэйныг нэмнэ (`localhost` анхнаасаа бий).
6. (Сонголт) **Authentication → Templates**: и-мэйлийн илгээгчийн нэрийг `CodeLab` болгож, текстийг Монголоор засна.

### Супер админ ба админ самбар (`/admin`)
Админы Gmail-ийг **2 газар** бичнэ:
1. `src/config/site.js` → `admins: ['таны@gmail.com']`
2. `firestore.rules` → `isAdmin()` доторх `['таны@gmail.com']` → Firebase console-д дахин **Publish**

Тэр хаягаар **Google-ээр** нэвтэрмэгц header-ийн цэсэнд "Админ самбар" гарна. Самбараас:
- нийт хэрэглэгч, сурагч, 7 хоногийн шинэ бүртгэлийн тоо
- хэрэглэгчийг нэр/и-мэйлийн эхлэлээр хайх, **"Сурагч" эрхийг нэг товчоор асаах/унтраах**
- хэрэглэгч бүрийн ахиц (түвшнээр, бодсон бодлогууд)

### Гүйцэтгэл
Firebase сан (~150 KB) анхны ачааллад ордоггүй: зочинд огт татагдахгүй, "Нэвтрэх" дарахад эсвэл
өмнө нь нэвтэрч байсан хэрэглэгчид хуудас гарсны дараа ар талд ачаалагдана. Нэвтрэх цонх, админ самбар ч тусдаа ачаалагдана.

### Vercel дээр байршуулах
Vercel → Project → Settings → **Environment Variables**-д `.env.local` доторх `NEXT_PUBLIC_FIREBASE_*` утгуудыг нэмээд Deploy хийнэ.
Дараа нь `xxx.vercel.app` домэйныг Firebase-ийн Authorized domains-д нэмнэ.

---

## Байршуулах (deploy)

Хамгийн амар нь [Vercel](https://vercel.com): GitHub руу push хийгээд Vercel дээр import хийхэд л болно.
Бүх хуудас статик байдлаар үүсдэг тул ямар ч Node.js хостинг дээр `npm run build && npm start` ажиллана.

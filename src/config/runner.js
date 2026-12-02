/**
 * Код ажиллуулах тохиргоо (бодлогын хуудас + /api/run).
 * - enabled:      false болговол код засварлагч болон /api/run бүхэлдээ хаагдана
 * - studentsOnly: true — зөвхөн админ самбараас "Сурагч" гэж тэмдэглэсэн хэрэглэгч ба админ ажиллуулна
 *                 false — нэвтэрсэн бүх хэрэглэгч ажиллуулна
 * Арын сервер (Wandbox/Godbolt) `.env.local` → RUNNER хувьсагчаар сонгогдоно.
 */
export const runnerConfig = {
  enabled: true,
  studentsOnly: true,
};

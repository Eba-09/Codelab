import RoadmapView from '@/components/RoadmapView';
import { getAllLessons, getProblemList } from '@/lib/data';
import { roadmap } from '@/data/roadmap';

export const metadata = {
  title: 'Сургалтын зам',
  description: 'C++-ийг суурь ойлголтоос олимпиадын сэдвүүд хүртэл 4 шатаар сурах дараалал: хичээл болон бодлогын сэдвүүд.',
};

export default function RoadmapPage() {
  const problems = getProblemList();
  // Шат бүрийн сэдвүүдэд хамаарах бодлогын тоо (олон сэдэвтэй бодлогыг нэг л удаа тоолно)
  const problemsByStage = Object.fromEntries(
    roadmap.map((s) => [s.step, problems.filter((p) => p.topics.some((t) => s.topics.includes(t))).length]),
  );
  const lessons = getAllLessons().map(({ id, title }) => ({ id, title }));

  return <RoadmapView roadmap={roadmap} lessons={lessons} problemsByStage={problemsByStage} />;
}

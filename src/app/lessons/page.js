import LessonsGrid from '@/components/lessons/LessonsGrid';
import { getAllLessons } from '@/lib/data';

export const metadata = {
  title: 'Видео хичээл',
  description: 'C++-ийн суурь ойлголтоос динамик программчлал, граф хүртэлх видео хичээлүүд — кодын жишээ, дасгал бодлоготой.',
};

export default function LessonsPage() {
  return <LessonsGrid lessons={getAllLessons()} />;
}

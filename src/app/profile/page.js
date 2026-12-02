import ProfileView from '@/components/auth/ProfileView';
import { getAllLessons, getProblemList } from '@/lib/data';

export const metadata = {
  title: 'Миний профайл',
  robots: { index: false },
};

export default function ProfilePage() {
  const lessons = getAllLessons().map(({ id, title }) => ({ id, title }));
  return <ProfileView problems={getProblemList()} lessons={lessons} />;
}

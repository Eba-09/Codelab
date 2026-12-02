import AdminView from '@/components/admin/AdminView';
import { getAllLessons, getProblemList } from '@/lib/data';

export const metadata = {
  title: 'Багшийн самбар',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const lessons = getAllLessons().map(({ id, title }) => ({ id, title }));
  return <AdminView problems={getProblemList()} lessons={lessons} />;
}

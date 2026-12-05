import { Suspense } from 'react';
import ProblemsExplorer from '@/components/problems/ProblemsExplorer';
import { getProblemList } from '@/lib/data';

export const metadata = {
  title: 'Бодлогын сан',
  description: 'Сэдэв болон түвшнээр ангилсан C++ бодлогууд — нөхцөл, оролт гаралтын жишээ, хязгаарлалттай.',
};

export default function ProblemsPage() {
  return (
    <Suspense fallback={null}>
      <ProblemsExplorer problems={getProblemList()} />
    </Suspense>
  );
}

/**
 * Сургалтын зам — шат бүр хичээл болон сэдвүүдтэй холбогдоно.
 * Өнгө нь цайвараас гүн цэнхэр рүү шилжиж ахицыг илэрхийлнэ.
 */

export const roadmap = [
  {
    step: 1,
    title: 'Суурь',
    subtitle: 'Программчлалын анхны алхам',
    description: 'C++ программын бүтэц, хувьсагч, оролт гаралт, нөхцөл шалгах, давталт. Энгийн бодлогуудыг C++ дээр бодож эхэлнэ.',
    lessons: [1, 2, 3, 4],
    topics: ['io', 'condition', 'loop'],
    color: '#3B82F6',
  },
  {
    step: 2,
    title: 'Өгөгдөлтэй ажиллах',
    subtitle: 'Массив, мөр, функц',
    description: 'Массив, vector, string-ээр олон өгөгдөл хадгалж боловсруулна. Кодоо функцэд хувааж бичих, рекурсын санааг үзнэ.',
    lessons: [5, 6, 7],
    topics: ['array', 'string', 'function', 'recursion'],
    color: '#2563EB',
  },
  {
    step: 3,
    title: 'Алгоритм',
    subtitle: 'Хурдан ажиллах код',
    description: 'Эрэмбэлэлт, STL, хоёртын хайлт, prefix sum, хоёр заагч, шунахай арга. Кодынхоо ажиллах хугацааг үнэлж сурна.',
    lessons: [8, 9],
    topics: ['sort', 'stl', 'stack', 'binary-search', 'prefix-sum', 'two-pointers', 'greedy'],
    color: '#1D4ED8',
  },
  {
    step: 4,
    title: 'Өрсөлдөөнт программчлал',
    subtitle: 'Олимпиадын түвшин',
    description: 'Динамик программчлал, граф, тооны онол. Олимпиад болон Codeforces-ийн бодлогуудад түгээмэл гардаг сэдвүүд.',
    lessons: [10],
    topics: ['dp', 'graph', 'number-theory'],
    color: '#1E3A8A',
  },
];

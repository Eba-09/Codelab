/**
 * Сайтын ерөнхий тохиргоо.
 * Брэндийн нэр, холбоо барих мэдээллээ эндээс л солиход хангалттай.
 */
export const siteConfig = {
  name: 'CodeLab',
  logo: { first: 'Code', second: 'Lab' },
  tagline: 'C++ видео хичээл ба алгоритмын бодлогын сан',
  description:
    'C++ болон алгоритмын бодлого бодож сурахад зориулсан хичээл, дасгалын платформ.',
  /** Footer-т харагдах товч тайлбар (meta тайлбараас ялгаатай нь "C++"-ийг давтахгүй) */
  about: 'Алгоритмын бодлого бодож, программчлал сурахад зориулсан хичээл, дасгалын платформ.',
  url: 'https://example.mn',
  email: 'info@example.mn',
  /**
   * Супер админ(ууд)-ын Gmail. Энэ хаягаар (Google-ээр) нэвтэрсэн үед "Админ самбар" гарч ирнэ.
   * ⚠ `firestore.rules` доторх `isAdmin()` функцэд мөн адил хаягийг бичнэ.
   */
  admins: ['ebaerdenebat39@gmail.com'],
  socials: {
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
  },
};

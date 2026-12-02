/**
 * Сайтын ерөнхий тохиргоо.
 * Брэндийн нэр, холбоо барих мэдээллээ эндээс л солиход хангалттай.
 */
export const siteConfig = {
  name: 'CodeLab',
  logo: { first: 'Code', second: 'Lab' },
  tagline: 'C++ — анхан шатнаас өрсөлдөөнт программчлал хүртэл',
  description:
    'C++ хэлийг анхан шатнаас өрсөлдөөнт программчлал хүртэл үнэгүй, бүртгэлгүйгээр сурах видео хичээл ба бодлогын сан.',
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

/** Firebase Auth алдааны кодыг Монгол мессеж болгоно. */
const MESSAGES = {
  'auth/invalid-email': 'И-мэйл хаяг буруу байна.',
  'auth/missing-email': 'И-мэйл хаягаа оруулна уу.',
  'auth/missing-password': 'Нууц үгээ оруулна уу.',
  'auth/invalid-credential': 'И-мэйл эсвэл нууц үг буруу байна.',
  'auth/wrong-password': 'И-мэйл эсвэл нууц үг буруу байна.',
  'auth/user-not-found': 'И-мэйл эсвэл нууц үг буруу байна.',
  'auth/user-disabled': 'Энэ бүртгэл түр хаагдсан байна.',
  'auth/email-already-in-use': 'Энэ и-мэйлээр бүртгэл аль хэдийн үүссэн байна. Нэвтэрнэ үү.',
  'auth/weak-password': 'Нууц үг хэтэрхий сул байна (дор хаяж 6 тэмдэгт).',
  'auth/too-many-requests': 'Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.',
  'auth/network-request-failed': 'Интернэт холболтоо шалгана уу.',
  'auth/popup-closed-by-user': 'Нэвтрэх цонх хаагдлаа.',
  'auth/cancelled-popup-request': 'Нэвтрэх цонх хаагдлаа.',
  'auth/popup-blocked': 'Хөтөч нэвтрэх цонхыг хаалаа. Дахин оролдоно уу.',
  'auth/account-exists-with-different-credential':
    'Энэ и-мэйлээр өөр аргаар (жишээ нь нууц үгээр) бүртгүүлсэн байна. Тэр аргаараа нэвтэрнэ үү.',
  'auth/unauthorized-domain': 'Энэ домэйноос нэвтрэх зөвшөөрөлгүй байна (Firebase → Authorized domains).',
  'auth/operation-not-allowed': 'Энэ нэвтрэх арга идэвхжээгүй байна (Firebase → Sign-in method).',
  'auth/configuration-not-found':
    'Firebase Authentication идэвхжээгүй байна (Firebase console → Authentication → Get started → Sign-in method).',
  'auth/internal-error': 'Firebase-ийн тохиргоо дутуу байж магадгүй. Authentication идэвхжсэн эсэхийг шалгана уу.',
};

export function authErrorMessage(error) {
  return MESSAGES[error?.code] ?? 'Алдаа гарлаа. Дахин оролдоно уу.';
}

/** Хэрэглэгч өөрөө цонх хаасан бол алдаа харуулах шаардлагагүй */
export const isSilentAuthError = (error) =>
  ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(error?.code);

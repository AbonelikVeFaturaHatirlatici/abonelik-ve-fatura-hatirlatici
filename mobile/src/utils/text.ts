/**
 * Düzenli ifade kullanmayan küçük metin yardımcıları. Sonar S5852: `/\/+$/` gibi
 * desenler uzun girdilerde süper-doğrusal geri izleme (ReDoS) yapabilir; buradaki
 * döngüler girdinin uzunluğuyla doğrusal çalışır.
 */

/** Sondaki tüm "/" karakterlerini siler: "http://api.test//" → "http://api.test". */
export function trimTrailingSlashes(value: string): string {
  let end = value.length;
  while (end > 0 && value[end - 1] === '/') {
    end -= 1;
  }
  return value.slice(0, end);
}

/**
 * Basamakları sağdan üçerli gruplayıp nokta ile birleştirir: "1499" → "1.499".
 * Yalnızca rakamlardan oluşan metin beklenir.
 */
export function groupThousands(digits: string): string {
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end));
  }
  return groups.join('.');
}

function hasWhitespace(value: string): boolean {
  for (const char of value) {
    if (char.trim() === '') {
      return true;
    }
  }
  return false;
}

/**
 * E-posta biçim denetimi; eski `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` deseniyle aynı sonucu
 * verir, ama geri izleme yapmaz:
 * - boşluk içermez ve tam olarak bir "@" vardır,
 * - "@" öncesi boş değildir,
 * - alan adında başta ve sonda olmayan en az bir "." vardır.
 */
export function isEmailFormat(value: string): boolean {
  const at = value.indexOf('@');
  if (at <= 0 || at !== value.lastIndexOf('@') || hasWhitespace(value)) {
    return false;
  }
  const domain = value.slice(at + 1);
  const dot = domain.indexOf('.', 1);
  return dot > 0 && dot < domain.length - 1;
}

/**
 * Tasarım belirteçleri (design tokens): şartname bölüm 7.2.
 * Dokunma hedefleri en az 48 dp (NFR-U3).
 *
 * Kontrast (WCAG 2.1 AA, #76): metin renkleri kullanıldıkları her zeminde en az 4,5:1;
 * kontrol kenarlıkları (`border`) ve ikonlar en az 3:1. `divider` yalnızca dekoratif
 * ayırıcıdır, kontrol sınırı olarak kullanılmaz. Opaklıkla durum gösterilmez; basılı ve
 * pasif durumlar için ayrı belirteçler kullanılır.
 */
export const colors = {
  primary: '#3651D4', // primarySoft üzerinde 5,04:1 (seçili segment etiketi)
  primaryPressed: '#2F44AD', // basılı birincil buton/FAB; onPrimary ile 8,23:1
  primarySoft: '#DBE4FF',
  onPrimary: '#FFFFFF',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#212529',
  textSecondary: '#495057',
  placeholder: '#646C74', // background (pasif alan) üzerinde 5,06:1
  border: '#767E87', // surface 4,11:1, background 3,90:1 (kontrol sınırı ≥ 3:1)
  divider: '#E9ECEF',
  danger: '#C92A2A',
  dangerPressed: '#A61E1E', // basılı "Takipten Çıkar" onay butonu; onPrimary ile 7,43:1
  dangerSoft: '#FFF5F5',
  success: '#237032', // successSoft üzerinde 5,70:1 (rozet metni)
  successSoft: '#EBFBEE',
  muted: '#596169', // surface 6,29:1, background 5,97:1
  neutralSoft: '#E9ECEF',
  overlay: 'rgba(33, 37, 41, 0.45)',
  snackbar: '#343A40',
  shadow: '#000000',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  field: 8,
  card: 12,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 20, fontWeight: '500' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 14, fontWeight: '400' as const },
} as const;

export const TOUCH_TARGET = 48;

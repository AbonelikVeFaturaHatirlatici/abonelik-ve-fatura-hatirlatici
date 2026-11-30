import { istanbulToday, MOCK_TODAY, today } from '../clock';
import {
  daysLeftLabel,
  formatDate,
  formatKurus,
  periodLabel,
  periodSuffix,
  reminderLine,
  renewalWithDaysLeft,
} from '../format';

describe('format', () => {
  it.each([
    [22999, '229,99 ₺'],
    [149900, '1.499,00 ₺'],
    [5, '0,05 ₺'],
    [100000000, '1.000.000,00 ₺'],
  ])('formatKurus(%i) → %s', (kurus, expected) => {
    expect(formatKurus(kurus)).toBe(expected);
  });

  it('tarihi GG.AA.YYYY biçiminde yazar', () => {
    expect(formatDate('2026-02-28')).toBe('28.02.2026');
  });

  it('periyot etiketleri', () => {
    expect(periodLabel('monthly')).toBe('Aylık');
    expect(periodLabel('yearly')).toBe('Yıllık');
    expect(periodSuffix('monthly')).toBe('/ ay');
    expect(periodSuffix('yearly')).toBe('/ yıl');
  });

  it('kalan gün: 1 gün için "yarın", diğerlerinde sayı', () => {
    expect(daysLeftLabel('2026-02-28', '2026-02-27')).toBe('yarın');
    expect(daysLeftLabel('2026-03-15', '2026-02-27')).toBe('16 gün kaldı');
    expect(renewalWithDaysLeft('2026-02-28', '2026-02-27')).toBe('28.02.2026 · yarın');
  });

  it('hatırlatma satırı', () => {
    expect(reminderLine(3, '2026-02-25')).toBe('3 gün kala · 25.02.2026');
  });
});

describe('clock', () => {
  it('Europe/Istanbul (UTC+3) takvimine göre günü verir', () => {
    expect(istanbulToday(new Date('2026-02-27T20:59:59Z'))).toBe('2026-02-27');
    expect(istanbulToday(new Date('2026-02-27T21:00:00Z'))).toBe('2026-02-28');
  });

  it('gerçek API modunda today() İstanbul tarihidir, mock tarihi değil', () => {
    expect(today()).toBe(istanbulToday());
    expect(MOCK_TODAY).toBe('2026-02-27');
  });
});

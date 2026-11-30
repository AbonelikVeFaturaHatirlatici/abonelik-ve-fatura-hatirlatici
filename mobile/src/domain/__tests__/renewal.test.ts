import {
  addDays,
  addMonths,
  daysBetween,
  daysInMonth,
  isValidCalendarDate,
  nextRenewal,
} from '../renewal';

describe('takvim yardımcıları', () => {
  it('ay uzunlukları ve artık yıl', () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it('geçerli takvim günü denetimi', () => {
    expect(isValidCalendarDate(2028, 2, 29)).toBe(true);
    expect(isValidCalendarDate(2026, 2, 29)).toBe(false);
    expect(isValidCalendarDate(2026, 13, 1)).toBe(false);
    expect(isValidCalendarDate(2026, 1, 0)).toBe(false);
  });

  it('gün ekleme ve fark', () => {
    expect(addDays('2026-02-27', 366)).toBe('2027-02-28');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(daysBetween('2026-02-27', '2026-03-15')).toBe(16);
  });

  it('ay ekleme ay sonuna kırpar (31 Ocak → 28 Şubat)', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-01-31', 2)).toBe('2026-03-31');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-11-15', 2)).toBe('2027-01-15');
  });
});

describe('nextRenewal', () => {
  it('aylık: başlangıçtan hesaplanır, kırpma birikmez', () => {
    expect(nextRenewal('2026-01-31', 'monthly', '2026-02-27')).toBe('2026-02-28');
    expect(nextRenewal('2026-01-31', 'monthly', '2026-02-28')).toBe('2026-03-31');
  });

  it('yıllık: 29 Şubat başlangıcı artık olmayan yılda 28 Şubat olur', () => {
    expect(nextRenewal('2024-02-29', 'yearly', '2026-01-01')).toBe('2026-02-28');
    expect(nextRenewal('2024-02-29', 'yearly', '2027-03-01')).toBe('2028-02-29');
  });

  it('bugün yenileme günüyse bir sonrakini verir', () => {
    expect(nextRenewal('2026-01-15', 'monthly', '2026-02-15')).toBe('2026-03-15');
  });
});

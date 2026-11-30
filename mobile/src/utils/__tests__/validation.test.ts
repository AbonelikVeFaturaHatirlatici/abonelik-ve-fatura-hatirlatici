import { strings } from '../strings';
import {
  maskDateInput,
  parseAmountToKurus,
  parseDisplayDate,
  validateEmail,
  validatePassword,
  validateServiceName,
} from '../validation';

const TODAY = '2026-02-27';

describe('validateEmail / validatePassword', () => {
  it('geçerli e-postayı kabul eder, geçersizi Türkçe mesajla reddeder', () => {
    expect(validateEmail('  ayse@example.com ')).toBeNull();
    expect(validateEmail('ayse@')).toBe(strings.auth.errEmail);
    expect(validateEmail(`${'a'.repeat(250)}@example.com`)).toBe(strings.auth.errEmail);
  });

  it('şifre en az 8 karakter olmalı', () => {
    expect(validatePassword('12345678')).toBeNull();
    expect(validatePassword('1234567')).toBe(strings.auth.errPassword);
  });
});

describe('validateServiceName', () => {
  it('kırpar; boş ve 100 karakterden uzun adı reddeder', () => {
    expect(validateServiceName('  Netflix ')).toEqual({ ok: true, value: 'Netflix' });
    expect(validateServiceName('   ')).toEqual({ ok: false, error: strings.add.errName });
    expect(validateServiceName('x'.repeat(101))).toEqual({
      ok: false,
      error: strings.add.errNameLength,
    });
  });
});

describe('parseAmountToKurus', () => {
  it.each([
    ['229,99', 22999],
    ['229.99', 22999],
    ['1.499,00', 149900],
    ['15', 1500],
    ['0,5', 50],
    [' 12 ,3', 1230],
  ])('%s → %i kuruş', (input, expected) => {
    expect(parseAmountToKurus(input)).toEqual({ ok: true, value: expected });
  });

  it.each([
    ['', strings.add.errAmount],
    ['abc', strings.add.errAmount],
    ['-5', strings.add.errAmountZero],
    ['0', strings.add.errAmountZero],
    ['0,00', strings.add.errAmountZero],
    ['1,999', strings.add.errAmountDecimals],
    ['99999999999', strings.add.errAmount],
  ])('%p reddedilir', (input, error) => {
    expect(parseAmountToKurus(input)).toEqual({ ok: false, error });
  });
});

describe('maskDateInput', () => {
  it.each([
    ['3', '3'],
    ['310', '31.0'],
    ['31012026', '31.01.2026'],
    ['31.01.2026999', '31.01.2026'],
  ])('%s → %s', (input, expected) => {
    expect(maskDateInput(input)).toBe(expected);
  });
});

describe('parseDisplayDate', () => {
  it('GG.AA.YYYY → YYYY-MM-DD; sınırlar dahil', () => {
    expect(parseDisplayDate('31.01.2026', TODAY)).toEqual({ ok: true, value: '2026-01-31' });
    expect(parseDisplayDate('01.01.2000', TODAY)).toEqual({ ok: true, value: '2000-01-01' });
    // 2026-02-27 + 366 gün = 2027-02-28
    expect(parseDisplayDate('28.02.2027', TODAY)).toEqual({ ok: true, value: '2027-02-28' });
  });

  it.each([
    ['', strings.add.errDate],
    ['2026-01-31', strings.add.errDateFormat],
    ['30.02.2026', strings.add.errDateFormat],
    ['31.12.1999', strings.add.errDateRange],
    ['01.03.2027', strings.add.errDateRange],
  ])('%p reddedilir', (input, error) => {
    expect(parseDisplayDate(input, TODAY)).toEqual({ ok: false, error });
  });
});

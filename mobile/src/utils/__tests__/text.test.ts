import { groupThousands, isEmailFormat, trimTrailingSlashes } from '../text';

describe('trimTrailingSlashes', () => {
  it.each([
    ['http://api.test', 'http://api.test'],
    ['http://api.test/', 'http://api.test'],
    ['http://api.test///', 'http://api.test'],
    ['/', ''],
    ['', ''],
  ])('%p → %p', (input, expected) => {
    expect(trimTrailingSlashes(input)).toBe(expected);
  });

  it('çok uzun girdide de hızlı çalışır (geri izleme yok)', () => {
    const input = `${'/'.repeat(100_000)}x`;
    expect(trimTrailingSlashes(input)).toBe(input);
  });
});

describe('groupThousands', () => {
  it.each([
    ['0', '0'],
    ['229', '229'],
    ['1499', '1.499'],
    ['1000000', '1.000.000'],
    ['21474836', '21.474.836'],
  ])('%p → %p', (input, expected) => {
    expect(groupThousands(input)).toBe(expected);
  });
});

describe('isEmailFormat', () => {
  it.each(['ayse@example.com', 'a@b.c', 'a.b@c.d.e', 'a@.b.c', 'a@b..c'])('%p geçerli', (value) => {
    expect(isEmailFormat(value)).toBe(true);
  });

  it.each([
    '',
    'ayse',
    'ayse@',
    '@example.com',
    'ayse@example',
    'ayse@example.',
    'ayse@.com',
    'a@b@c.com',
    'ay se@example.com',
    'ayse@exa mple.com',
  ])('%p geçersiz', (value) => {
    expect(isEmailFormat(value)).toBe(false);
  });

  it('çok uzun girdide de hızlı çalışır (geri izleme yok)', () => {
    expect(isEmailFormat(`a@${'.'.repeat(100_000)}`)).toBe(true);
    expect(isEmailFormat(`a@${'a'.repeat(100_000)}`)).toBe(false);
  });
});

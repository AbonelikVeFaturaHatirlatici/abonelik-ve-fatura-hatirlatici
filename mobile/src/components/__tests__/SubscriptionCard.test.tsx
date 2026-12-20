import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { makeSubscription } from '../../../test/fixtures';
import { colors, typography } from '../../theme';
import { strings } from '../../utils/strings';
import { latestReminder, SubscriptionCard } from '../SubscriptionCard';

const TODAY = '2026-02-27';
// makeSubscription varsayılanı: nextRenewalDate 2026-02-28 (bugünden 1 gün sonra).
const RENEWAL_LABEL = 'Sonraki yenileme: 28.02.2026 · yarın';
const reminders = [
  { daysBefore: 3 as const, remindOn: '2026-02-25', status: 'sent_mock' as const },
  { daysBefore: 1 as const, remindOn: '2026-02-27', status: 'created' as const },
];

async function renderCard(overrides = {}) {
  const onPress = jest.fn();
  const onRemove = jest.fn();
  await render(
    <SubscriptionCard
      subscription={makeSubscription(overrides)}
      today={TODAY}
      onPress={onPress}
      onRemove={onRemove}
    />,
  );
  return { onPress, onRemove };
}

/** Bir öğenin birleştirilmiş (dizi/koşullu) stilini düz nesne olarak verir. */
function styleOf(element: { props: { style?: unknown } }): TextStyle & ViewStyle {
  return StyleSheet.flatten(element.props.style as StyleProp<TextStyle & ViewStyle>) ?? {};
}

describe('SubscriptionCard: aktif abonelik', () => {
  it('ad, tutar ve son hatırlatmayı gösterir', async () => {
    await renderCard({ reminders });

    expect(screen.getByText('Netflix')).toBeTruthy();
    expect(screen.getByText('229,99 ₺ / ay')).toBeTruthy();
    expect(screen.getByText('Son hatırlatma: 1 gün kala · 27.02.2026')).toBeTruthy();
  });

  it('hatırlatma yoksa bunu belirtir; yıllık tutarı "/ yıl" ile yazar', async () => {
    await renderCard({ period: 'yearly', amountKurus: 149900, nextRenewalDate: '2026-03-15' });

    expect(screen.getByText('1.499,00 ₺ / yıl')).toBeTruthy();
    expect(screen.getByText('Henüz hatırlatma yok')).toBeTruthy();
  });

  it('karta basınca onPress, "Takipten Çıkar"a basınca yalnızca onRemove çağrılır', async () => {
    const { onPress, onRemove } = await renderCard();

    await fireEvent.press(screen.getByRole('button', { name: 'Netflix' }));
    expect(onPress).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('button', { name: 'Takipten Çıkar' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('SubscriptionCard: öne çıkarılmış yenileme tarihi (F-08)', () => {
  it('başlığı, tarihi ve kalan günü ayrı öğeler olarak gösterir', async () => {
    await renderCard();

    expect(screen.getByText(strings.detail.nextRenewal)).toBeTruthy();
    expect(screen.getByText('28.02.2026')).toBeTruthy();
    expect(screen.getByText('yarın')).toBeTruthy();
  });

  it('kalan gün 1’den fazlaysa sayıyla yazar', async () => {
    await renderCard({ nextRenewalDate: '2026-03-15' });

    expect(screen.getByText('15.03.2026')).toBeTruthy();
    expect(screen.getByText('16 gün kaldı')).toBeTruthy();
    expect(screen.getByLabelText('Sonraki yenileme: 15.03.2026 · 16 gün kaldı')).toBeTruthy();
  });

  it('ekran okuyucu için bloğu mevcut Türkçe cümleyle tek parça okur', async () => {
    await renderCard();

    const block = screen.getByLabelText(RENEWAL_LABEL);
    expect(block.props.accessible).toBe(true);
    expect(RENEWAL_LABEL).toBe(strings.card.nextRenewal('28.02.2026', 'yarın'));
  });

  it('vurgulu zeminde, kartın diğer satırlarından büyük ve kalın yazılır', async () => {
    await renderCard({ reminders });

    expect(styleOf(screen.getByLabelText(RENEWAL_LABEL))).toMatchObject({
      backgroundColor: colors.primarySoft,
    });

    const date = styleOf(screen.getByText('28.02.2026'));
    expect(date).toMatchObject({ fontWeight: '700', color: colors.text });
    expect(date.fontSize).toBe(typography.title.fontSize);
    expect(date.fontSize).toBeGreaterThan(typography.body.fontSize);

    const reminderLine = styleOf(screen.getByText('Son hatırlatma: 1 gün kala · 27.02.2026'));
    expect(date.fontSize).toBeGreaterThan(Number(reminderLine.fontSize));

    expect(styleOf(screen.getByText('yarın'))).toMatchObject({
      fontWeight: '700',
      color: colors.primary,
    });
  });
});

describe('SubscriptionCard: takipten çıkarılmış abonelik', () => {
  it('rozet gösterir; yenileme bloğu ve "Takipten Çıkar" butonu olmaz', async () => {
    await renderCard({ status: 'cancelled', cancelledAt: '2026-02-27T10:00:00Z' });

    expect(screen.getByText('Takipten çıkarıldı')).toBeTruthy();
    expect(screen.queryByText(strings.detail.nextRenewal)).toBeNull();
    expect(screen.queryByText('28.02.2026')).toBeNull();
    expect(screen.queryByLabelText(RENEWAL_LABEL)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Takipten Çıkar' })).toBeNull();
  });

  it('ad, tutar ve hatırlatma satırı soluk (muted) renkte kalır', async () => {
    await renderCard({ status: 'cancelled', cancelledAt: '2026-02-27T10:00:00Z' });

    expect(styleOf(screen.getByText('Netflix')).color).toBe(colors.muted);
    expect(styleOf(screen.getByText('229,99 ₺ / ay')).color).toBe(colors.muted);
    expect(styleOf(screen.getByText('Henüz hatırlatma yok')).color).toBe(colors.muted);
  });
});

describe('latestReminder', () => {
  it('remindOn değeri en geç olan hatırlatmayı seçer', () => {
    expect(latestReminder(reminders)).toEqual(reminders[1]);
    expect(latestReminder([...reminders].reverse())).toEqual(reminders[1]);
  });

  it('boş listede null döndürür', () => {
    expect(latestReminder([])).toBeNull();
  });
});

  it('dar ekranda tarih bölünmez, kalan gün etiketi alt satıra geçer', async () => {
    await renderCard();

    expect(styleOf(screen.getByLabelText(RENEWAL_LABEL))).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
    });
    const dateColumn = screen.getByText('28.02.2026').parent;
    expect(styleOf(dateColumn as { props: { style?: unknown } })).toMatchObject({ flexShrink: 0 });
  });

import { fireEvent, render, screen } from '@testing-library/react-native';

import { makeSubscription } from '../../../test/fixtures';
import { latestReminder, SubscriptionCard } from '../SubscriptionCard';

const TODAY = '2026-02-27';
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

describe('SubscriptionCard: aktif abonelik', () => {
  it('ad, tutar, sonraki yenileme ve son hatırlatmayı gösterir', async () => {
    await renderCard({ reminders });

    expect(screen.getByText('Netflix')).toBeTruthy();
    expect(screen.getByText('229,99 ₺ / ay')).toBeTruthy();
    expect(screen.getByText('Sonraki yenileme: 28.02.2026 · yarın')).toBeTruthy();
    expect(screen.getByText('Son hatırlatma: 1 gün kala · 27.02.2026')).toBeTruthy();
  });

  it('hatırlatma yoksa bunu belirtir; yıllık tutarı "/ yıl" ile yazar', async () => {
    await renderCard({ period: 'yearly', amountKurus: 149900, nextRenewalDate: '2026-03-15' });

    expect(screen.getByText('1.499,00 ₺ / yıl')).toBeTruthy();
    expect(screen.getByText('Sonraki yenileme: 15.03.2026 · 16 gün kaldı')).toBeTruthy();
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

describe('SubscriptionCard: takipten çıkarılmış abonelik', () => {
  it('rozet gösterir, yenileme satırı ve "Takipten Çıkar" butonu olmaz', async () => {
    await renderCard({ status: 'cancelled', cancelledAt: '2026-02-27T10:00:00Z' });

    expect(screen.getByText('Takipten çıkarıldı')).toBeTruthy();
    expect(screen.queryByText(/Sonraki yenileme/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Takipten Çıkar' })).toBeNull();
  });
});

describe('latestReminder', () => {
  it('remindOn değeri en geç olan hatırlatmayı seçer', async () => {
    expect(latestReminder(reminders)).toEqual(reminders[1]);
    expect(latestReminder([...reminders].reverse())).toEqual(reminders[1]);
  });

  it('boş listede null döndürür', async () => {
    expect(latestReminder([])).toBeNull();
  });
});

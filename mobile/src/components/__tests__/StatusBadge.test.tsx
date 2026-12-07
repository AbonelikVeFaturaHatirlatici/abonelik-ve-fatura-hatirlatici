import { render, screen } from '@testing-library/react-native';

import { strings } from '../../utils/strings';
import { ReminderStatusBadge, StatusBadge } from '../StatusBadge';

describe('StatusBadge', () => {
  it('verilen etiketi gösterir (varsayılan nötr ton)', async () => {
    await render(<StatusBadge label="Takipten çıkarıldı" />);

    expect(screen.getByText('Takipten çıkarıldı')).toBeTruthy();
  });

  it('başarı tonunda da etiketi gösterir', async () => {
    await render(<StatusBadge label="Aktif" tone="success" />);

    expect(screen.getByText('Aktif')).toBeTruthy();
  });
});

describe('ReminderStatusBadge', () => {
  it('sent_mock → "Hatırlatıldı"', async () => {
    await render(<ReminderStatusBadge status="sent_mock" />);

    expect(screen.getByText(strings.reminder.sentMock)).toBeTruthy();
    expect(screen.queryByText(strings.reminder.created)).toBeNull();
  });

  it('created → "Bekliyor"', async () => {
    await render(<ReminderStatusBadge status="created" />);

    expect(screen.getByText(strings.reminder.created)).toBeTruthy();
  });
});

import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import type { ReactNode } from 'react';

import { makeReminder, makeSubscription } from '../../../test/fixtures';
import { sessionEvents } from '../../auth/sessionEvents';
import { tokenStorage } from '../../auth/tokenStorage';
import { api } from '../../data/api';
import { ApiNetworkError, toApiRequestError } from '../../data/apiError';
import { strings } from '../../utils/strings';
import { AuthProvider, useAuth } from '../AuthContext';
import { DataProvider, useData } from '../DataContext';

jest.mock('../../data/api', () => jest.requireActual('../../../test/mockApiClient'));

const mockedApi = jest.mocked(api);

function wrapper({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <DataProvider>{children}</DataProvider>
    </AuthProvider>
  );
}

/** `withToken`: açılışta SecureStore'da saklı oturum olsun mu */
async function renderData({ withToken = true } = {}) {
  if (withToken) {
    await SecureStore.setItemAsync('auth.accessToken', 'jwt-stored');
  }
  const hook = await renderHook(() => ({ auth: useAuth(), data: useData() }), { wrapper });
  await waitFor(() => expect(hook.result.current.auth.isRestoring).toBe(false));
  return hook;
}

const netflix = makeSubscription();
const spotify = makeSubscription({
  id: 'd4a6e8c0-3f5b-4d7c-8e9a-1b2c3d4e5f60',
  serviceName: 'Spotify',
  amountKurus: 5999,
});

beforeEach(async () => {
  await tokenStorage.clear();
  jest.clearAllMocks();
});

describe('DataProvider: listeleme', () => {
  it('refresh abonelikleri ve hatırlatmaları yükler', async () => {
    mockedApi.listSubscriptions.mockResolvedValue([netflix, spotify]);
    mockedApi.listReminders.mockResolvedValue([makeReminder()]);
    const { result } = await renderData();
    expect(result.current.data.status).toBe('idle');

    await act(async () => {
      await result.current.data.refresh();
    });

    expect(result.current.data.status).toBe('ready');
    expect(result.current.data.subscriptions).toEqual([netflix, spotify]);
    expect(result.current.data.reminders).toEqual([makeReminder()]);
    expect(result.current.data.isRefreshing).toBe(false);
  });

  it('ilk yükleme başarısızsa durum error olur', async () => {
    mockedApi.listSubscriptions.mockRejectedValue(new ApiNetworkError(new TypeError('offline')));
    mockedApi.listReminders.mockResolvedValue([]);
    const { result } = await renderData();

    await act(async () => {
      await result.current.data.refresh();
    });

    expect(result.current.data.status).toBe('error');
  });

  it('yüklenmiş liste yenileme hatasında korunur', async () => {
    mockedApi.listSubscriptions.mockResolvedValueOnce([netflix]);
    mockedApi.listReminders.mockResolvedValue([]);
    const { result } = await renderData();
    await act(async () => {
      await result.current.data.refresh();
    });

    mockedApi.listSubscriptions.mockRejectedValueOnce(new ApiNetworkError(new Error('timeout')));
    await act(async () => {
      await result.current.data.refresh();
    });

    expect(result.current.data.status).toBe('ready');
    expect(result.current.data.subscriptions).toEqual([netflix]);
  });
});

describe('DataProvider: ekleme, detay ve iptal', () => {
  it('createSubscription isteği gönderir ve yeni kaydı listenin başına ekler', async () => {
    mockedApi.listSubscriptions.mockResolvedValue([netflix]);
    mockedApi.listReminders.mockResolvedValue([]);
    mockedApi.createSubscription.mockResolvedValue(spotify);
    const { result } = await renderData();
    await act(async () => {
      await result.current.data.refresh();
    });
    const body = {
      serviceName: 'Spotify',
      amountKurus: 5999,
      period: 'monthly' as const,
      startDate: '2026-01-31',
    };

    let created: unknown;
    await act(async () => {
      created = await result.current.data.createSubscription(body);
    });

    expect(mockedApi.createSubscription).toHaveBeenCalledWith(body);
    expect(created).toEqual(spotify);
    expect(result.current.data.subscriptions).toEqual([spotify, netflix]);
  });

  it('cancelSubscription kaydı yerinde iptal edilmiş haliyle değiştirir', async () => {
    const cancelled = { ...netflix, status: 'cancelled' as const, cancelledAt: '2026-02-27T10:00:00Z' };
    mockedApi.listSubscriptions.mockResolvedValue([spotify, netflix]);
    mockedApi.listReminders.mockResolvedValue([]);
    mockedApi.cancelSubscription.mockResolvedValue(cancelled);
    const { result } = await renderData();
    await act(async () => {
      await result.current.data.refresh();
    });

    await act(async () => {
      await result.current.data.cancelSubscription(netflix.id);
    });

    expect(mockedApi.cancelSubscription).toHaveBeenCalledWith(netflix.id);
    expect(result.current.data.subscriptions).toEqual([spotify, cancelled]);
  });

  it('loadSubscription tek kaydı tazeler; listede kopya oluşturmaz', async () => {
    const refreshed = { ...netflix, nextRenewalDate: '2026-03-31' };
    mockedApi.listSubscriptions.mockResolvedValue([netflix]);
    mockedApi.listReminders.mockResolvedValue([]);
    mockedApi.getSubscription.mockResolvedValue(refreshed);
    const { result } = await renderData();
    await act(async () => {
      await result.current.data.refresh();
    });

    await act(async () => {
      await result.current.data.loadSubscription(netflix.id);
    });

    expect(result.current.data.subscriptions).toEqual([refreshed]);
  });

  it('409 hatası çağırana iletilir ve liste değişmez', async () => {
    mockedApi.listSubscriptions.mockResolvedValue([netflix]);
    mockedApi.listReminders.mockResolvedValue([]);
    mockedApi.createSubscription.mockRejectedValue(
      toApiRequestError(409, {
        code: 'SUBSCRIPTION_ALREADY_ACTIVE',
        message: 'Bu servis ve periyot için aktif bir abonelik zaten var.',
      }),
    );
    const { result } = await renderData();
    await act(async () => {
      await result.current.data.refresh();
    });

    await act(async () => {
      await expect(
        result.current.data.createSubscription({
          serviceName: 'netflix',
          amountKurus: 22999,
          period: 'monthly',
          startDate: '2026-01-31',
        }),
      ).rejects.toMatchObject({ status: 409, code: 'SUBSCRIPTION_ALREADY_ACTIVE' });
    });

    expect(result.current.data.subscriptions).toEqual([netflix]);
    expect(result.current.auth.token).toBe('jwt-stored');
  });
});

describe('DataProvider: oturum', () => {
  it('401 (sessionEvents) oturumu kapatır ve önceki kullanıcının verisini temizler', async () => {
    mockedApi.listSubscriptions.mockResolvedValueOnce([netflix]);
    mockedApi.listReminders.mockResolvedValue([]);
    const { result } = await renderData();
    await act(async () => {
      await result.current.data.refresh();
    });

    // Gerçek istemcideki davranış: korumalı uç 401 → onUnauthorized → hata fırlatılır.
    mockedApi.listSubscriptions.mockImplementationOnce(async () => {
      sessionEvents.emitUnauthorized();
      throw toApiRequestError(401, { code: 'UNAUTHORIZED', message: 'Geçerli bir oturum gerekli.' });
    });
    await act(async () => {
      await result.current.data.refresh();
    });

    expect(result.current.auth.token).toBeNull();
    expect(result.current.auth.sessionMessage).toBe(strings.auth.sessionExpired);
    expect(result.current.data.subscriptions).toEqual([]);
    expect(result.current.data.reminders).toEqual([]);
  });

  it('oturum yokken istek göndermez ve oturumu sona erdirir', async () => {
    const { result } = await renderData({ withToken: false });

    await act(async () => {
      await expect(
        result.current.data.createSubscription({
          serviceName: 'Netflix',
          amountKurus: 22999,
          period: 'monthly',
          startDate: '2026-01-31',
        }),
      ).rejects.toThrow('Oturum yok.');
    });

    expect(mockedApi.createSubscription).not.toHaveBeenCalled();
    expect(result.current.auth.sessionMessage).toBe(strings.auth.sessionExpired);
  });
});

it('useData sağlayıcı dışında kullanılırsa açık bir hata verir', async () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  try {
    await expect(async () => {
      await renderHook(() => useData());
    }).rejects.toThrow('useData, DataProvider içinde kullanılmalıdır.');
  } finally {
    consoleError.mockRestore();
  }
});

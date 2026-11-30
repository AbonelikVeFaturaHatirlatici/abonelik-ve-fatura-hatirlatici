import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import type { ReactNode } from 'react';

import { sessionEvents } from '../../auth/sessionEvents';
import { tokenStorage } from '../../auth/tokenStorage';
import { api } from '../../data/api';
import { ApiRequestError } from '../../data/apiError';
import { strings } from '../../utils/strings';
import { AuthProvider, useAuth } from '../AuthContext';

jest.mock('../../data/api', () => jest.requireActual('../../../test/mockApiClient'));

const mockedApi = jest.mocked(api);
const KEY = 'auth.accessToken';
const SESSION_EXPIRED = 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.';
const credentials = { email: '  Ayse@Example.com ', password: 'strong-password-123' };

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

async function renderAuth() {
  const hook = await renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(hook.result.current.isRestoring).toBe(false));
  return hook;
}

async function signedIn() {
  mockedApi.login.mockResolvedValue({ accessToken: 'jwt-1', tokenType: 'bearer' });
  const hook = await renderAuth();
  await act(async () => {
    await hook.result.current.signIn(credentials);
  });
  return hook;
}

beforeEach(async () => {
  await tokenStorage.clear();
  jest.clearAllMocks();
});

describe('AuthProvider: açılış', () => {
  it('saklı token yoksa oturum kapalı başlar', async () => {
    const { result } = await renderAuth();

    expect(result.current.token).toBeNull();
    expect(result.current.sessionMessage).toBeNull();
  });

  it('SecureStore’daki token’ı geri yükler', async () => {
    await SecureStore.setItemAsync(KEY, 'stored-token');

    const { result } = await renderAuth();

    expect(result.current.token).toBe('stored-token');
    expect(result.current.email).toBeNull();
  });
});

describe('AuthProvider: giriş ve kayıt', () => {
  it('signIn token’ı saklar ve oturumu açar', async () => {
    const { result } = await signedIn();

    expect(mockedApi.login).toHaveBeenCalledWith(credentials);
    expect(result.current.token).toBe('jwt-1');
    expect(result.current.email).toBe('ayse@example.com');
    expect(tokenStorage.current()).toBe('jwt-1');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(KEY, 'jwt-1');
  });

  it('SecureStore’a yazılamasa da oturum bu açılışta açılır', async () => {
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('keystore'));

    const { result } = await signedIn();

    expect(result.current.token).toBe('jwt-1');
  });

  it('register önce kaydeder, sonra aynı bilgilerle giriş yapar', async () => {
    mockedApi.registerUser.mockResolvedValue({
      id: 'u-1',
      email: 'ayse@example.com',
      createdAt: '2026-02-27T08:00:00Z',
    });
    mockedApi.login.mockResolvedValue({ accessToken: 'jwt-new', tokenType: 'bearer' });
    const { result } = await renderAuth();

    await act(async () => {
      await result.current.register(credentials);
    });

    expect(mockedApi.registerUser).toHaveBeenCalledWith(credentials);
    expect(mockedApi.login).toHaveBeenCalledWith(credentials);
    expect(result.current.token).toBe('jwt-new');
  });

  it('hatalı girişte hata çağırana iletilir, oturum açılmaz ve oturum mesajı yazılmaz', async () => {
    mockedApi.login.mockRejectedValue(
      new ApiRequestError(401, { code: 'INVALID_CREDENTIALS', message: 'E-posta veya şifre hatalı.' }),
    );
    const { result } = await renderAuth();

    await act(async () => {
      await expect(result.current.signIn(credentials)).rejects.toMatchObject({
        code: 'INVALID_CREDENTIALS',
      });
    });

    expect(result.current.token).toBeNull();
    expect(result.current.sessionMessage).toBeNull();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });
});

describe('AuthProvider: çıkış (AT-31)', () => {
  it('signOut token’ı ve kullanıcı bilgisini temizler, sunucuya istek atmaz', async () => {
    const { result } = await signedIn();
    jest.clearAllMocks();

    await act(async () => {
      result.current.signOut();
    });

    expect(result.current.token).toBeNull();
    expect(result.current.email).toBeNull();
    expect(result.current.sessionMessage).toBeNull();
    expect(tokenStorage.current()).toBeNull();
    await waitFor(() => expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(KEY));
    expect(Object.values(mockedApi).every((fn) => fn.mock.calls.length === 0)).toBe(true);
  });

  it('SecureStore’dan silme başarısız olursa bir kez daha dener', async () => {
    const { result } = await signedIn();
    jest.clearAllMocks();
    jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('keystore'));

    await act(async () => {
      result.current.signOut();
    });

    await waitFor(() => expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2));
    await expect(SecureStore.getItemAsync(KEY)).resolves.toBeNull();
  });
});

describe('AuthProvider: 401 ile oturum sonlandırma (AT-32)', () => {
  it('sessionEvents 401 yayınladığında token silinir ve mesaj gösterilir', async () => {
    const { result } = await signedIn();

    await act(async () => {
      sessionEvents.emitUnauthorized();
    });

    expect(result.current.token).toBeNull();
    expect(result.current.sessionMessage).toBe(SESSION_EXPIRED);
    expect(strings.auth.sessionExpired).toBe(SESSION_EXPIRED);
    expect(tokenStorage.current()).toBeNull();
    await waitFor(() => expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(KEY));
  });

  it('clearSessionMessage mesajı kaldırır', async () => {
    const { result } = await signedIn();
    await act(async () => {
      sessionEvents.emitUnauthorized();
    });

    await act(async () => {
      result.current.clearSessionMessage();
    });

    expect(result.current.sessionMessage).toBeNull();
  });

  it('sağlayıcı kaldırıldıktan sonra dinleyici kalmaz', async () => {
    const { unmount } = await signedIn();
    await unmount();
    jest.clearAllMocks();

    sessionEvents.emitUnauthorized();

    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  });
});

it('useAuth sağlayıcı dışında kullanılırsa açık bir hata verir', async () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  try {
    // RNTL 14'te renderHook asenkron: hata reddedilen Promise olarak gelir (13'te de çalışır).
    await expect(async () => {
      await renderHook(() => useAuth());
    }).rejects.toThrow('useAuth, AuthProvider içinde kullanılmalıdır.');
  } finally {
    consoleError.mockRestore();
  }
});

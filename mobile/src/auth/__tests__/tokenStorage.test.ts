import * as SecureStore from 'expo-secure-store';

import { tokenStorage } from '../tokenStorage';

const KEY = 'auth.accessToken';

describe('tokenStorage', () => {
  beforeEach(async () => {
    await tokenStorage.clear();
    jest.clearAllMocks();
  });

  it('save token’ı belleğe ve SecureStore’a yazar', async () => {
    await tokenStorage.save('jwt-1');

    expect(tokenStorage.current()).toBe('jwt-1');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(KEY, 'jwt-1');
  });

  it('load açılışta SecureStore’daki token’ı okur', async () => {
    await SecureStore.setItemAsync(KEY, 'stored-token');

    await expect(tokenStorage.load()).resolves.toBe('stored-token');
    expect(tokenStorage.current()).toBe('stored-token');
  });

  it('load okuma hatasında oturumu yok sayar', async () => {
    jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error('keystore'));

    await expect(tokenStorage.load()).resolves.toBeNull();
    expect(tokenStorage.current()).toBeNull();
  });

  it('clear token’ı bellekten hemen, SecureStore’dan da siler', async () => {
    await tokenStorage.save('jwt-1');

    const pending = tokenStorage.clear();
    expect(tokenStorage.current()).toBeNull();
    await pending;

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(KEY);
    await expect(SecureStore.getItemAsync(KEY)).resolves.toBeNull();
  });
});

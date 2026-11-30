/**
 * src/data/api.ts bağlantısı: uygulamanın kullandığı istemci token'ı tokenStorage'dan
 * okur ve korumalı uçtaki 401'i sessionEvents'e iletir (US-11, AT-32).
 * `fetch` sahte; gerçek ağ isteği atılmaz.
 */
import { jsonResponse } from '../../../test/fixtures';
import { sessionEvents } from '../../auth/sessionEvents';
import { tokenStorage } from '../../auth/tokenStorage';
import { api } from '../api';

jest.mock('../../config/env', () => ({
  API_BASE_URL: 'http://api.test',
  USE_MOCK_API: false,
}));

const fetchMock = jest.fn();

beforeAll(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(async () => {
  await tokenStorage.clear();
});

it('korumalı isteğe saklanan token’ı ekler', async () => {
  await tokenStorage.save('jwt-from-storage');
  fetchMock.mockResolvedValue(jsonResponse(200, []));

  await api.listSubscriptions();

  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
  expect(url).toBe('http://api.test/subscriptions');
  expect(init.headers.Authorization).toBe('Bearer jwt-from-storage');
});

it('korumalı uçtaki 401’i sessionEvents üzerinden yayınlar', async () => {
  await tokenStorage.save('expired');
  fetchMock.mockResolvedValue(
    jsonResponse(401, { code: 'UNAUTHORIZED', message: 'Geçerli bir oturum gerekli.' }),
  );
  const listener = jest.fn();
  const off = sessionEvents.onUnauthorized(listener);

  await expect(api.listReminders()).rejects.toMatchObject({ status: 401 });

  expect(listener).toHaveBeenCalledTimes(1);
  off();
});

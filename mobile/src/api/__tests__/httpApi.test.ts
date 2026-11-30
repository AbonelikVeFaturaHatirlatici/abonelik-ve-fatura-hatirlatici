import { jsonResponse, makeSubscription } from '../../../test/fixtures';
import { ApiNetworkError, ApiRequestError } from '../../data/apiError';
import { strings } from '../../utils/strings';
import { createHttpApi } from '../httpApi';

const BASE_URL = 'http://api.test';
const credentials = { email: 'ayse@example.com', password: 'strong-password-123' };

function setup(token: string | null = 'jwt-token') {
  const fetchFn = jest.fn();
  const onUnauthorized = jest.fn();
  const api = createHttpApi({
    baseUrl: BASE_URL,
    getAccessToken: () => token,
    fetchFn: fetchFn as unknown as typeof fetch,
    onUnauthorized,
  });
  /** n. çağrının URL'si ve istek ayarları */
  const call = (index = 0) => {
    const [url, init] = fetchFn.mock.calls[index] as [string, RequestInit];
    return { url, init: init as RequestInit & { headers: Record<string, string> } };
  };
  return { api, fetchFn, onUnauthorized, call };
}

describe('createHttpApi: başarılı istekler', () => {
  it('login: gövdeyi JSON gönderir, token döndürür ve Authorization eklemez', async () => {
    const { api, fetchFn, call } = setup();
    fetchFn.mockResolvedValue(jsonResponse(200, { accessToken: 'jwt-1', tokenType: 'bearer' }));

    await expect(api.login(credentials)).resolves.toEqual({
      accessToken: 'jwt-1',
      tokenType: 'bearer',
    });

    const { url, init } = call();
    expect(url).toBe(`${BASE_URL}/auth/login`);
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify(credentials));
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.headers.Authorization).toBeUndefined();
  });

  it('registerUser: 201 yanıtındaki kullanıcıyı döndürür', async () => {
    const { api, fetchFn, call } = setup(null);
    const user = { id: 'u-1', email: 'ayse@example.com', createdAt: '2026-02-27T08:00:00Z' };
    fetchFn.mockResolvedValue(jsonResponse(201, user));

    await expect(api.registerUser(credentials)).resolves.toEqual(user);
    expect(call().url).toBe(`${BASE_URL}/auth/register`);
    expect(call().init.headers.Authorization).toBeUndefined();
  });

  it('korumalı uçlara Bearer token ekler', async () => {
    const { api, fetchFn, call } = setup('jwt-token');
    fetchFn.mockResolvedValue(jsonResponse(200, [makeSubscription()]));

    await expect(api.listSubscriptions()).resolves.toEqual([makeSubscription()]);
    expect(call().url).toBe(`${BASE_URL}/subscriptions`);
    expect(call().init.method).toBe('GET');
    expect(call().init.headers.Authorization).toBe('Bearer jwt-token');
    expect(call().init.body).toBeUndefined();
  });

  it('token yoksa Authorization başlığı göndermez', async () => {
    const { api, fetchFn, call } = setup(null);
    fetchFn.mockResolvedValue(jsonResponse(200, []));

    await api.listReminders();
    expect(call().url).toBe(`${BASE_URL}/reminders`);
    expect(call().init.headers.Authorization).toBeUndefined();
  });

  it('path parametresini kodlar ve sondaki "/" karakterini tekrarlamaz', async () => {
    const fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, makeSubscription()));
    const api = createHttpApi({
      baseUrl: `${BASE_URL}/`,
      getAccessToken: () => 'jwt-token',
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    await api.getSubscription('a b');
    await api.cancelSubscription('id-1');

    expect(fetchFn.mock.calls[0][0]).toBe(`${BASE_URL}/subscriptions/a%20b`);
    expect(fetchFn.mock.calls[1][0]).toBe(`${BASE_URL}/subscriptions/id-1/cancel`);
    expect(fetchFn.mock.calls[1][1].method).toBe('POST');
  });

  it('createSubscription: gövdeyi gönderir ve 201 yanıtını döndürür', async () => {
    const { api, fetchFn, call } = setup();
    const created = makeSubscription();
    fetchFn.mockResolvedValue(jsonResponse(201, created));
    const body = {
      serviceName: 'Netflix',
      amountKurus: 22999,
      period: 'monthly' as const,
      startDate: '2026-01-31',
    };

    await expect(api.createSubscription(body)).resolves.toEqual(created);
    expect(call().init.body).toBe(JSON.stringify(body));
  });
});

describe('createHttpApi: hata yanıtları', () => {
  it('korumalı uçta 401: onUnauthorized bir kez çağrılır ve ApiRequestError fırlatılır', async () => {
    const { api, fetchFn, onUnauthorized } = setup('expired-token');
    fetchFn.mockResolvedValue(
      jsonResponse(401, { code: 'UNAUTHORIZED', message: 'Geçerli bir oturum gerekli.' }),
    );

    const error = await api.listSubscriptions().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('login 401 (yanlış şifre) oturum sonlandırmayı tetiklemez', async () => {
    const { api, fetchFn, onUnauthorized } = setup(null);
    fetchFn.mockResolvedValue(
      jsonResponse(401, { code: 'INVALID_CREDENTIALS', message: 'E-posta veya şifre hatalı.' }),
    );

    await expect(api.login(credentials)).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'E-posta veya şifre hatalı.',
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('400 VALIDATION_ERROR gövdesini code ve message olarak taşır', async () => {
    const { api, fetchFn, onUnauthorized } = setup();
    const body = {
      code: 'VALIDATION_ERROR',
      message: 'Başlangıç tarihi YYYY-MM-DD biçiminde geçerli bir tarih olmalıdır.',
    };
    fetchFn.mockResolvedValue(jsonResponse(400, body));

    const error = await api
      .createSubscription({
        serviceName: 'Netflix',
        amountKurus: 22999,
        period: 'monthly',
        startDate: '2026-11-01T00:00:00Z',
      })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 400, ...body });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('409 çakışmalarını (mükerrer abonelik, zaten iptal) ayrıştırır', async () => {
    const { api, fetchFn } = setup();
    fetchFn
      .mockResolvedValueOnce(
        jsonResponse(409, {
          code: 'SUBSCRIPTION_ALREADY_ACTIVE',
          message: 'Bu servis ve periyot için aktif bir abonelik zaten var.',
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(409, { code: 'ALREADY_CANCELLED', message: 'Bu abonelik zaten iptal edilmiş.' }),
      );

    await expect(
      api.createSubscription({
        serviceName: 'netflix',
        amountKurus: 22999,
        period: 'monthly',
        startDate: '2026-01-31',
      }),
    ).rejects.toMatchObject({ status: 409, code: 'SUBSCRIPTION_ALREADY_ACTIVE' });
    await expect(api.cancelSubscription('id-1')).rejects.toMatchObject({
      status: 409,
      code: 'ALREADY_CANCELLED',
      message: 'Bu abonelik zaten iptal edilmiş.',
    });
  });

  it('sözleşme dışı gövdede (HTML 502) Türkçe yedek mesaj kullanır', async () => {
    const { api, fetchFn } = setup();
    fetchFn.mockResolvedValue(jsonResponse(502, '<html>Bad Gateway</html>'));

    await expect(api.listReminders()).rejects.toMatchObject({
      status: 502,
      code: 'SERVER_ERROR',
      message: strings.apiErrors.server,
    });
  });

  it('bağlantı hatasını ApiNetworkError olarak fırlatır', async () => {
    const { api, fetchFn, onUnauthorized } = setup();
    const cause = new TypeError('Network request failed');
    fetchFn.mockRejectedValue(cause);

    const error = await api.listSubscriptions().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiNetworkError);
    expect((error as ApiNetworkError).message).toBe(strings.common.networkError);
    expect((error as ApiNetworkError).originalError).toBe(cause);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('zaman aşımında isteği iptal eder ve ApiNetworkError fırlatır', async () => {
    jest.useFakeTimers();
    try {
      const fetchFn = jest.fn(
        (_url: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
          }),
      );
      const api = createHttpApi({
        baseUrl: BASE_URL,
        getAccessToken: () => 'jwt-token',
        fetchFn: fetchFn as unknown as typeof fetch,
        timeoutMs: 1000,
      });

      const result = api.listSubscriptions().catch((e: unknown) => e);
      await jest.advanceTimersByTimeAsync(1000);

      expect(await result).toBeInstanceOf(ApiNetworkError);
    } finally {
      jest.useRealTimers();
    }
  });
});

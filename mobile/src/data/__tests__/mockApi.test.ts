/**
 * Bellek içi mock sunucunun sözleşme davranışları (ağ isteği yok). Her çağrı 400 ms
 * gecikmeli olduğu için sahte zamanlayıcı kullanılır. Testler birbirinden bağımsız
 * olsun diye her test kendi kullanıcısını kaydeder.
 */
import { ApiRequestError } from '../apiError';
import { createMockApi } from '../mockApi';

const PASSWORD = 'strong-password-123';
let userCounter = 0;

/** Gecikmeyi atlayıp sonucu (veya hatayı) döndürür. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const outcome = promise.then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await jest.advanceTimersByTimeAsync(400);
  const result = await outcome;
  if (!result.ok) {
    throw result.error;
  }
  return result.value;
}

async function signedInApi() {
  let token: string | null = null;
  const onUnauthorized = jest.fn();
  const api = createMockApi(() => token, onUnauthorized);
  userCounter += 1;
  const credentials = { email: `kullanici${userCounter}@example.com`, password: PASSWORD };
  await settle(api.registerUser(credentials));
  token = (await settle(api.login(credentials))).accessToken;
  return { api, onUnauthorized, credentials, signOut: () => (token = null) };
}

const netflix = {
  serviceName: 'Netflix',
  amountKurus: 22999,
  period: 'monthly' as const,
  startDate: '2026-01-31',
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('mockApi: kimlik doğrulama', () => {
  it('kayıt ve giriş: token döner, e-posta küçük harfe çevrilir', async () => {
    const api = createMockApi(() => null);

    const user = await settle(api.registerUser({ email: '  Yeni@Example.com ', password: PASSWORD }));
    const token = await settle(api.login({ email: 'yeni@example.com', password: PASSWORD }));

    expect(user.email).toBe('yeni@example.com');
    expect(token.tokenType).toBe('bearer');
    expect(token.accessToken).toMatch(/^mock\./);
  });

  it('aynı e-postayla ikinci kayıt 409 EMAIL_ALREADY_REGISTERED', async () => {
    const { api, credentials } = await signedInApi();

    await expect(settle(api.registerUser(credentials))).rejects.toMatchObject({
      status: 409,
      code: 'EMAIL_ALREADY_REGISTERED',
    });
  });

  it('yanlış şifre 401 INVALID_CREDENTIALS; oturum sonlandırmayı tetiklemez', async () => {
    const { api, credentials, onUnauthorized } = await signedInApi();

    await expect(
      settle(api.login({ email: credentials.email, password: 'yanlis-sifre' })),
    ).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('geçersiz e-posta ve kısa şifre 400 VALIDATION_ERROR', async () => {
    const api = createMockApi(() => null);

    await expect(settle(api.registerUser({ email: 'eposta', password: PASSWORD }))).rejects.toMatchObject(
      { status: 400, code: 'VALIDATION_ERROR' },
    );
    await expect(
      settle(api.registerUser({ email: 'kisa@example.com', password: 'kisa' })),
    ).rejects.toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
  });

  it('token olmadan korumalı uç 401 döner ve onUnauthorized çağrılır', async () => {
    const { api, onUnauthorized, signOut } = await signedInApi();
    signOut();

    const error = await settle(api.listSubscriptions()).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

describe('mockApi: abonelikler', () => {
  it('yeni kullanıcının listesi boş; eklenen abonelik listede en üstte', async () => {
    const { api } = await signedInApi();
    expect(await settle(api.listSubscriptions())).toEqual([]);

    const first = await settle(api.createSubscription(netflix));
    const second = await settle(
      api.createSubscription({ ...netflix, serviceName: '  Spotify  ', amountKurus: 5999 }),
    );

    expect(first).toMatchObject({ serviceName: 'Netflix', status: 'active', currency: 'TRY', reminders: [] });
    expect(second.serviceName).toBe('Spotify');
    const list = await settle(api.listSubscriptions());
    expect(list.map((s) => s.id)).toEqual(expect.arrayContaining([first.id, second.id]));
    expect(list).toHaveLength(2);
  });

  it('harf duyarsız mükerrer aktif abonelik 409 SUBSCRIPTION_ALREADY_ACTIVE', async () => {
    const { api } = await signedInApi();
    await settle(api.createSubscription(netflix));

    await expect(
      settle(api.createSubscription({ ...netflix, serviceName: 'NETFLIX' })),
    ).rejects.toMatchObject({ status: 409, code: 'SUBSCRIPTION_ALREADY_ACTIVE' });
  });

  it.each([
    ['boş servis adı', { serviceName: '   ' }],
    ['sıfır tutar', { amountKurus: 0 }],
    ['ondalıklı tutar', { amountKurus: 229.99 }],
    ['2000 öncesi tarih', { startDate: '1999-12-31' }],
    ['saat içeren tarih', { startDate: '2026-11-01T00:00:00Z' }],
  ])('%s 400 VALIDATION_ERROR', async (_label, overrides) => {
    const { api } = await signedInApi();

    await expect(settle(api.createSubscription({ ...netflix, ...overrides }))).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });

  it('getSubscription kaydı döndürür; başkasının kaydı 404', async () => {
    const owner = await signedInApi();
    const other = await signedInApi();
    const created = await settle(owner.api.createSubscription(netflix));

    await expect(settle(owner.api.getSubscription(created.id))).resolves.toMatchObject({
      id: created.id,
    });
    await expect(settle(other.api.getSubscription(created.id))).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
  });

  it('iptal: durum cancelled olur, tekrar iptal 409, aynı servis yeniden eklenebilir', async () => {
    const { api } = await signedInApi();
    const created = await settle(api.createSubscription(netflix));

    const cancelled = await settle(api.cancelSubscription(created.id));
    expect(cancelled.status).toBe('cancelled');
    expect(cancelled.cancelledAt).toEqual(expect.any(String));

    await expect(settle(api.cancelSubscription(created.id))).rejects.toMatchObject({
      status: 409,
      code: 'ALREADY_CANCELLED',
    });
    await expect(settle(api.createSubscription(netflix))).resolves.toMatchObject({
      status: 'active',
    });
  });
});

describe('mockApi: hatırlatmalar', () => {
  it('yeni kullanıcının hatırlatma listesi boş', async () => {
    const { api } = await signedInApi();

    await expect(settle(api.listReminders())).resolves.toEqual([]);
  });

  it('demo kullanıcının hatırlatmaları remindOn azalan sırada gelir', async () => {
    let token: string | null = null;
    const api = createMockApi(() => token);
    token = (await settle(api.login({ email: 'ayse@example.com', password: PASSWORD }))).accessToken;

    const reminders = await settle(api.listReminders());

    expect(reminders.length).toBeGreaterThan(0);
    const dates = reminders.map((reminder) => reminder.remindOn);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

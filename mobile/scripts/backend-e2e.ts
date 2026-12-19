/**
 * Exercises the app's typed HTTP client against a real FastAPI + PostgreSQL stack.
 * The CI job starts PostgreSQL and the API with Docker Compose before running this.
 */
import { createHttpApi } from '../src/api/httpApi';
import { isApiRequestError } from '../src/data/apiError';

declare const process: {
  env: Record<string, string | undefined>;
  exitCode?: number;
};

const BASE_URL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8000';
let accessToken: string | null = null;
const api = createHttpApi({ baseUrl: BASE_URL, getAccessToken: () => accessToken });
const passed: string[] = [];

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function step(name: string, action: () => Promise<void>): Promise<void> {
  await action();
  passed.push(name);
  console.log(`✓ ${name}`);
}

async function expectApiError(
  call: Promise<unknown>,
  status: number,
  code: string,
): Promise<void> {
  try {
    await call;
  } catch (error) {
    assert(isApiRequestError(error), `ApiRequestError bekleniyordu: ${String(error)}`);
    assert(error.status === status, `${status} bekleniyordu, gelen ${error.status}`);
    assert(error.code === code, `${code} bekleniyordu, gelen ${error.code}`);
    assert(error.message.length > 0, 'API hata mesajı boş');
    return;
  }
  throw new Error(`${status} ${code} bekleniyordu ama istek başarılı oldu`);
}

function todayInIstanbul(): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

async function main(): Promise<void> {
  console.log(`Gerçek API E2E adresi: ${BASE_URL}`);
  const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const credentials = {
    email: `e2e-${unique}@example.com`,
    password: 'e2e-test-password-123',
  };
  const serviceName = `E2E service ${unique}`;

  await step('health endpoint is ready', async () => {
    const response = await fetch(`${BASE_URL.replace(/\/+$/, '')}/health`);
    assert(response.status === 200, `health 200 bekleniyordu, gelen ${response.status}`);
    const body = (await response.json()) as { status?: string };
    assert(body.status === 'ok', 'health yanıtı ok değil');
  });

  await step('register succeeds and returns a user', async () => {
    const user = await api.registerUser(credentials);
    assert(user.id.length > 0, 'User.id boş');
    assert(user.email === credentials.email, 'kayıt e-postası yanıtta eşleşmiyor');
  });

  await step('invalid registration returns 400 VALIDATION_ERROR', () =>
    expectApiError(
      api.registerUser({ email: credentials.email, password: 'short' }),
      400,
      'VALIDATION_ERROR',
    ),
  );

  await step('login succeeds and yields a bearer token', async () => {
    const token = await api.login(credentials);
    assert(token.tokenType === 'bearer', 'tokenType bearer değil');
    assert(token.accessToken.length > 0, 'accessToken boş');
    accessToken = token.accessToken;
  });

  await step('protected list rejects a missing token with 401', async () => {
    const saved = accessToken;
    accessToken = null;
    try {
      await expectApiError(api.listSubscriptions(), 401, 'UNAUTHORIZED');
    } finally {
      accessToken = saved;
    }
  });

  const subscription = await (async () => {
    let created: Awaited<ReturnType<typeof api.createSubscription>> | undefined;
    await step('subscription create succeeds with the API contract', async () => {
      created = await api.createSubscription({
        serviceName,
        amountKurus: 22999,
        period: 'monthly',
        startDate: todayInIstanbul(),
      });
      assert(created.status === 'active', 'yeni abonelik active değil');
      assert(created.currency === 'TRY', 'para birimi TRY değil');
    });
    assert(created !== undefined, 'abonelik oluşturulamadı');
    return created;
  })();

  await step('list includes the newly created subscription', async () => {
    const subscriptions = await api.listSubscriptions();
    assert(subscriptions.some((item) => item.id === subscription.id), 'abonelik listede yok');
  });

  await step('get subscription returns the requested record', async () => {
    const found = await api.getSubscription(subscription.id);
    assert(found.id === subscription.id, 'dönen abonelik kimliği farklı');
    assert(found.serviceName === serviceName, 'servis adı eşleşmiyor');
  });

  const otherCredentials = {
    email: `e2e-other-${unique}@example.com`,
    password: 'e2e-test-password-123',
  };
  let otherToken = '';
  await step('a second account cannot read another user subscription', async () => {
    await api.registerUser(otherCredentials);
    otherToken = (await api.login(otherCredentials)).accessToken;
    const otherApi = createHttpApi({
      baseUrl: BASE_URL,
      getAccessToken: () => otherToken,
    });
    await expectApiError(otherApi.getSubscription(subscription.id), 404, 'NOT_FOUND');
  });

  await step('duplicate active service returns 409 SUBSCRIPTION_ALREADY_ACTIVE', () =>
    expectApiError(
      api.createSubscription({
        serviceName,
        amountKurus: 22999,
        period: 'monthly',
        startDate: todayInIstanbul(),
      }),
      409,
      'SUBSCRIPTION_ALREADY_ACTIVE',
    ),
  );

  await step('reminders endpoint returns a list', async () => {
    const reminders = await api.listReminders();
    assert(Array.isArray(reminders), 'hatırlatmalar bir liste değil');
  });

  await step('cancel changes status to cancelled', async () => {
    const cancelled = await api.cancelSubscription(subscription.id);
    assert(cancelled.id === subscription.id, 'iptal yanıtı abonelik kimliği farklı');
    assert(cancelled.status === 'cancelled', 'iptal durumu cancelled değil');
  });

  await step('second cancel returns 409 ALREADY_CANCELLED', () =>
    expectApiError(api.cancelSubscription(subscription.id), 409, 'ALREADY_CANCELLED'),
  );

  await step('cancelled service can be added again', async () => {
    const recreated = await api.createSubscription({
      serviceName,
      amountKurus: 22999,
      period: 'monthly',
      startDate: todayInIstanbul(),
    });
    assert(recreated.status === 'active', 'yeniden eklenen abonelik active değil');
    const removed = await api.cancelSubscription(recreated.id);
    assert(removed.status === 'cancelled', 'test kaydı temizlenemedi');
  });

  await step('local logout clears the token and protected requests return 401', async () => {
    accessToken = null;
    await expectApiError(api.listSubscriptions(), 401, 'UNAUTHORIZED');
  });

  console.log(`\n${passed.length} E2E senaryosu geçti.`);
}

main().catch((error: unknown) => {
  console.error(`\nE2E başarısız: ${error instanceof Error ? error.stack : String(error)}`);
  console.log(`\n${passed.length} E2E senaryosu geçti, en az 1 senaryo başarısız.`);
  process.exitCode = 1;
});

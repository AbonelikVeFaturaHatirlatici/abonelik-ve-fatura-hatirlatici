import http from 'k6/http';
import { check, fail } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:8001').replace(/\/+$/, '');
const PASSWORD = __ENV.LOADTEST_PASSWORD || '';
const START_DATE = __ENV.START_DATE || '';

export const options = {
  scenarios: {
    api_load: {
      executor: 'constant-vus',
      vus: 20,
      duration: '5m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.005'],
    'http_req_duration{operation:registerUser}': ['p(95)<800'],
    'http_req_duration{operation:login}': ['p(95)<800'],
    'http_req_duration{operation:createSubscription}': ['p(95)<300'],
    'http_req_duration{operation:listSubscriptions}': ['p(95)<300'],
    'http_req_duration{operation:getSubscription}': ['p(95)<300'],
    'http_req_duration{operation:cancelSubscription}': ['p(95)<300'],
    'http_req_duration{operation:listReminders}': ['p(95)<300'],
  },
};

function expectStatus(response, expected, label) {
  const passed = check(response, {
    [`${label} returns ${expected}`]: (res) => res.status === expected,
  });
  if (!passed) fail(`${label}: expected ${expected}, got ${response.status}`);
}

export default function () {
  if (PASSWORD.length < 8 || !START_DATE) {
    fail('Set LOADTEST_PASSWORD (8+ chars) and START_DATE (YYYY-MM-DD).');
  }

  if (__ITER === 0) {
    const registrationEmail = `loadtest-vu-${__VU}-${Date.now()}@example.com`;
    const register = http.post(
      `${BASE_URL}/auth/register`,
      JSON.stringify({ email: registrationEmail, password: PASSWORD }),
      { headers: { 'Content-Type': 'application/json' }, tags: { operation: 'registerUser' } },
    );
    expectStatus(register, 201, 'registerUser');

    const accountIndex = String(__VU - 1).padStart(4, '0');
    const login = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({
        email: `loadtest-user-${accountIndex}@example.com`,
        password: PASSWORD,
      }),
      { headers: { 'Content-Type': 'application/json' }, tags: { operation: 'login' } },
    );
    expectStatus(login, 200, 'login');
    const token = login.json('accessToken');
    if (typeof token !== 'string' || token.length === 0) fail('login returned no accessToken');
    __ENV_VU_TOKEN = token;
  }

  const params = {
    headers: { Authorization: `Bearer ${__ENV_VU_TOKEN}` },
  };
  const list = http.get(`${BASE_URL}/subscriptions`, {
    ...params,
    tags: { operation: 'listSubscriptions' },
  });
  expectStatus(list, 200, 'listSubscriptions');
  const subscriptions = list.json();
  if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
    fail('Seeded account has no subscriptions');
  }

  const get = http.get(`${BASE_URL}/subscriptions/${subscriptions[0].id}`, {
    ...params,
    tags: { operation: 'getSubscription' },
  });
  expectStatus(get, 200, 'getSubscription');

  const reminders = http.get(`${BASE_URL}/reminders`, {
    ...params,
    tags: { operation: 'listReminders' },
  });
  expectStatus(reminders, 200, 'listReminders');

  const serviceName = `Load run ${__VU}-${__ITER}`;
  const created = http.post(
    `${BASE_URL}/subscriptions`,
    JSON.stringify({
      serviceName,
      amountKurus: 22999,
      period: 'monthly',
      startDate: START_DATE,
    }),
    {
      ...params,
      headers: { ...params.headers, 'Content-Type': 'application/json' },
      tags: { operation: 'createSubscription' },
    },
  );
  expectStatus(created, 201, 'createSubscription');
  const createdId = created.json('id');
  if (typeof createdId !== 'string') fail('createSubscription returned no id');

  const cancelled = http.post(`${BASE_URL}/subscriptions/${createdId}/cancel`, null, {
    ...params,
    tags: { operation: 'cancelSubscription' },
  });
  expectStatus(cancelled, 200, 'cancelSubscription');
}

export function handleSummary(data) {
  return {
    stdout: `${JSON.stringify(data.metrics, null, 2)}\n`,
    'load-test-summary.json': `${JSON.stringify(data, null, 2)}\n`,
  };
}

let __ENV_VU_TOKEN = '';

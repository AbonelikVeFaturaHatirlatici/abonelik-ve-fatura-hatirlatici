import http from 'k6/http';
import { check, fail } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:8001').replace(/\/+$/, '');
const PASSWORD = __ENV.LOADTEST_PASSWORD || '';
const START_DATE = __ENV.START_DATE || '';
let vuToken = '';

export const options = {
  scenarios: {
    api_load: {
      executor: 'constant-vus',
      exec: 'apiLoad',
      vus: 18,
      duration: '5m',
    },
    auth_load: {
      executor: 'constant-vus',
      exec: 'authLoad',
      vus: 2,
      duration: '5m',
    },
  },
  // Avoid the per-record URL tag; all request names below are stable templates.
  systemTags: ['check', 'error', 'expected_response', 'group', 'method', 'name', 'scenario', 'service', 'status'],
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

function requireLoadInputs() {
  if (PASSWORD.length < 8 || !START_DATE) {
    fail('Set LOADTEST_PASSWORD (8+ chars) and START_DATE (YYYY-MM-DD).');
  }
}

export function authLoad() {
  requireLoadInputs();
  const credentials = {
    email: `loadtest-vu-${__VU}-${__ITER}-${Date.now()}@example.com`,
    password: PASSWORD,
  };

  const registration = http.post(
    `${BASE_URL}/auth/register`,
    JSON.stringify(credentials),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { operation: 'registerUser', name: 'POST /auth/register' },
    },
  );
  expectStatus(registration, 201, 'registerUser');

  const login = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify(credentials),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { operation: 'login', name: 'POST /auth/login' },
    },
  );
  expectStatus(login, 200, 'login');
  const token = login.json('accessToken');
  if (typeof token !== 'string' || token.length === 0) fail('login returned no accessToken');
}

export function apiLoad() {
  requireLoadInputs();

  if (__ITER === 0) {
    const accountIndex = String((__VU - 1) % 1000).padStart(4, '0');
    const login = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({
        email: `loadtest-user-${accountIndex}@example.com`,
        password: PASSWORD,
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { operation: 'login', name: 'POST /auth/login' },
      },
    );
    expectStatus(login, 200, 'login');
    const token = login.json('accessToken');
    if (typeof token !== 'string' || token.length === 0) fail('login returned no accessToken');
    vuToken = token;
  }

  const params = { headers: { Authorization: `Bearer ${vuToken}` } };
  const list = http.get(`${BASE_URL}/subscriptions`, {
    ...params,
    tags: { operation: 'listSubscriptions', name: 'GET /subscriptions' },
  });
  expectStatus(list, 200, 'listSubscriptions');
  const subscriptions = list.json();
  if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
    fail('Seeded account has no subscriptions');
  }

  const get = http.get(`${BASE_URL}/subscriptions/${subscriptions[0].id}`, {
    ...params,
    tags: { operation: 'getSubscription', name: 'GET /subscriptions/{id}' },
  });
  expectStatus(get, 200, 'getSubscription');

  const reminders = http.get(`${BASE_URL}/reminders`, {
    ...params,
    tags: { operation: 'listReminders', name: 'GET /reminders' },
  });
  expectStatus(reminders, 200, 'listReminders');

  const created = http.post(
    `${BASE_URL}/subscriptions`,
    JSON.stringify({
      serviceName: `Load run ${__VU}-${__ITER}`,
      amountKurus: 22999,
      period: 'monthly',
      startDate: START_DATE,
    }),
    {
      ...params,
      headers: { ...params.headers, 'Content-Type': 'application/json' },
      tags: { operation: 'createSubscription', name: 'POST /subscriptions' },
    },
  );
  expectStatus(created, 201, 'createSubscription');
  const createdId = created.json('id');
  if (typeof createdId !== 'string') fail('createSubscription returned no id');

  const cancelled = http.post(`${BASE_URL}/subscriptions/${createdId}/cancel`, null, {
    ...params,
    tags: { operation: 'cancelSubscription', name: 'POST /subscriptions/{id}/cancel' },
  });
  expectStatus(cancelled, 200, 'cancelSubscription');
}

export function handleSummary(data) {
  return {
    stdout: `${JSON.stringify(data.metrics, null, 2)}\n`,
    'load-test-summary.json': `${JSON.stringify(data, null, 2)}\n`,
  };
}

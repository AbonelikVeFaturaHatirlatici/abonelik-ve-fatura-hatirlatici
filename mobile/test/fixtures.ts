/**
 * Testlerde kullanılan sözleşmeye uygun örnek kayıtlar (api/openapi.yaml şemaları).
 * `src/` dışında durur: kapsam (coverage) hesabına ve test eşleşmesine girmez.
 */
import type { Reminder, Subscription } from '../src/types/api';

export function makeSubscription(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: 'b2e4c6a8-1d3f-4b5a-8c7e-9f0a1b2c3d4e',
    serviceName: 'Netflix',
    amountKurus: 22999,
    currency: 'TRY',
    period: 'monthly',
    startDate: '2026-01-31',
    nextRenewalDate: '2026-02-28',
    status: 'active',
    reminders: [],
    createdAt: '2026-02-01T09:12:00Z',
    cancelledAt: null,
    ...overrides,
  };
}

export function makeReminder(overrides: Partial<Reminder> = {}): Reminder {
  return {
    id: 'e5b7f9d1-4a6c-4e8d-9fa0-2c3d4e5f6071',
    subscriptionId: 'b2e4c6a8-1d3f-4b5a-8c7e-9f0a1b2c3d4e',
    renewalDate: '2026-02-28',
    daysBefore: 3,
    remindOn: '2026-02-25',
    status: 'sent_mock',
    createdAt: '2026-02-25T06:00:00Z',
    ...overrides,
  };
}

/** `fetch` yanıtının httpApi'nin kullandığı kısmı (`ok`, `status`, `text()`). */
export function jsonResponse(status: number, body?: unknown): Response {
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
  } as Response;
}

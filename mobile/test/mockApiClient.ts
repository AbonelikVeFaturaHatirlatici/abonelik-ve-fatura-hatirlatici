/**
 * `src/data/api` modülünün yerine geçen sahte istemci. Kullanım (test dosyasında):
 *
 *   jest.mock('../../data/api', () => jest.requireActual('../../../test/mockApiClient'));
 *
 * Her işlem bir `jest.fn()`'dir; testler `jest.mocked(api).login.mockResolvedValue(...)`
 * ile yanıtı belirler. Gerçek ağ isteği atılmaz.
 */
import type { ApiClient } from '../src/types/api';

export const api: jest.Mocked<ApiClient> = {
  registerUser: jest.fn(),
  login: jest.fn(),
  createSubscription: jest.fn(),
  listSubscriptions: jest.fn(),
  getSubscription: jest.fn(),
  cancelSubscription: jest.fn(),
  listReminders: jest.fn(),
};

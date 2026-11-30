import { strings } from '../../utils/strings';
import {
  ApiNetworkError,
  ApiRequestError,
  isApiNetworkError,
  isApiRequestError,
  parseErrorBody,
  toApiRequestError,
} from '../apiError';

describe('parseErrorBody', () => {
  it('sözleşmedeki {code, message} gövdesini kabul eder', () => {
    expect(parseErrorBody({ code: 'VALIDATION_ERROR', message: 'Hata', extra: 1 })).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Hata',
    });
  });

  it.each([null, undefined, 'metin', 42, {}, { code: 'X' }, { code: '', message: 'm' }, { code: 1, message: 'm' }])(
    'şemaya uymayan gövdeyi reddeder: %p',
    (value) => {
      expect(parseErrorBody(value)).toBeNull();
    },
  );
});

describe('toApiRequestError', () => {
  it('gövdedeki kodu ve mesajı korur', () => {
    const error = toApiRequestError(409, { code: 'ALREADY_CANCELLED', message: 'Zaten iptal.' });

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ status: 409, code: 'ALREADY_CANCELLED', message: 'Zaten iptal.' });
    expect(error.name).toBe('ApiRequestError');
  });

  it.each([
    [401, 'UNAUTHORIZED', strings.apiErrors.unauthorized],
    [404, 'NOT_FOUND', strings.apiErrors.notFound],
    [500, 'SERVER_ERROR', strings.apiErrors.server],
    [503, 'SERVER_ERROR', strings.apiErrors.server],
    [405, 'HTTP_405', strings.apiErrors.generic],
  ])('gövde yoksa %i için Türkçe yedek mesaj kullanır', (status, code, message) => {
    expect(toApiRequestError(status, undefined)).toMatchObject({ status, code, message });
  });
});

describe('tür denetimleri', () => {
  it('hata sınıflarını ayırt eder', () => {
    const request = new ApiRequestError(400, { code: 'VALIDATION_ERROR', message: 'm' });
    const network = new ApiNetworkError(new TypeError('offline'));

    expect(isApiRequestError(request)).toBe(true);
    expect(isApiRequestError(network)).toBe(false);
    expect(isApiNetworkError(network)).toBe(true);
    expect(isApiNetworkError(new Error('x'))).toBe(false);
    expect(network.message).toBe(strings.common.networkError);
  });
});

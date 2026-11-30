/**
 * S1 · Giriş / Kayıt ekranı gerçek AuthProvider ile; yalnızca API istemcisi sahte.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import { sessionEvents } from '../../auth/sessionEvents';
import { tokenStorage } from '../../auth/tokenStorage';
import { AuthProvider } from '../../context/AuthContext';
import { api } from '../../data/api';
import { ApiNetworkError, ApiRequestError } from '../../data/apiError';
import { strings } from '../../utils/strings';
import { AuthScreen } from '../AuthScreen';

jest.mock('../../data/api', () => jest.requireActual('../../../test/mockApiClient'));

const mockedApi = jest.mocked(api);
const PASSWORD = 'strong-password-123';

async function renderScreen() {
  await render(
    <AuthProvider>
      <AuthScreen />
    </AuthProvider>,
  );
  // Açılıştaki SecureStore okuması bitsin (act uyarısı olmasın).
  await waitFor(() => expect(SecureStore.getItemAsync).toHaveBeenCalled());
  await act(async () => undefined);
}

async function fillAndSubmit(email: string, password: string, submitLabel: string = strings.auth.tabLogin) {
  await fireEvent.changeText(screen.getByLabelText(strings.auth.email), email);
  await fireEvent.changeText(screen.getByLabelText(strings.auth.password), password);
  await fireEvent.press(screen.getByRole('button', { name: submitLabel }));
}

beforeEach(async () => {
  await tokenStorage.clear();
  jest.clearAllMocks();
});

it('boş formda alan hatalarını gösterir ve istek göndermez', async () => {
  await renderScreen();

  await fillAndSubmit('', '');

  expect(await screen.findByText(strings.auth.errEmail)).toBeTruthy();
  expect(screen.getByText(strings.auth.errPassword)).toBeTruthy();
  expect(mockedApi.login).not.toHaveBeenCalled();
});

it('geçerli bilgilerle giriş yapar (e-postanın boşlukları kırpılır)', async () => {
  mockedApi.login.mockResolvedValue({ accessToken: 'jwt-1', tokenType: 'bearer' });
  await renderScreen();

  await fillAndSubmit('  ayse@example.com ', PASSWORD);

  await waitFor(() =>
    expect(mockedApi.login).toHaveBeenCalledWith({ email: 'ayse@example.com', password: PASSWORD }),
  );
  await waitFor(() => expect(tokenStorage.current()).toBe('jwt-1'));
});

it('hatalı girişte sunucunun Türkçe mesajını gösterir', async () => {
  mockedApi.login.mockRejectedValue(
    new ApiRequestError(401, { code: 'INVALID_CREDENTIALS', message: 'E-posta veya şifre hatalı.' }),
  );
  await renderScreen();

  await fillAndSubmit('ayse@example.com', 'yanlis-sifre');

  expect(await screen.findByText('E-posta veya şifre hatalı.')).toBeTruthy();
  expect(screen.queryByText(strings.auth.sessionExpired)).toBeNull();
});

it('bağlantı hatasında ağ mesajını gösterir', async () => {
  mockedApi.login.mockRejectedValue(new ApiNetworkError(new TypeError('offline')));
  await renderScreen();

  await fillAndSubmit('ayse@example.com', PASSWORD);

  expect(await screen.findByText(strings.common.networkError)).toBeTruthy();
});

it('kayıt modunda önce kayıt, ardından otomatik giriş yapar', async () => {
  mockedApi.registerUser.mockResolvedValue({
    id: 'u-1',
    email: 'yeni@example.com',
    createdAt: '2026-02-27T08:00:00Z',
  });
  mockedApi.login.mockResolvedValue({ accessToken: 'jwt-new', tokenType: 'bearer' });
  await renderScreen();

  await fireEvent.press(screen.getByRole('tab', { name: strings.auth.tabRegister }));
  expect(screen.getByText(strings.auth.passwordHelper)).toBeTruthy();
  await fillAndSubmit('yeni@example.com', PASSWORD, strings.auth.tabRegister);

  await waitFor(() => expect(mockedApi.login).toHaveBeenCalled());
  expect(mockedApi.registerUser).toHaveBeenCalledWith({ email: 'yeni@example.com', password: PASSWORD });
});

it('şifre göster/gizle butonu erişilebilir adını ve görünürlüğü değiştirir', async () => {
  await renderScreen();
  const password = screen.getByLabelText(strings.auth.password);
  expect(password.props.secureTextEntry).toBe(true);

  await fireEvent.press(screen.getByRole('button', { name: strings.auth.showPassword }));

  expect(screen.getByRole('button', { name: strings.auth.hidePassword })).toBeTruthy();
  expect(screen.getByLabelText(strings.auth.password).props.secureTextEntry).toBe(false);
});

it('AT-32: oturum 401 ile sona erince S1’de tam mesaj gösterilir', async () => {
  await renderScreen();

  await act(async () => {
    sessionEvents.emitUnauthorized();
  });

  expect(screen.getByText('Oturumunuz sona erdi. Lütfen tekrar giriş yapın.')).toBeTruthy();
});

/**
 * Jest kurulumu (#84). `jest-expo` preset'i React Native ortamını ve Expo modüllerinin
 * çoğunu hazırlar; burada yalnızca testlerin davranışına etki eden yerel modüller
 * sahte (mock) sürümlerle değiştirilir. Gerçek ağ isteği hiçbir testte atılmaz.
 */

// React 19: durum güncellemelerinin act() içinde beklendiğini bildirir
// ("not configured to support act" uyarısını önler).
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// SecureStore: Android Keystore yerine bellek içi depo. Testler `jest.mocked(...)` ile
// çağrıları denetler; `clearMocks` çağrı geçmişini sıfırlar, uygulamaları korur.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

// İkon fontu testte yüklenmez; ikonlar yalnızca süs olduğu için hiçbir şey çizilmez.
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

// SafeAreaView / useSafeAreaInsets: testte cihaz kenar boşluğu yok (0).
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  return {
    SafeAreaProvider: ({ children }: { children: unknown }) => children,
    SafeAreaView: View,
    useSafeAreaInsets: () => insets,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: { insets, frame },
  };
});

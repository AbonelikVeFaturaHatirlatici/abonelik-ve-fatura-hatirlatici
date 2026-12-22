# ADR-006: Mobil istemci: sözleşmeden üretilen tipler, güvenli token saklama, 401'de oturum sonu

Durum: Kabul edildi
Tarih: 08.12.2026
Karar verenler: Architect (Buğra); Implementation (Emre) uyguladı

Not: Karar Sprint 2 ve Sprint 3'te uygulandı (S2-06 #68, US-11 #87) ve bu kayıt geriye dönük yazıldı. İlgili ürün kararları: D-23 (beş ekran), D-24 (oturum sonu yalnızca istemci tarafında), D-26 (tutar girişi).

## Bağlam
Mobil uygulama (React Native + Expo, yalnızca Android, ADR-004) tek bir sözleşmeye (`api/openapi.yaml`) bağlı. Oturum JWT ile yürür ve token 24 saat geçerlidir; süresinin dolması normal bir durumdur. Sözleşmede çıkış veya token yenileme ucu yoktur ve D-24'e göre yeni bir uç eklenmez.

## Karar
1. **Tek API istemcisi, sözleşmeden üretilen tiplerle.** `mobile/src/api/schema.d.ts` dosyası `npm run generate:api` (openapi-typescript) ile `api/openapi.yaml`'dan üretilir ve elle düzenlenmez. `api/httpApi.ts` istek ve yanıt tiplerini bu dosyadan türetir; sözleşme değişirse uyumsuz kullanım derlemede yakalanır. Ekranlar ve context'ler yalnızca `data/api.ts` içindeki istemciyi kullanır.
2. **Geliştirme için mock.** `EXPO_PUBLIC_USE_MOCK_API=true` ile bellek içi `mockApi` seçilir; backend olmadan arayüz geliştirilebilir. Varsayılan gerçek HTTP istemcisidir (`EXPO_PUBLIC_API_BASE_URL`, emülatörde `http://10.0.2.2:8000`). Prism ile sözleşmeden sahte sunucu da çalıştırılabilir (`npm run mock:api`).
3. **Token güvenli depoda.** JWT, Android Keystore destekli `expo-secure-store` içinde tutulur (`auth/tokenStorage.ts`, NFR-S5); düz depolamaya yazılmaz. Her istekte diske gitmemek için bellekte de tutulur ve açılışta SecureStore'dan okunur.
4. **Oturum sonu yalnızca istemcide.** "Çıkış Yap" token'ı siler ve sunucuya çağrı yapmaz. Korumalı bir uç `401` döndürürse istemci `auth/sessionEvents.ts` üzerinden bildirir; `AuthContext` token'ı siler, giriş ekranını açar ve "Oturumunuz sona erdi. Lütfen tekrar giriş yapın." mesajını gösterir. `security: []` olan uçlarda (kayıt, giriş) gelen `401` (hatalı parola) oturum sonu sayılmaz.
5. **Tek hata katmanı.** Sözleşmedeki `{ code, message }` gövdesi yalnızca `data/apiError.ts` içinde ayrıştırılır: sunucu yanıtı `ApiRequestError` olur ve sunucunun Türkçe `message` metni kullanıcıya olduğu gibi gösterilir (D-19); bağlantı yok veya zaman aşımı `ApiNetworkError` olur ve istemcinin kendi Türkçe metni gösterilir. Ekranlar ve context'ler yalnızca bu iki sınıfı görür.

## Seçilmeyen yollar
- **Elle yazılmış tipler:** Sözleşmeden sapar, değişiklik fark edilmez.
- **AsyncStorage gibi düz depolama:** Token cihazda okunabilir olurdu.
- **Yenileme token'ı:** Sözleşmede böyle bir uç yok ve D-24'e göre yeni uç eklenmez; MVP için süre dolunca yeniden giriş kabul edildi.
- **Ekranların API'yi doğrudan çağırması:** Hata ve oturum yönetimi dağılırdı.

## Sonuçlar
- Sözleşme değişince `npm run generate:api` çalıştırılır. `generate:api:check` betiği, üretilen dosyanın güncel olup olmadığını denetler, ama henüz CI'da çağrılmıyor; bu bir iyileştirme adayıdır.
- Çıkış yapmak sunucudaki token'ı geçersiz kılmaz; token süresi dolana kadar (24 saat) geçerli kalır.
- `mockApi` ve yenileme hesabının mobildeki kopyası (`domain/renewal.ts`, yalnızca mock, kalan gün ve tarih doğrulaması için) üretim paketinde durur; kural değişirse iki tarafın ayrışma riski vardır.
- Mobil testleri Jest ve Testing Library ile yazılır (ADR-005).

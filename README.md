# Parti Avcıları

Parti düzenleyen tek kişinin (organizatörün) telefonunda kullandığı uygulama: davet, liste, alışveriş, kapı ve masraf tek yerde.
Mağazadan kurulmaz; linkten açılır, ana ekrana eklenir, internetsiz de çalışır.

Yayın adresi: <https://ataberktargantr-maker.github.io/parti-avcilari/>

## Ne yapar?

| Sekme | İçinde |
| --- | --- |
| Parti | Sıradaki iş, parti bilgileri, son cevap günü, davetiye görseli, davet linki, hazır mesajlar |
| Liste | Davetliler, +1, WhatsApp listesini yapıştırma, kontenjan ve yedek sırası |
| Alışveriş | Kişi sayısına ve süreye göre miktarlar, kim ne getiriyor, yemek notları |
| Gece | Kapı listesi, program, hediye çekilişi, takımlar, şarkı istekleri, dönüş planı |
| Masraf | Kim ne ödedi, pay hesabı, banka bildirimi yapıştırma, borç dökümü, sırayla hatırlatma |

Kayıtlar telefonda durur. Ayarlar'dan giriş yapılırsa telefon ve bilgisayar arasında eşitlenir.

## Telefona kurma

- **Android (Chrome):** linki aç → Ayarlar → **Ana ekrana ekle**.
- **iPhone (Safari):** linki aç → Paylaş → **Ana Ekrana Ekle**. Ana ekrandaki uygulamada Google penceresi açılmazsa e-posta ve şifreyle gir.

## Eşitleme kurulumu (bir kez)

Parti Avcıları'nın kendi Firebase projesi vardır; başka uygulamayla ortak değildir. Ücretsiz katman (Spark) yeter.
Hepsi [Firebase konsolunda](https://console.firebase.google.com) yapılır:

1. **Create a project** → ad: `parti-avcilari` → Google Analytics kapalı.
2. **Authentication** → Get started → Sign-in method: **Google** ve **Email/Password** açılır.
3. **Authentication** → Settings → **Authorized domains** → Add domain → `ataberktargantr-maker.github.io`.
4. **Firestore Database** → Create database → konum `eur3 (Europe)` → **production mode**. Konum sonradan değişmez.
5. **Firestore Database** → Rules → [`firestore.rules`](firestore.rules) dosyasının tamamı yapıştırılır → **Publish**.
6. **Project settings** → Your apps → Web (`</>`) → uygulama kaydedilir. Çıkan `firebaseConfig` değerleri `src/ayar-firebase.js`'e yazılır; gizli değildir.

Kural yayınlanmadan giriş yapılırsa uygulama "Firebase izin vermedi" der; kayıtlar cihazda kalır, kural yayınlanınca **Şimdi eşitle** yeter.

## Geliştirme

```
npm ci
npm run dev      # yerel sunucu
npm run check    # lint + birim testleri + derleme
npx playwright install chromium
npm run e2e      # 360 px uçtan uca testler
npm run emu      # izin kuralı ve iki tarayıcıyla eşitleme, Firebase emülatörü (Java 21 ister)
```

`main`'e birleşen her değişiklik testlerden geçerse GitHub Pages'te yayınlanır (`.github/workflows/ci.yml`).
İlk seferde depoda **Settings → Pages → Source: GitHub Actions** seçilir.

Yazı tipi: Figtree (SIL Open Font License, `public/fonts/OFL.txt`).

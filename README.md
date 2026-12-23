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

Predators · Organizatör'ün Firebase projesi (`halisaha-684bc`) ortak kullanılır; parti kayıtları ayrı durur: `users/{hesap}/parti/…`.
Predators'ta Google girişi çalışıyorsa o projede giriş yöntemi zaten açıktır. Eksik olan iki şey: yayın adresi ve izin kuralı.

**Yayın adresi:** Firebase konsolu → Authentication → Settings → **Authorized domains** → **Add domain** → `ataberktargantr-maker.github.io`.
Eklenmeden Google penceresi açılmaz.

**İzin kuralı:** aşağıda.

Bir Firebase projesinin tek bir kural dosyası olur. Asıl dosya `halisaha` deposundaki `firestore.rules`'dur; buraya kopyası konmaz.
Oraya, `match /pub/{id}` bloğundan önce şu blok eklenir:

```
// Parti Avcıları: her parti ve ayarlar ayrı belge. Yalnız hesabın sahibi okur ve yazar.
match /users/{uid}/parti/{id} {
  allow read, delete: if request.auth != null && request.auth.uid == uid;
  allow create, update: if request.auth != null && request.auth.uid == uid
    && id.matches("^[a-z0-9]{1,24}$")
    && request.resource.data.keys().hasOnly(["upd", "data"])
    && request.resource.data.upd is int
    && request.resource.data.data is string
    && request.resource.data.data.size() <= 900000;
}
```

Sonra Firebase konsolu → Firestore Database → **Kurallar** → dosyanın **tamamını** yapıştır → **Yayınla**.
Yalnız bu bloğu yapıştırırsan Predators'ın eşitlemesi durur.

Kural eklenmeden giriş yapılırsa uygulama "Firebase izin vermedi" der; kayıtlar cihazda kalır, kural yayınlanınca **Şimdi eşitle** yeter.

## Geliştirme

```
npm ci
npm run dev      # yerel sunucu
npm run check    # lint + birim testleri + derleme
npx playwright install chromium
npm run e2e      # 360 px uçtan uca testler
```

`main`'e birleşen her değişiklik testlerden geçerse GitHub Pages'te yayınlanır (`.github/workflows/ci.yml`).
İlk seferde depoda **Settings → Pages → Source: GitHub Actions** seçilir.

Yazı tipi: Figtree (SIL Open Font License, `public/fonts/OFL.txt`).

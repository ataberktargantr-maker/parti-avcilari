# Parti Avcıları – proje notları

## Bu proje ne?
Parti düzenleyen tek kişinin (organizatör) telefonunda kullandığı PWA. Misafirler uygulamaya girmez; mesajlar WhatsApp'tan gider, cevapları organizatör işler (yapıştırarak ya da dokunarak). Uygulamanın tek amacı bu işi kısaltmak. Kardeş proje: Predators · Organizatör (`ataberksertbastr-tr34/halisaha`); Firebase projesi, izin kuralı ve yayın adresi ortak değildir.

## Değişmez kurallar
- Arayüz Türkçe. Türkçe karakter, büyük/küçük harf ve sıralama doğru olmalı (`toLocaleLowerCase('tr')`, `localeCompare(…, 'tr')`).
- Önce mobil: 360 px'te kusursuz, tek elle kullanım, dokunma alanları en az 44 px, girdi yazısı en az 16 px.
- Görünüm "B · konfeti": pembe-mor geçiş (`#D63B55` → `#B9459B` → `#7B4CE8`), krem zemin `#FFF8F1`, sarı `#FFD23F` ve turkuaz `#3ED6D6` konfeti, Figtree. Konfeti süs değildir: her parça bir davetli (gelen renkli, belki çerçeve, cevapsız nokta). Predators renkleri ve arması burada kullanılmaz. Pembe üstündeki beyaz yazının karşıtlığı en az 4,5.
- Veri uyumluluğu: eski kayıtlar ve yedekler (`{pa:1}` ve önceki sürümün `{zil:1}` yedekleri) her zaman eksiksiz yüklenir. Yeni alan eklenirse eski kayıtta yokmuş gibi de çalışmalı; bunun testi yazılır.
- Masraf varsayılan olarak yalnız gelenlere bölünür (`kime: 'gelen'`).
- Yerel öncelikli: internetsiz tam çalışır, hiçbir ekran bulutu beklemez.
- Kişisel veri (isim, telefon, IBAN, yedek) depoya girmez. Testlerde uydurma isim kullanılır. Davet linkinde telefon, IBAN ve borç bulunmaz.
- Buluttan, linkten ya da yapıştırılan metinden gelen her şey ekrana `esc()` ile basılır.
- Ücretli sunucu yok. Yayın GitHub Pages, eşitleme Firebase'in ücretsiz katmanı.
- Organizatör kod yazmaz ve bilgisayarına bir şey kurmaz; test, derleme ve yayın GitHub Actions'ta olur.

## Kod haritası (`src/`, çerçevesiz ES modülleri + Vite)
| Dosya | İş |
| --- | --- |
| `veri.js` | Tek durum `S`, cihazdaki kayıt (`localStorage` → `pa1`), `kaydet()` |
| `parti.js` | Parti türleri, kontenjan/yedek, masraf (`hesap`), alışveriş miktarı, liste ve banka metni okuma. Ekrana dokunmaz |
| `mesaj.js` | Mesaj şablonları (`MSJ`, `doldur`), takvim/harita/WhatsApp linkleri, davet linki |
| `cizim.js` | Sıradaki iş, sekmeler (`EK`), Gece alt sekmeleri (`GECE`) |
| `konfeti.js` | Üst bant, konfeti resmi, davetiye görseli |
| `pencere.js` | Alttan açılan pencereler; `A` düğme eylemleri (`data-a`), `F` formlar (`data-f`), misafirin gördüğü davet sayfası |
| `esitle.js` | Eşitleme motoru: çek → birleştir → gönder, çakışmada yeniden |
| `birlestir.js` | Üç yönlü birleştirme (temel, yerel, uzak) |
| `firestore.js` | Firestore REST istemcisi, ön koşullu yazma |
| `giris.js`, `oturum.js` | Firebase girişi (gerekince yüklenir) ve Ayarlar'daki eşitleme bölümü |
| `platform.js` | Dosya kaydetme/paylaşma, tema, ana ekrana kurulum |
| `sw.js` | Çevrimdışı çalışma; dosya listesini `vite.config.js` doldurur |

Kısa alan adları: davetli `st` yes/maybe/no/none, `plus` yanındaki, `at` cevap saati, `arr` kapıdan giriş, `pay` auto/evet/hayir, `pays` ödemeler; ürün `q` miktar, `b` birim, `by` getiren, `k` hesaplanan ürün türü; masraf `a` tutar, `by` ödeyen, `kim` herkes/icen; parti `lcv` son cevap günü, `mode` bol/sabit, `kime` gelen/davetli, `ornek` örnek parti (eşitlenmez), silinen parti `{id, upd, deleted: true}`.

## Eşitleme
- Her parti ve ayarlar ayrı belge: `users/{uid}/parti/{kimlik}`, alanlar `upd` (tam sayı) ve `data` (JSON metni).
- Kimlikli diziler öğe öğe birleşir. Yeni bir dizi eklenirse öğelerinde `id` olmalı. Hediye çekilişi (`draw`) bölünmeden birleşir.
- Yeni alan eklenince `tests/birlestir.test.js`'e bakılır, gerekiyorsa test eklenir.
- İzin kurallarının tek kaynağı bu depodaki `firestore.rules`'dur (Parti Avcıları'nın kendi Firebase projesi). Değişince `tests/emu/kural.emu.js` güncellenir ve organizatör dosyayı konsolda yayınlar.
- Aynı alan adında başka uygulamalar da olabilir: `localStorage` anahtarları `pa`, önbellek adları `pa-` ile başlar; başka anahtara ve önbelleğe dokunulmaz.
- `firebase` sürümü sabittir: `giris.js` iki iç alan kullanır. Yükseltilirse giriş yeniden denenir.

## Testler
- `npm run check`: lint, birim testleri, derleme. `npm run e2e`: 360 px uçtan uca (Google girişi sahte, Firestore bellek içi taklit). Kurulu tarayıcı için `PW_CHROMIUM=/yol/chrome`.
- `npm run emu`: Firebase emülatörüyle izin kuralı, çakışan yazma ve iki tarayıcı arasında eşitleme (`tests/emu`, `e2e-emu`). Uygulamanın istekleri emülatöre yönlendirilir; Java 21 ister.
- Gerçek Google girişini hiçbir test denemez; telefonda denenir.
- Konsola hata düşerse uçtan uca test başarısız olur.

## Çalışma şekli
- Organizatörle Türkçe ve kısa konuş, teknik ayrıntıyı sorulmadıkça anlatma.
- Küçük kararlarda durma: makul varsayımı yap, PR açıklamasında yaz. Görünümü, veriyi ya da masraf hesabını değiştiren kararlarda önce sor.
- Her iş ayrı dal ve tek PR. PR açıklaması Türkçe: ne değişti, nasıl denendi, organizatörün yapacağı adımlar.
- PR'dan önce `npm run check` ve `npm run e2e`, eşitlemeye ya da girişe dokunan işte `npm run emu` da geçmeli. Görünümü değiştiren işte 360 px ekran görüntüsüne bakılır (açık ve koyu tema).

/* Ayarlar'daki eşitleme bölümü: giriş, çıkış, durum. Firebase yalnız burada gerekince yüklenir. */
import { $, esc } from './yardimci.js';
import { ciz } from './cizim.js';
import { bagla, coz, durum, esitle, eskiHesap, hesabiUnut, kipDinle } from './esitle.js';
import { ac, f, kapat, toast } from './pencere.js';
import { AYAR_ILK, S, canli, yerel } from './veri.js';
import { firestoreDepo } from './firestore.js';
import { FIREBASE } from './ayar-firebase.js';

const BAYRAK = 'pa-oturum';
const bayrak = (v) => {
  try {
    if (v === undefined) return !!localStorage.getItem(BAYRAK);
    if (v) localStorage.setItem(BAYRAK, '1');
    else localStorage.removeItem(BAYRAK);
  } catch {
    /* depolama kapalı */
  }
  return false;
};
let G = null,
  kisi_ = null,
  google_ = 'yok',
  cizBekler = false;
const HATA = {
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': '',
  'auth/user-cancelled': '',
  'auth/popup-blocked': 'Google penceresi açılamadı. E-postayla girmeyi dene.',
  'auth/operation-not-supported-in-this-environment': 'Google penceresi burada açılmıyor. E-postayla girmeyi dene.',
  'auth/web-storage-unsupported': 'Tarayıcı kayda izin vermiyor. Gizli sekmede olabilirsin.',
  'auth/network-request-failed': 'İnternet bağlantısı yok.',
  'auth/internal-error': "Google'a bağlanılamadı. İnternetini kontrol edip yeniden dene.",
  'auth/invalid-credential': 'E-posta ya da şifre yanlış.',
  'auth/wrong-password': 'E-posta ya da şifre yanlış.',
  'auth/user-not-found': 'E-posta ya da şifre yanlış.',
  'auth/invalid-email': 'E-posta adresini kontrol et.',
  'auth/missing-email': 'E-posta adresini yaz.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/missing-password': 'Şifreyi yaz.',
  'auth/email-already-in-use': 'Bu e-postanın hesabı var. "Gir" ile dene ya da şifreni sıfırla.',
  'auth/too-many-requests': 'Çok fazla deneme oldu. Biraz bekleyip yeniden dene.',
  'auth/unauthorized-domain': 'Bu adres Firebase\'de yetkili değil (README, "Eşitleme kurulumu").',
  'auth/operation-not-allowed': "Bu giriş yöntemi Firebase'de kapalı.",
};
const hataYaz = (e) => HATA[e?.code] ?? 'Giriş tamamlanamadı. Yeniden dene.';

/* Eşitlemeden gelen değişiklik, açık pencere ya da yazılan bir alan varsa pencere kapanınca çizilir. */
function guvenliCiz() {
  if ($('#sheet').open || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
    cizBekler = true;
    return;
  }
  cizBekler = false;
  ciz();
}
const yenile = () => {
  const e = $('#es');
  if (e) e.innerHTML = icerik();
  $('#top')?.classList.toggle('uyari', durum.k === 'oturum' || durum.k === 'kural');
};
/* Google düğmesi hazır olunca yalnız kendisi yenilenir: e-posta formunda yazılanlar silinmesin. */
const googleDugme = () => {
  const d = google_ === 'hazir';
  return `<button class="b p" data-a="googleGir" ${d ? '' : 'disabled'}>${d ? 'Google ile gir' : google_ === 'yukleniyor' ? 'Google hazırlanıyor…' : "Google'a bağlanılamadı"}</button>${google_ === 'hata' ? '<button class="b" data-a="googleTekrar">Yeniden dene</button>' : ''}`;
};
const googleYenile = () => {
  const e = $('#gg');
  if (e) e.innerHTML = googleDugme();
};
const DURUM = {
  calisiyor: () => 'Eşitleniyor…',
  tamam: () => `Eşitlendi, ${new Date(durum.son).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`,
  bekliyor: () => 'Şu an bağlanılamıyor. Değişiklikler bu cihazda duruyor, bağlantı gelince gönderilecek.',
  oturum: () => 'Oturum kapanmış. Çıkış yapıp yeniden gir.',
  kural: () => 'Firebase izin vermedi. Parti Avcıları\'nın izin kuralı eklenmemiş olabilir (README, "Eşitleme kurulumu").',
  kapali: () => 'Bağlanıyor…',
};
function icerik() {
  if (kisi_)
    return `<h3>Eşitleme</h3><p>${esc(kisi_.email || kisi_.ad)}</p><p class="mute" role="status">${esc(DURUM[durum.k]())}</p><div class="act" style="margin-top:12px"><button class="b" data-a="esSimdi" ${durum.k === 'calisiyor' ? 'disabled' : ''}>Şimdi eşitle</button><button class="b" data-a="cikisSor">Çıkış yap</button></div>`;
  return `<h3>Telefon ve bilgisayar arasında eşitle</h3><p class="mute">Giriş yapmazsan kayıtlar yalnız bu cihazda durur.</p><div class="act" id="gg" style="margin-top:12px">${googleDugme()}</div>
  <details><summary>E-posta ve şifreyle gir</summary><form data-f="eposta">${f('E-posta', 'e', '', 'type="email" autocomplete="email" required')}${f('Şifre', 's', '', 'type="password" autocomplete="current-password" minlength="6" required')}<div class="act"><button type="button" class="b" data-a="hesapAc">Hesap aç</button><button class="b p">Gir</button></div><button type="button" class="b t s" data-a="sifreUnuttum">Şifremi unuttum</button></form></details>`;
}
function esitlemeBolumu() {
  if (!kisi_ && google_ !== 'hazir' && google_ !== 'yukleniyor') hazirla();
  return `<section id="es">${icerik()}</section>`;
}

async function yukle_() {
  if (!G) {
    const m = await import('./giris.js');
    m.basla(kullanici);
    G = m;
  }
  return G;
}
async function hazirla() {
  google_ = 'yukleniyor';
  try {
    const g = await yukle_();
    google_ = (await g.googleHazirla()) ? 'hazir' : 'hata';
  } catch {
    google_ = 'hata';
  }
  googleYenile();
}
function kullanici(u) {
  const once = kisi_?.uid;
  kisi_ = u;
  bayrak(!!u);
  if (!u) {
    if (!once) return;
    coz();
    return yenile();
  }
  if (once === u.uid) return yenile();
  const eski = eskiHesap();
  if (eski && eski !== u.uid && canli().some((p) => !p.ornek)) return baskaHesap(u);
  baglan_(u);
  yenile();
}
const baglan_ = (u) =>
  bagla(firestoreDepo({ projectId: FIREBASE.projectId, uid: u.uid, belirtec: G.belirtec }), u.uid, { ciz: guvenliCiz, haber: yenile });
/* Cihazda başka hesabın partileri varken yeni hesaba sessizce karıştırma. */
function baskaHesap(u) {
  ac(
    'Bu cihazda başka bir hesabın partileri var',
    `<p>${esc(u.email)} hesabına geçiyorsun. Cihazdaki partiler ne olsun?</p><div class="act"><button class="b" data-a="hesapDegis" data-v="sil">Cihazdan sil</button><button class="b p" data-a="hesapDegis" data-v="ekle">Bu hesaba ekle</button></div><button class="b t" data-a="cikisYap">Vazgeç, çıkış yap</button>`,
  );
}
function cihaziBosalt() {
  hesabiUnut();
  S.parties = [];
  S.settings = structuredClone(AYAR_ILK);
  S.dirty = [];
  S.cur = '';
  S.tab = 'parti';
  yerel();
}
async function giris(is) {
  try {
    const g = await yukle_();
    await is(g);
    if (kisi_ && $('#es')) toast('Giriş yapıldı');
  } catch (e) {
    const m = hataYaz(e);
    if (m) toast(m);
  }
}

const oturumEylem = {
  googleGir() {
    giris((g) => g.google());
  },
  googleTekrar() {
    hazirla();
    googleYenile();
  },
  esSimdi() {
    esitle();
  },
  hesapAc(d, el) {
    const x = el.form;
    if (!x.reportValidity()) return;
    giris((g) => g.hesapAc(x.e.value, x.s.value));
  },
  async sifreUnuttum(d, el) {
    const e = el.form.e;
    if (!e.value || !e.checkValidity()) {
      e.focus();
      return toast('Önce e-posta adresini yaz');
    }
    try {
      await (await yukle_()).sifreSifirla(e.value);
      toast('Şifre sıfırlama e-postası gönderildi');
    } catch (x) {
      toast(hataYaz(x));
    }
  },
  cikisSor() {
    ac(
      'Çıkış yapılsın mı?',
      `<p>${S.dirty.length ? 'Henüz gönderilmemiş değişiklikler var. Cihazdan silersen kaybolur.' : 'Partilerin hesabında duruyor, yeniden girince geri gelir.'}</p><div class="act"><button class="b" data-a="cikisYap" data-v="sil">Çık ve cihazdan sil</button><button class="b p" data-a="cikisYap">Çık, cihazda kalsın</button></div>`,
    );
  },
  async cikisYap(d) {
    kapat();
    try {
      await (await yukle_()).cikis();
    } catch (e) {
      return toast(hataYaz(e));
    }
    coz();
    if (d?.v === 'sil') cihaziBosalt();
    ciz();
    toast('Çıkış yapıldı');
  },
  hesapDegis(d) {
    const u = kisi_;
    kapat();
    if (!u) return;
    if (d.v === 'sil') {
      cihaziBosalt();
      ciz();
    }
    baglan_(u);
  },
};
const oturumForm = {
  eposta(d) {
    giris((g) => g.eposta(d.e, d.s));
  },
};
function oturumBaslat() {
  kipDinle();
  $('#sheet').addEventListener('close', () => {
    if (cizBekler) guvenliCiz();
  });
  if (bayrak()) yukle_().catch(() => {});
}

export { esitlemeBolumu, oturumBaslat, oturumEylem, oturumForm };

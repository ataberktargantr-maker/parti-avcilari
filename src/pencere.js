/* ---------- pencereler ---------- */
import { ik } from './ikon.js';
import { $, esc, gun, iso, karis, norm, para, tarih, tl, uid } from './yardimci.js';
import { S, byId, canli, cur, kaydet, yakin, yerel } from './veri.js';
import { ciz, isler, kalan, turler } from './cizim.js';
import { KAT, ad, bankaOku, bas2, ben, durumYaz, eslesen, gelen, hesap, kisi, listeOku, miktar, saat, sayi, yeniParti } from './parti.js';
import { MSJ, RIDE, davetLink, doldur, harita, takvim, un64, wa } from './mesaj.js';
import { ornekParti } from './ornek.js';
import { SK } from './konfeti.js';
import { dosya, kur, temaBolumu } from './platform.js';
import { esitlemeBolumu } from './oturum.js';

const X = ik('<path d="M6 6l12 12M18 6L6 18"/>', 20);
function ac(t, h) {
  const d = $('#sheet');
  $('#shb').innerHTML =
    `<div class="sht"><h2 id="sht">${esc(t)}</h2><button class="x" data-a="kapat" aria-label="Kapat">${X}</button></div>${h}`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
const kapat = () => $('#sheet').open && $('#sheet').close();
let tT;
function toast(m, geri) {
  clearTimeout(tT);
  const d = $('#toast');
  ($('#sheet').open ? $('#sheet') : document.body).append(d);
  d.innerHTML = `<div class="toast"><span>${esc(m)}</span>${geri ? '<button>Geri al</button>' : ''}</div>`;
  if (geri)
    d.querySelector('button').onclick = () => {
      d.innerHTML = '';
      geri();
    };
  tT = setTimeout(() => (d.innerHTML = ''), 6000);
}
const f = (l, n, v = '', o = '') => `<label class="f">${l}<input class="in" name="${n}" value="${esc(v)}" ${o}></label>`;
const sel = (l, n, v, O) =>
  `<label class="f">${l}<select class="in" name="${n}">${O.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const tg = (l, n, v, s = '') =>
  `<label class="tg"><input type="checkbox" name="${n}" ${v ? 'checked' : ''}><span>${l}${s ? `<small>${s}</small>` : ''}</span></label>`;
const kaydetB = (s, t = 'Kaydet') => `<div class="act">${s || ''}<button class="b p">${t}</button></div>`;
const kimler = (p) => p.guests.filter((g) => g.st !== 'no').map((g) => [g.id, g.name + (g.me ? ' (sen)' : '')]);
const onay = (t, m, b, fn) => {
  ac(
    t,
    `<p>${esc(m)}</p><div class="act"><button class="b" data-a="kapat">Vazgeç</button><button class="b p" data-a="onay">${b}</button></div>`,
  );
  A.onay = () => {
    kapat();
    fn();
  };
};
/* Partiyi değiştirir, kaydeder, çizer; mesaj verilirse "Geri al" sunar. */
function degis(fn, msg) {
  const p = cur();
  if (!p) return;
  const once = JSON.stringify(p);
  fn(p);
  kaydet(p);
  ciz();
  if (msg)
    toast(msg, () => {
      const i = S.parties.findIndex((x) => x.id === p.id),
        u = S.parties[i].upd;
      S.parties[i] = JSON.parse(once);
      S.parties[i].upd = u;
      kaydet(S.parties[i]);
      ciz();
    });
}
async function kopya(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch {
    const a = $('#sheet textarea');
    if (a) {
      a.select();
      try {
        return document.execCommand('copy');
      } catch {}
    }
    return false;
  }
}
let acik = {},
  oku_ = [];
function msjAc(k, g) {
  const p = cur(),
    r = g && hesap(p).bor.find((r) => r.g.id === g.id),
    t = doldur(k, p, g ? { isim: g.name.split(' ')[0], borc: tl(r?.net || 0) } : {});
  acik = { k, g };
  const ib = ['borc', 'kisi'].includes(k) && !S.settings.iban;
  ac(
    g ? g.name : MSJ[k][0],
    `${ib ? '<p class="note">IBAN girilmemiş, mesajda görünmüyor. <button class="b t s" data-a="ayar">Ayarlardan ekle</button></p>' : ''}<textarea class="in" id="mt" rows="13" aria-label="Mesaj metni">${esc(t)}</textarea><p class="mute small gap">Göndermeden önce metni burada değiştirebilirsin.</p><div class="act"><button class="b" data-a="kopyala">Kopyala</button><a class="b p" id="mw" data-a="waGit" target="_blank" rel="noopener" href="${esc(wa(t, g?.phone))}">WhatsApp'ta aç</a></div>${g ? `<div class="act"><button class="b w" data-a="sonraki">Sıradaki kişi</button></div>` : ''}`,
  );
}
function gonderildi() {
  const { k, g } = acik;
  if (k && !g) {
    const p = cur();
    p.sent[k] = Date.now();
    kaydet(p);
    ciz();
  }
}
function partiForm(p) {
  ac(
    'Parti bilgileri',
    `<form data-f="parti">${f('Partinin adı', 'title', p.title, 'required maxlength="60"')}${S.settings.name || p.ornek ? '' : f('Senin adın <small>listede ve davette görünür</small>', 'ben', '', 'maxlength="50" autocomplete="name"')}<div class="c2">${f('Tarih', 'date', p.date, 'type="date" required')}${f('Kontenjan <small>boş: sınırsız</small>', 'cap', p.cap || '', 'inputmode="numeric"')}${f('Başlangıç', 'time', p.time, 'type="time" required')}${f('Bitiş', 'end', p.end, 'type="time"')}</div>${f('Son cevap günü <small>davette ve hatırlatmada yazar</small>', 'lcv', p.lcv || '', 'type="date"')}${f('Yer <small>mekân ya da semt</small>', 'place', p.place, 'placeholder="Bizim ev, Moda"')}${f('Açık adres', 'addr', p.addr)}${tg('Adresi davete koyma', 'later', p.later, 'Davette yalnız yer yazar, adres son bilgilerle gider.')}${f('Kıyafet ya da tema', 'dress', p.dress)}${f('Davete eklenecek not', 'note', p.note)}${sel(
      'Yemek',
      'food',
      p.food,
      [
        ['atistir', 'Atıştırmalık'],
        ['yemek', 'Pizza, sipariş'],
        ['mangal', 'Mangal'],
        ['yok', 'Yemek yok'],
      ],
    )}${tg('İçki var', 'alcohol', p.alcohol, 'Miktar ve pay hesabında içenler ayrı tutulur.')}${tg('Evde yapılıyor', 'home', p.home, 'Komşu mesajı ve ev ricaları eklenir.')}${kaydetB('<button type="button" class="b d" data-a="partiSil">Partiyi sil</button>')}</form>`,
  );
}
const A = {
  kapat,
  tab(d) {
    S.tab = d.v;
    kapat();
    ciz();
    scrollTo(0, 0);
  },
  sub(d) {
    S.tab = 'gece';
    S.sub = d.v;
    ciz();
  },
  fil(d) {
    const y = S.tab !== 'liste';
    S.tab = 'liste';
    S.fil = d.v;
    ciz();
    if (y) scrollTo(0, 0);
  },
  partiler() {
    const L = canli(),
      b = iso(new Date());
    if (!L.length) return;
    ac(
      'Partiler',
      `<ul class="ls">${[...L.filter((p) => p.date >= b), ...L.filter((p) => p.date < b).reverse()].map((p) => `<li><button class="g" data-a="gec" data-v="${p.id}"><b>${esc(p.title)}</b><small>${esc(tarih(p.date))} · ${kalan(p)}</small></button>${p.id === S.cur ? '<span class="tag">açık</span>' : ''}</li>`).join('')}</ul><div class="act"><button class="b" data-a="tekrar">Aynı ekiple yeni parti</button><button class="b p" data-a="yeni">Yeni parti</button></div>`,
    );
  },
  gec(d) {
    S.cur = d.v;
    S.tab = 'parti';
    S.takim = null;
    S.secilen = '';
    yerel();
    kapat();
    ciz();
    scrollTo(0, 0);
  },
  yeni() {
    ac('Ne kutluyoruz?', turler());
  },
  kur(d) {
    const p = yeniParti(d.v);
    S.parties.push(p);
    S.cur = p.id;
    S.tab = 'parti';
    kaydet(p);
    ciz();
    partiForm(p);
  },
  tekrar() {
    const e = cur(),
      p = yeniParti(e.type);
    p.title = e.title;
    Object.assign(p, { place: e.place, addr: e.addr, later: e.later, cap: e.cap, home: e.home, alcohol: e.alcohol, food: e.food });
    e.guests.filter((g) => !g.me).forEach((g) => p.guests.push(kisi(g.name, { phone: g.phone, drink: g.drink, diet: g.diet })));
    S.parties.push(p);
    S.cur = p.id;
    S.tab = 'parti';
    kaydet(p);
    ciz();
    partiForm(p);
  },
  ornek() {
    const p = ornekParti();
    S.parties.push(p);
    S.cur = p.id;
    kaydet(p);
    ciz();
    scrollTo(0, 0);
  },
  partiDuzen() {
    partiForm(cur());
  },
  partiSil() {
    const p = cur();
    onay('Parti silinsin mi?', `${p.title}: liste, alışveriş ve ödeme kayıtları da silinir.`, 'Sil', () => {
      const i = S.parties.indexOf(byId(p.id)),
        yd = JSON.stringify(p);
      S.parties[i] = { id: p.id, upd: p.upd, deleted: true };
      S.cur = yakin()?.id || '';
      S.tab = 'parti';
      kaydet(S.parties[i]);
      ciz();
      toast('Parti silindi', () => {
        const k = JSON.parse(yd);
        k.upd = S.parties[i].upd;
        S.parties[i] = k;
        S.cur = k.id;
        kaydet(k);
        ciz();
      });
    });
  },
  isBitti(d) {
    const x = isler(cur()).find((x) => x.k === d.v);
    if (x.d && !cur().done[d.v]) return toast('Bu iş kayıtlara göre bitmiş görünüyor');
    degis((p) => {
      if (p.done[d.v]) delete p.done[d.v];
      else p.done[d.v] = true;
    });
  },
  msj(d) {
    msjAc(d.v);
  },
  async kopyala(d, el) {
    const ok = await kopya($('#mt').value);
    el.textContent = ok ? 'Kopyalandı' : 'Metni seçip kopyala';
    if (ok) gonderildi();
  },
  waGit() {
    $('#mw').href = wa($('#mt').value, acik.g?.phone);
    gonderildi();
  },
  sirala() {
    const b = hesap(cur()).bor;
    if (b.length) msjAc('kisi', b[0].g);
  },
  sonraki() {
    const b = hesap(cur()).bor,
      i = b.findIndex((r) => r.g.id === acik.g.id);
    if (i + 1 < b.length) msjAc('kisi', b[i + 1].g);
    else {
      kapat();
      toast('Listedeki herkese bakıldı');
    }
  },
  /* liste */
  st(d) {
    degis((p) => {
      const g = p.guests.find((g) => g.id === d.v);
      durumYaz(g, g.st === d.s ? 'none' : d.s);
    });
  },
  ekleSheet(d) {
    const p = cur(),
      var_ = new Set(p.guests.map((g) => norm(g.name))),
      es = new Map();
    canli()
      .filter((x) => x.id !== p.id && !x.ornek)
      .forEach((x) =>
        x.guests.forEach((g) => {
          if (!g.me && !var_.has(norm(g.name))) es.set(norm(g.name), g);
        }),
      );
    const k = d?.v === 'kapi';
    ac(
      k ? 'Kapıya gelen' : 'Davetli ekle',
      `<form data-f="ekle" data-k="${k ? 1 : ''}"><label class="f">İsimler <small>${k ? '' : 'her satıra bir kişi'}</small><textarea class="in" name="t" rows="5" required placeholder="Elif Kaya&#10;Mert +1"></textarea></label>${kaydetB('', k ? 'Ekle ve içeri al' : 'Ekle')}</form>${
        es.size && !k
          ? `<h3 style="margin:24px 0 8px">Önceki partilerden</h3><form data-f="eskiler">${[...es.values()]
              .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
              .map((g) => tg(esc(g.name), 'g', false).replace('name="g"', `name="g" value="${esc(g.name)}"`))
              .join('')}${kaydetB('', 'Seçilenleri ekle')}</form>`
          : ''
      }`,
    );
  },
  yapistir() {
    ac(
      'Listeyi yapıştır',
      `<form data-f="yapistir"><p class="mute">WhatsApp'taki numaralı listeyi ya da gelen cevap mesajlarını kopyalayıp buraya yapıştır. "+1", "gelemiyorum", "belki" gibi ifadeler anlaşılır.</p><textarea class="in gap" name="t" rows="9" required aria-label="Liste" placeholder="1- Elif&#10;2- Mert +1&#10;3- Can (belki)"></textarea>${kaydetB('', 'Oku')}</form>`,
    );
  },
  isle() {
    const a = oku_;
    kapat();
    degis((p) => {
      let z = Date.now();
      a.forEach((o) => {
        let g = eslesen(p, o.name);
        if (!g) {
          g = kisi(o.name);
          p.guests.push(g);
        }
        if (g.st !== o.st) {
          durumYaz(g, o.st);
          if (o.st === 'yes') g.at = z++;
        }
        if (o.st === 'yes' || o.plus) g.plus = o.plus || 0;
        if (o.drink !== undefined) g.drink = o.drink;
        if (o.diet) g.diet = o.diet;
        (o.bring || []).forEach((b) => {
          const i = p.items.find((i) => norm(i.n) === norm(b) && !i.by);
          if (i) i.by = g.id;
        });
      });
    }, `${a.length} kişi işlendi`);
  },
  kisi(d) {
    const p = cur(),
      g = p.guests.find((g) => g.id === d.v);
    ac(
      g.name,
      `<form data-f="kisi" data-id="${g.id}">${f('Ad', 'name', g.name, 'required maxlength="50"')}<div class="c2">${f('Yanında gelen', 'plus', g.plus || '', 'inputmode="numeric" placeholder="0"')}${f('Telefon', 'phone', g.phone, 'type="tel" placeholder="05.."')}</div>${f('Alerji ya da yemek notu', 'diet', g.diet, 'placeholder="fıstık alerjisi, vejetaryen"')}${p.alcohol ? tg('İçki içiyor', 'drink', g.drink, 'Kapalıysa içki masrafına girmez.') : ''}${sel(
        'Masraf payı',
        'pay',
        g.pay,
        [
          ['auto', 'Geliyorsa öder'],
          ['evet', 'Gelmese de öder (geç iptal)'],
          ['hayir', 'Ödemez (doğum günü sahibi gibi)'],
        ],
      )}${kaydetB(g.me ? '' : `<button type="button" class="b d" data-a="kisiSil" data-v="${g.id}">Listeden sil</button>`)}</form>`,
    );
  },
  kisiSil(d) {
    kapat();
    degis((p) => {
      p.guests = p.guests.filter((g) => g.id !== d.v);
      p.items.forEach((i) => {
        if (i.by === d.v) i.by = '';
      });
    }, 'Davetli silindi');
  },
  /* alışveriş */
  hesapSheet() {
    const p = cur(),
      G = gelen(p),
      n = sayi(p),
      kb = n.var + Math.round(n.belki / 2);
    ac(
      'Miktarları hesapla',
      `<form data-f="hesapla"><div class="c2">${f('Kişi', 'n', kb, 'inputmode="numeric" required')}${p.alcohol ? f('İçki içen', 'd', Math.min(kb, bas2(G.filter((g) => g.drink)) + Math.round(bas2(p.guests.filter((g) => g.st === 'maybe' && g.drink)) / 2)), 'inputmode="numeric"') : ''}${f('Süre (saat)', 'h', saat(p), 'inputmode="numeric" required')}</div><p class="mute gap">${n.var} gelen${n.belki ? ` ve ${n.belki} belkinin yarısı` : ''} sayıldı. Miktarlar genel bir tahmin: ${p.alcohol ? 'içene saat başı bir içki, ' : ''}kişi başı yarım kilo buz, 0,8 litre su. Grubunu sen daha iyi bilirsin, listede düzelt.</p>${p.items.length ? '<p class="mute gap">Aldıkların ve elle değiştirdiklerin aynı kalır.</p>' : ''}${kaydetB('', 'Listeyi oluştur')}</form>`,
    );
  },
  urun(d) {
    const p = cur(),
      i = p.items.find((i) => i.id === d.v) || { n: '', q: '', b: '', cat: 'yemek', by: '', price: 0 };
    ac(
      d.v ? i.n : 'Ürün ekle',
      `<form data-f="urun" data-id="${d.v || ''}">${f('Ürün', 'n', i.n, 'required maxlength="60"')}<div class="c2">${f('Miktar', 'q', i.q ? String(i.q).replace('.', ',') : '', 'inputmode="decimal"')}${f('Birim', 'b', i.b, 'placeholder="adet, kg, şişe"')}</div>${sel('Bölüm', 'cat', i.cat, Object.entries(KAT))}${sel('Kim getiriyor?', 'by', i.by, [['', 'Belli değil, ben alacağım'], ...kimler(p).filter(([k]) => k !== ben(p).id)])}${f('Ödenen tutar <small>girersen masrafa eklenir</small>', 'price', i.price ? String(i.price).replace('.', ',') : '', 'inputmode="decimal" placeholder="0 ₺"')}${kaydetB(d.v ? `<button type="button" class="b d" data-a="urunSil" data-v="${d.v}">Sil</button>` : '')}</form>`,
    );
  },
  urunSil(d) {
    kapat();
    degis((p) => (p.items = p.items.filter((i) => i.id !== d.v)), 'Ürün silindi');
  },
  alindi(d) {
    degis((p) => {
      const i = p.items.find((i) => i.id === d.v);
      i.done = !i.done;
    });
  },
  /* gece */
  geldi(d) {
    degis((p) => {
      const g = p.guests.find((g) => g.id === d.v);
      g.arr = g.arr ? 0 : Date.now();
    });
  },
  progSheet(d) {
    const x = cur().prog.find((x) => x.id === d.v) || { t: cur().time, n: '' };
    ac(
      d.v ? 'Programı düzenle' : 'Programa ekle',
      `<form data-f="prog" data-id="${d.v || ''}">${f('Saat', 't', x.t, 'type="time" required')}${f('Ne olacak?', 'n', x.n, 'required maxlength="60"')}${kaydetB(d.v ? `<button type="button" class="b d" data-a="progSil" data-v="${d.v}">Sil</button>` : '')}</form>`,
    );
  },
  progSil(d) {
    kapat();
    degis((p) => (p.prog = p.prog.filter((x) => x.id !== d.v)), 'Programdan silindi');
  },
  cekilis() {
    const y = () =>
      degis((p) => {
        const k = karis(gelen(p).map((g) => g.id)),
          m = {};
        k.forEach((x, i) => (m[x] = k[(i + 1) % k.length]));
        p.draw = { m, s: {} };
      });
    if (cur().draw) onay('Yeniden çekilsin mi?', 'Şimdiki sonuçlar silinir. Bakanlar varsa haber ver.', 'Yeniden çek', y);
    else y();
  },
  cek(d) {
    const p = cur(),
      g = p.guests.find((g) => g.id === d.v);
    ac(
      g.name,
      `<div class="sec2"><p>${p.draw.s[g.id] ? `${esc(g.name)} daha önce baktı.` : `Telefonu ${esc(g.name)} alsın.`}</p><button class="b p gap" data-a="goster" data-v="${g.id}">Sonucumu göster</button></div>`,
    );
  },
  goster(d) {
    const p = cur(),
      id = p.draw.m[d.v];
    p.draw.s[d.v] = true;
    kaydet(p);
    ciz();
    ac(
      ad(p, d.v),
      `<div class="sec2"><p>Hediye alacağın kişi</p><p class="big">${esc(p.guests.find((g) => g.id === id)?.name || 'Listeden çıktı, yeniden çekin')}</p><button class="b p" data-a="kapat">Gördüm, kapat</button></div>`,
    );
  },
  takim(d) {
    const h = gelen(cur()),
      i = h.some((g) => g.arr) ? h.filter((g) => g.arr) : h,
      k = karis(i.flatMap((g) => [g.name, ...Array.from({ length: +g.plus || 0 }, (_, n) => `${g.name} +${n + 1}`)])),
      n = +d.v;
    S.takim = Array.from({ length: n }, (_, t) => k.filter((_, j) => j % n === t));
    ciz();
  },
  sec() {
    const h = gelen(cur()),
      i = h.some((g) => g.arr) ? h.filter((g) => g.arr) : h;
    S.secilen = karis(i)[0]?.name || '';
    ciz();
  },
  caldi(d) {
    degis((p) => {
      const s = p.songs.find((s) => s.id === d.v);
      s.done = !s.done;
    });
  },
  sarkiSil(d) {
    degis((p) => (p.songs = p.songs.filter((s) => s.id !== d.v)), 'Şarkı silindi');
  },
  donusSheet(d) {
    const p = cur(),
      g = p.guests.find((g) => g.id === d.v);
    ac(
      g.name + ' nasıl dönüyor?',
      `<form data-f="donus" data-id="${g.id}">${sel('Dönüş', 'ride', g.ride, Object.entries(RIDE))}${sel(
        'Kimin arabasında? <small>yolcuysa</small>',
        'with',
        g.with,
        [
          ['', 'Seç'],
          ...gelen(p)
            .filter((x) => x.ride === 'arac' && x.id !== g.id)
            .map((x) => [x.id, x.name]),
        ],
      )}${f('Boş koltuk <small>arabası varsa</small>', 'seats', g.seats || '', 'inputmode="numeric"')}${kaydetB()}</form>`,
    );
  },
  /* masraf */
  giderSheet(d) {
    const p = cur(),
      e = p.exp.find((e) => e.id === d?.v) || { n: '', a: '', by: ben(p).id, kim: 'herkes' };
    ac(
      d?.v ? 'Masrafı düzenle' : 'Masraf ekle',
      `<form data-f="gider" data-id="${d?.v || ''}">${f('Ne için?', 'n', e.n, 'required maxlength="60" placeholder="Market, pasta, ses sistemi"')}${f('Tutar', 'a', e.a ? String(e.a).replace('.', ',') : '', 'required inputmode="decimal" placeholder="0 ₺"')}${sel('Kim ödedi?', 'by', e.by, kimler(p))}${
        p.alcohol
          ? sel('Kimler arasında bölünsün?', 'kim', e.kim, [
              ['herkes', 'Herkes'],
              ['icen', 'Yalnız içenler'],
            ])
          : ''
      }${kaydetB(d?.v ? `<button type="button" class="b d" data-a="giderSil" data-v="${d.v}">Sil</button>` : '')}</form>`,
    );
  },
  giderSil(d) {
    kapat();
    degis((p) => (p.exp = p.exp.filter((e) => e.id !== d.v)), 'Masraf silindi');
  },
  bolme() {
    const p = cur();
    ac(
      'Bölüşme ayarı',
      `<form data-f="bolme">${sel('Yöntem', 'mode', p.mode, [
        ['bol', 'Masraf bölünsün'],
        ['sabit', 'Herkes sabit katılım ücreti versin'],
      ])}${sel('Kimler ödesin?', 'kime', p.kime || 'gelen', [
        ['gelen', 'Yalnız gelenler'],
        ['davetli', 'Bütün davetliler'],
      ])}<div class="c2">${f('Sabit ücret', 'fixed', p.fixed || '', 'inputmode="decimal" placeholder="0 ₺"')}${p.alcohol ? f('İçmeyen için', 'soft', p.soft || '', 'inputmode="decimal" placeholder="aynı"') : ''}</div>${sel(
        'Payı yukarı yuvarla',
        'round',
        S.settings.round,
        [
          [1, '1 ₺'],
          [5, '5 ₺'],
          [10, '10 ₺'],
          [50, '50 ₺'],
        ],
      )}<p class="mute gap">Yanında misafir getiren, onun payını da öder. Masrafı cebinden ödeyenin harcadığı payından düşer. Para sende toplanır, fazla harcayana sen verirsin.</p>${kaydetB()}</form>`,
    );
  },
  odedi(d) {
    const r = hesap(cur()).rows.find((r) => r.g.id === d.v);
    if (!r?.net) return;
    degis(
      (p) => p.guests.find((g) => g.id === d.v).pays.push({ a: r.net, t: Date.now() }),
      r.net > 0 ? `${r.g.name} ${tl(r.net)} ödedi` : `${r.g.name} için ${tl(-r.net)} verildi`,
    );
  },
  odeme(d) {
    const p = cur(),
      r = hesap(p).rows.find((r) => r.g.id === d.v),
      g = r.g;
    ac(
      g.name,
      `<dl><dt>Payı</dt><dd>${tl(r.pay)}</dd><dt>Harcadığı</dt><dd>${tl(r.od)}</dd>${g.me ? '' : `<dt>Kalan</dt><dd><b>${r.net > 0 ? tl(r.net) + ' ödeyecek' : r.net < 0 ? tl(-r.net) + ' geri alacak' : 'Hesap kapalı'}</b></dd>`}</dl>${g.pays.length ? `<h3 style="margin:20px 0 4px">Ödemeler</h3><ul class="ls">${g.pays.map((x, i) => `<li><span class="g"><b>${x.a < 0 ? 'Geri verildi ' : ''}${tl(Math.abs(x.a))}</b><small>${new Date(x.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}</small></span><button class="b s t" data-a="odemeSil" data-v="${g.id}" data-i="${i}">Sil</button></li>`).join('')}</ul>` : ''}${g.me ? '<p class="mute gap">Para sende toplandığı için senin payın ayrıca ödeme olarak işlenmez.</p>' : `<form data-f="odeme" data-id="${g.id}">${f('Kısmi ödeme', 'a', '', 'inputmode="decimal" placeholder="0 ₺" required')}${kaydetB(r.net > 0 ? `<button type="button" class="b" data-a="kisiMsj" data-v="${g.id}">Hatırlat</button>` : '', 'Ödemeyi ekle')}</form>`}`,
    );
  },
  kisiMsj(d) {
    msjAc(
      'kisi',
      cur().guests.find((g) => g.id === d.v),
    );
  },
  odemeSil(d) {
    kapat();
    degis((p) => p.guests.find((g) => g.id === d.v).pays.splice(+d.i, 1), 'Ödeme silindi');
  },
  banka() {
    ac(
      'Banka bildirimi yapıştır',
      `<form data-f="banka"><p class="mute">Gelen para bildirimlerini yapıştır. Listedeki ad soyadla eşleşenler ödendi işaretlenir. Bunun için davetlinin soyadı da yazılı olmalı.</p><textarea class="in gap" name="t" rows="7" required aria-label="Bildirim metni" placeholder="ELİF KAYA'dan 350,00 TL FAST geldi."></textarea>${kaydetB('', 'Oku')}</form>`,
    );
  },
  bankaIsle() {
    const a = oku_.filter((x) => x.g);
    kapat();
    degis((p) => a.forEach((x) => p.guests.find((g) => g.id === x.g.id).pays.push({ a: x.a, t: Date.now() })), `${a.length} ödeme işlendi`);
  },
  /* davetiye ve ayar */
  async afis() {
    ac('Davetiye görseli', '<p class="mute">Hazırlanıyor…</p>');
    const c = await SK.afis(cur()),
      u = c.toDataURL('image/png');
    acik = { c };
    ac(
      'Davetiye görseli',
      `<img id="afis" alt="${esc(cur().title)} davetiyesi" src="${u}"><p class="mute small gap">Görsele basılı tutarak da kaydedebilirsin.</p><div class="act"><button class="b p" data-a="afisKaydet">Görseli kaydet</button></div>`,
    );
  },
  afisKaydet() {
    acik.c.toBlob((b) => dosya('davetiye.png', b), 'image/png');
  },
  async link() {
    const l = davetLink(cur());
    ac(
      'Davet linki',
      `<p class="mute">Açan kişi parti bilgilerini görür, gelip gelmeyeceğini seçer ve cevabını sana WhatsApp'tan yollar. Linkte telefon, IBAN ve borç yok.</p><textarea class="in gap" id="mt" rows="4" readonly aria-label="Davet linki">${esc(l)}</textarea><p class="mute gap">Gelen cevabı "Listeyi yapıştır" ile içeri al.</p><div class="act"><a class="b" href="${esc(l)}" target="_blank" rel="noopener">Önizle</a><button class="b p" data-a="kopyala">Kopyala</button></div>`,
    );
    acik = {};
  },
  ayar() {
    const s = S.settings;
    ac(
      'Ayarlar',
      `${esitlemeBolumu()}<form data-f="ayar"><h3 style="margin-top:8px">Bilgilerin</h3>${f('Adın', 'name', s.name, 'placeholder="Davet ve listede görünür"')}${f('Telefonun <small>yalnız komşu mesajında</small>', 'phone', s.phone, 'type="tel"')}${f('IBAN', 'iban', s.iban, 'placeholder="TR.." autocomplete="off"')}${f('Alıcı adı', 'ibanad', s.ibanad)}<label class="f">Evdeki ricalar <small>her satıra bir tane</small><textarea class="in" name="rules" rows="4">${esc(s.rules)}</textarea></label>${kaydetB()}</form>${temaBolumu()}<div class="act"><button class="b" data-a="sablon">Mesaj şablonları</button><button class="b" data-a="yedekle">Yedek al ya da yükle</button>${kur.ist ? '<button class="b" data-a="kurulum">Ana ekrana ekle</button>' : ''}</div>`,
    );
  },
  sablon() {
    ac(
      'Mesaj şablonları',
      `<p class="mute">Süslü parantezli alanlar partiden dolar. Boş kalan alanın satırı mesajdan düşer.</p><form data-f="sablon">${Object.entries(
        MSJ,
      )
        .map(
          ([k, m]) =>
            `<label class="f">${m[0]}<textarea class="in" name="${k}" rows="6">${esc(S.settings.tpl?.[k] || m[1])}</textarea></label>`,
        )
        .join('')}${kaydetB('<button type="button" class="b" data-a="sablonSifir">İlk hâline döndür</button>')}</form>`,
    );
  },
  sablonSifir() {
    S.settings.tpl = {};
    kaydet(S.settings);
    A.sablon();
    toast('Şablonlar ilk hâline döndü');
  },
  yedekle() {
    const j = JSON.stringify({ pa: 1, settings: S.settings, parties: S.parties.filter((p) => !p.deleted) });
    acik = { j };
    ac(
      'Yedek',
      `<div class="act" style="margin-top:0"><button class="b p" data-a="yedekIndir">Dosya olarak al</button><button class="b" data-a="yedekKopya">Metin olarak kopyala</button></div><form data-f="yukle"><h3 style="margin-top:26px">Yedekten yükle</h3><label class="f">Yedek dosyası<input class="in" type="file" name="d" accept=".json,application/json,text/plain"></label><label class="f">ya da metni yapıştır<textarea class="in" name="t" rows="4"></textarea></label><p class="mute gap">Yedekteki partiler eklenir, aynı partinin yeni hâli korunur.</p>${kaydetB('', 'Yükle')}</form>`,
    );
  },
  yedekIndir() {
    dosya('parti-avcilari-yedek-' + iso(new Date()) + '.json', new Blob([acik.j], { type: 'application/json' }));
  },
  async yedekKopya(d, el) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(acik.j);
      ok = true;
    } catch {}
    el.textContent = ok ? 'Kopyalandı' : 'Kopyalanamadı';
  },
  async kurulum() {
    if (kur.ist?.prompt) {
      kur.ist.prompt();
      await kur.ist.userChoice;
      kur.ist = null;
      kapat();
    } else
      ac(
        'Ana ekrana ekle',
        '<p>Safari\'de alttaki Paylaş düğmesine dokun, sonra "Ana Ekrana Ekle"yi seç. Uygulama oradan tam ekran ve internetsiz açılır.</p>',
      );
  },
};
/* Parti günü değişti, son cevap gününe dokunulmadıysa aynı kadar kayar; partiden sonraya düşemez. */
function lcvKaydir(p, d) {
  let l = d.lcv || '';
  if (l && l === p.lcv && d.date !== p.date) {
    const x = gun(l);
    x.setDate(x.getDate() + Math.round((gun(d.date) - gun(p.date)) / 864e5));
    l = iso(x) < iso(new Date()) && d.date >= iso(new Date()) ? '' : iso(x);
  }
  return l > d.date ? d.date : l;
}
const F = {
  parti(d) {
    const p = cur(),
      bn = (d.ben || '').trim();
    if (bn) {
      S.settings.name = bn;
      ben(p).name = bn;
      kaydet(S.settings);
    }
    Object.assign(p, {
      title: d.title.trim(),
      lcv: lcvKaydir(p, d),
      date: d.date,
      time: d.time,
      end: d.end,
      cap: Math.max(0, parseInt(d.cap) || 0),
      place: d.place.trim(),
      addr: d.addr.trim(),
      later: !!d.later,
      dress: d.dress.trim(),
      note: d.note.trim(),
      food: d.food,
      alcohol: !!d.alcohol,
      home: !!d.home,
    });
    kaydet(p);
    kapat();
    ciz();
  },
  ekle(d, el) {
    const a = listeOku(
        d.t
          .split('\n')
          .map((l, i) => (/^\d+\s*[-.)]/.test(l.trim()) || !l.trim() ? l : `${i + 1}- ${l}`))
          .join('\n'),
        cur(),
      ),
      k = el.dataset.k;
    if (!a.length) return;
    kapat();
    degis((p) => {
      a.forEach((o, i) => {
        let g = eslesen(p, o.name);
        if (!g || norm(g.name) !== norm(o.name)) {
          g = kisi(o.name);
          p.guests.push(g);
        }
        if (o.plus) g.plus = o.plus;
        if (k) {
          durumYaz(g, 'yes');
          g.at = g.at || Date.now() + i;
          g.arr = Date.now();
        }
      });
    }, `${a.length} kişi eklendi`);
  },
  eskiler(d, el) {
    const s = new FormData(el).getAll('g');
    if (!s.length) return;
    const h = canli().flatMap((p) => p.guests);
    kapat();
    degis(
      (p) =>
        s.forEach((n) => {
          const g = h.findLast((g) => g.name === n);
          p.guests.push(kisi(n, { phone: g?.phone || '', drink: g?.drink ?? true, diet: g?.diet || '' }));
        }),
      `${s.length} kişi eklendi`,
    );
  },
  yapistir(d) {
    const p = cur();
    oku_ = listeOku(d.t, p);
    const T = { yes: 'Geliyor', maybe: 'Belki', no: 'Gelmiyor' },
      y = oku_.filter((o) => !o.g).length;
    if (!oku_.length) return toast('Metinde isim bulunamadı');
    ac(
      `${oku_.length} kişi okundu`,
      `<p class="mute">${y ? `${y} kişi listede yoktu, eklenecek.` : 'Hepsi listedeki kişilerle eşleşti.'}</p><ul class="ls">${oku_.map((o) => `<li><span class="g"><b>${esc(o.g?.name || o.name)}${o.plus ? ' +' + o.plus : ''}</b><small>${[T[o.st], o.bring ? 'getiriyor: ' + esc(o.bring.join(', ')) : '', esc(o.diet || '')].filter(Boolean).join(' · ')}</small></span>${o.g ? '' : '<span class="tag">yeni</span>'}</li>`).join('')}</ul><div class="act"><button class="b" data-a="yapistir">Geri dön</button><button class="b p" data-a="isle">Listeye işle</button></div>`,
    );
  },
  kisi(d, el) {
    kapat();
    degis((p) => {
      const g = p.guests.find((g) => g.id === el.dataset.id);
      Object.assign(g, {
        name: d.name.trim() || g.name,
        plus: Math.min(20, Math.max(0, parseInt(d.plus) || 0)),
        phone: d.phone.trim(),
        diet: d.diet.trim(),
        pay: d.pay,
      });
      if (p.alcohol) g.drink = !!d.drink;
    });
  },
  hesapla(d) {
    const n = Math.max(1, parseInt(d.n) || 1),
      i = Math.min(n, Math.max(0, parseInt(d.d) || 0)),
      h = Math.max(1, parseInt(d.h) || 1);
    kapat();
    S.tab = 'alis';
    degis((p) => {
      const M = miktar(p, n, i, h),
        k = new Set(M.map((m) => m.k));
      p.items = p.items.filter((x) => !x.k || x.el || x.done || x.by || x.price || k.has(x.k));
      M.forEach((m) => {
        const x = p.items.find((x) => x.k === m.k);
        if (!x) p.items.push({ id: uid(), by: '', price: 0, done: false, ...m });
        else if (!x.el && !x.done) x.q = m.q;
      });
    }, 'Liste hazır');
  },
  urun(d, el) {
    kapat();
    degis((p) => {
      let i = p.items.find((i) => i.id === el.dataset.id);
      const q = para(d.q);
      if (!i) {
        i = { id: uid(), done: false };
        p.items.push(i);
      }
      if (i.k && (i.q !== q || i.n !== d.n.trim() || i.b !== d.b.trim())) i.el = true;
      Object.assign(i, { n: d.n.trim(), q, b: d.b.trim(), cat: d.cat, by: d.by, price: para(d.price) });
    });
  },
  prog(d, el) {
    kapat();
    degis((p) => {
      let x = p.prog.find((x) => x.id === el.dataset.id);
      if (!x) {
        x = { id: uid() };
        p.prog.push(x);
      }
      x.t = d.t;
      x.n = d.n.trim();
    });
  },
  sarki(d) {
    degis((p) => p.songs.push({ id: uid(), n: d.n.trim(), done: false }));
    $('[name=n]')?.focus();
  },
  donus(d, el) {
    kapat();
    degis((p) => {
      const g = p.guests.find((g) => g.id === el.dataset.id);
      Object.assign(g, {
        ride: d.ride,
        with: d.ride === 'yolcu' ? d.with : '',
        seats: d.ride === 'arac' ? Math.max(0, parseInt(d.seats) || 0) : 0,
      });
    });
  },
  gider(d, el) {
    const a = para(d.a);
    if (!a) return toast('Tutarı yaz');
    kapat();
    degis((p) => {
      let e = p.exp.find((e) => e.id === el.dataset.id);
      if (!e) {
        e = { id: uid() };
        p.exp.push(e);
      }
      Object.assign(e, { n: d.n.trim(), a, by: d.by, kim: d.kim || 'herkes' });
    });
  },
  bolme(d) {
    kapat();
    S.settings.round = +d.round;
    kaydet(S.settings);
    degis((p) => {
      p.mode = d.mode;
      p.kime = d.kime;
      p.fixed = para(d.fixed);
      p.soft = para(d.soft);
    });
  },
  odeme(d, el) {
    const a = para(d.a);
    if (!a) return;
    kapat();
    degis((p) => p.guests.find((g) => g.id === el.dataset.id).pays.push({ a, t: Date.now() }), `${tl(a)} işlendi`);
  },
  banka(d) {
    oku_ = bankaOku(d.t, cur());
    const k = oku_.filter((x) => x.g).length;
    if (!oku_.length) return toast('Metinde tutar bulunamadı');
    ac(
      `${k} ödeme eşleşti`,
      `<ul class="ls">${oku_.map((x) => `<li><span class="g"><b>${esc(x.g?.name || 'Eşleşmedi')}</b><small>${x.g ? (x.net === x.a ? 'borcunu kapatıyor' : x.net > x.a ? `${tl(x.net - x.a)} kalıyor` : x.net > 0 ? `${tl(x.a - x.net)} fazla` : 'borcu görünmüyor, kontrol et') : esc(x.neden) + ': ' + esc(x.b.trim().slice(0, 70))}</small></span><span class="num">${x.a ? tl(x.a) : ''}</span></li>`).join('')}</ul><div class="act"><button class="b" data-a="banka">Geri dön</button>${k ? '<button class="b p" data-a="bankaIsle">Ödemeleri işle</button>' : ''}</div>`,
    );
  },
  ayar(d) {
    Object.assign(S.settings, {
      name: d.name.trim(),
      phone: d.phone.trim(),
      iban: d.iban.trim(),
      ibanad: d.ibanad.trim(),
      rules: d.rules.trim(),
    });
    kaydet(S.settings);
    if (d.name.trim())
      canli()
        .filter((p) => !p.ornek)
        .forEach((p) => {
          const b = ben(p);
          if (b.me && b.name !== d.name.trim()) {
            b.name = d.name.trim();
            kaydet(p);
          }
        });
    kapat();
    ciz();
    toast('Ayarlar kaydedildi');
  },
  sablon(d) {
    S.settings.tpl = {};
    for (const k in MSJ)
      if (d[k].replace(/\r/g, '').trim() !== MSJ[k][1].trim() && d[k].trim()) S.settings.tpl[k] = d[k].replace(/\r/g, '').trim();
    kaydet(S.settings);
    kapat();
    toast('Şablonlar kaydedildi');
  },
  async yukle(d) {
    let t = d.t;
    if (d.d?.size) t = await d.d.text();
    try {
      const j = JSON.parse(t);
      if (!(j.pa || j.zil) || !Array.isArray(j.parties)) throw 0;
      let n = 0;
      j.parties.forEach((p) => {
        if (!p.id || !Array.isArray(p.guests)) return;
        const l = byId(p.id);
        if (l && !l.deleted && l.upd >= p.upd) return;
        if (l) {
          p.upd = Math.max(p.upd, l.upd);
          S.parties[S.parties.indexOf(l)] = p;
        } else S.parties.push(p);
        kaydet(p);
        n++;
      });
      if (!S.settings.name && j.settings) {
        Object.assign(S.settings, j.settings, { id: 'ayar' });
        kaydet(S.settings);
      }
      S.cur = cur() ? S.cur : yakin()?.id || '';
      yerel();
      kapat();
      ciz();
      toast(n ? `${n} parti yüklendi` : 'Yedekteki partiler zaten güncel');
    } catch {
      toast('Bu bir Parti Avcıları yedeği değil');
    }
  },
};

/* ---------- davetlinin gördüğü sayfa ---------- */
function davetSayfa() {
  let v;
  try {
    v = JSON.parse(un64(location.hash.slice(7)));
  } catch {
    location.hash = '';
    return ciz();
  }
  $('#tabs').hidden = true;
  const p = {
    title: String(v.t || 'Parti'),
    date: /^\d{4}-\d\d-\d\d$/.test(v.d) ? v.d : iso(new Date()),
    time: /^\d\d:\d\d$/.test(v.s) ? v.s : '21:00',
    end: /^\d\d:\d\d$/.test(v.e) ? v.e : '',
    place: String(v.p || ''),
    addr: String(v.a || ''),
    inv: 1,
    later: !!v.l,
  };
  {
    const T = $('#top');
    T.className = 'top full';
    T.innerHTML = SK.davet(p, v, kalan({ ...p, end: p.end || p.time }));
    const F_ = $('#fac');
    if (F_ && SK.pic) F_.innerHTML = SK.pic(F_.clientWidth, F_.clientHeight, SK.davetPic(+v.c), true);
  }
  const X_ = (Array.isArray(v.x) ? v.x : []).map(String);
  $('#main').innerHTML =
    `<div class="inv"><dl>${p.place || p.addr || p.later ? `<dt>Yer</dt><dd>${esc([p.place, p.addr].filter(Boolean).join(', '))}${p.later ? `${p.place ? '<br>' : ''}<span class="mute">Adres son gün gelecek</span>` : ''}</dd>` : ''}${/^\d{4}-\d\d-\d\d$/.test(v.r) && v.r >= iso(new Date()) ? `<dt>Son cevap</dt><dd>${esc(tarih(v.r))}</dd>` : ''}${v.k ? `<dt>Kıyafet</dt><dd>${esc(v.k)}</dd>` : ''}${v.n ? `<dt>Not</dt><dd>${esc(v.n)}</dd>` : ''}${+v.c ? `<dt>Şimdilik</dt><dd>${+v.c} kişi geliyor</dd>` : ''}</dl><div class="row gap"><a class="b" href="${esc(takvim({ ...p, end: p.end || p.time }))}" target="_blank" rel="noopener">Takvime ekle</a>${p.addr ? `<a class="b" href="${esc(harita(p))}" target="_blank" rel="noopener">Harita</a>` : ''}</div>
  <form id="cv" class="sec"><h2>Geliyor musun?</h2>${f('Adın soyadın', 'ad', '', 'required maxlength="50" autocomplete="name"')}${sel(
    'Cevabın',
    'st',
    'Geliyor',
    [
      ['Geliyor', 'Geliyorum'],
      ['Belki', 'Belki'],
      ['Gelemiyor', 'Gelemiyorum'],
    ],
  )}${sel(
    'Yanında kaç kişi var?',
    'pl',
    '0',
    [0, 1, 2, 3].map((n) => [n, n ? '+' + n : 'Tek geliyorum']),
  )}${v.i ? tg('İçki içmiyorum', 'ic', false, 'İçki masrafına katılmazsın.') : ''}${X_.length ? `<h3 style="margin:20px 0 4px">Bir şey getirebilir misin?</h3>${X_.map((n) => tg(esc(n), 'g', false).replace('name="g"', `name="g" value="${esc(n)}"`)).join('')}` : ''}${f('Alerji ya da yemek notu', 'nt', '', 'maxlength="80"')}<div class="act"><button type="button" class="b" id="ck">Cevabı kopyala</button><a class="b p" id="cw" target="_blank" rel="noopener" href="https://wa.me/">WhatsApp'tan yolla</a></div><p class="mute gap">WhatsApp açılınca ${v.o ? esc(v.o) + ' adını' : 'seni davet eden kişiyi'} ya da parti grubunu seçip gönder.</p></form></div>`;
  const fm = $('#cv'),
    mt = () => {
      const d = new FormData(fm),
        t = (s) =>
          String(s || '')
            .replace(/[·\n]/g, ' ')
            .trim(),
        st = d.get('st');
      return [
        'LCV',
        t(d.get('ad')),
        st,
        st !== 'Gelemiyor' && +d.get('pl') ? '+' + d.get('pl') : '',
        st !== 'Gelemiyor' && d.get('ic') ? 'İçki: içmiyor' : '',
        st !== 'Gelemiyor' && d.getAll('g').length
          ? 'Getiriyor: ' +
            d
              .getAll('g')
              .map((g) => g.replace(/, /g, ' '))
              .join(', ')
          : '',
        t(d.get('nt')) ? 'Not: ' + t(d.get('nt')) : '',
      ]
        .filter(Boolean)
        .join(' · ');
    };
  fm.onsubmit = (e) => e.preventDefault();
  $('#cw').onclick = (e) => {
    if (!fm.reportValidity()) return e.preventDefault();
    $('#cw').href = wa(mt());
  };
  $('#ck').onclick = async () => {
    if (!fm.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(mt());
      $('#ck').textContent = 'Kopyalandı';
    } catch {
      $('#ck').textContent = 'Kopyalanamadı';
    }
  };
}

export { A, F, ac, acik, davetSayfa, f, kapat, toast };

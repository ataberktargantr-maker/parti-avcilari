/* ---------- parti türleri ---------- */
import { dk, gun, iso, norm, para, sum, uid } from './yardimci.js';
import { S } from './veri.js';

const TUR = {
  yilbasi: {
    t: 'Yılbaşı partisi',
    s: 'Geri sayım, çekiliş',
    time: '21:00',
    end: '03:00',
    alcohol: true,
    food: 'atistir',
    home: true,
    prog: [
      ['18:30', 'Buz ve içecekler dolapta'],
      ['21:00', 'Kapı açılıyor'],
      ['22:00', 'Yemek'],
      ['23:00', 'Hediye çekilişi'],
      ['23:55', 'Herkes salona'],
      ['00:00', 'Yeni yıl'],
      ['02:00', 'Dönüşleri ayarla'],
      ['03:00', 'Kapanış'],
    ],
  },
  dogum: {
    t: 'Doğum günü',
    s: 'Pasta, mum, hediye',
    time: '20:00',
    end: '01:00',
    food: 'atistir',
    home: true,
    prog: [
      ['18:00', 'Süsleme'],
      ['20:00', 'Kapı açılıyor'],
      ['21:30', 'Pasta ve mumlar'],
      ['22:00', 'Hediyeler'],
      ['01:00', 'Kapanış'],
    ],
  },
  ev: {
    t: 'Ev partisi',
    s: 'Müzik, atıştırmalık',
    time: '21:00',
    end: '02:00',
    alcohol: true,
    food: 'atistir',
    home: true,
    prog: [
      ['19:30', 'Ses ve ışık denemesi'],
      ['21:00', 'Kapı açılıyor'],
      ['22:30', 'Oyun'],
      ['01:00', 'Müzik kısılıyor'],
      ['02:00', 'Kapanış'],
    ],
  },
  mangal: {
    t: 'Mangal',
    s: 'Bahçe ya da piknik',
    time: '14:00',
    end: '20:00',
    food: 'mangal',
    prog: [
      ['12:30', 'Alışveriş ve kömür'],
      ['14:00', 'Buluşma'],
      ['15:00', 'Mangal yanıyor'],
      ['16:00', 'Yemek'],
      ['20:00', 'Toparlanma'],
    ],
  },
  kostum: {
    t: 'Kostüm partisi',
    s: 'Tema ve oylama',
    time: '21:00',
    end: '02:00',
    food: 'atistir',
    home: true,
    dress: 'Kostümle geliniyor',
    prog: [
      ['19:30', 'Süsleme'],
      ['21:00', 'Kapı açılıyor'],
      ['23:00', 'Kostüm oylaması'],
      ['23:30', 'Kazanan açıklanıyor'],
      ['02:00', 'Kapanış'],
    ],
  },
  surpriz: {
    t: 'Sürpriz parti',
    s: 'Gizli davet',
    time: '20:00',
    end: '00:30',
    food: 'atistir',
    home: true,
    note: 'Bu bir sürpriz, lütfen belli etmeyin.',
    prog: [
      ['18:30', 'Süsleme'],
      ['19:30', 'Misafirler içeride'],
      ['19:50', 'Işıklar kapanıyor'],
      ['20:00', 'Sürpriz'],
      ['21:00', 'Pasta'],
      ['00:30', 'Kapanış'],
    ],
  },
};
/* Son cevap günü: partiden 3 gün önce, geçmişe düşerse boş. */
const lcvGunu = (t) => {
  const d = gun(t);
  d.setDate(d.getDate() - 3);
  return iso(d) >= iso(new Date()) ? iso(d) : '';
};
function yeniParti(k) {
  const T = TUR[k],
    n = new Date();
  let d;
  if (k === 'yilbasi') d = new Date(n.getFullYear(), 11, 31);
  else {
    d = new Date(n);
    d.setDate(d.getDate() + 7);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  }
  return {
    id: 'p' + uid(),
    upd: 0,
    type: k,
    title: T.t,
    date: iso(d),
    time: T.time,
    end: T.end,
    place: '',
    addr: '',
    later: false,
    cap: 0,
    dress: T.dress || '',
    note: T.note || '',
    lcv: lcvGunu(iso(d)),
    alcohol: !!T.alcohol,
    food: T.food,
    home: !!T.home,
    guests: [kisi(S.settings.name || 'Ben', { me: true, st: 'yes', at: 1 })],
    items: [],
    prog: T.prog.map(([t, n]) => ({ id: uid(), t, n })),
    songs: [],
    exp: [],
    draw: null,
    done: {},
    sent: {},
    mode: 'bol',
    kime: 'gelen',
    fixed: 0,
    soft: 0,
  };
}
const kisi = (name, o = {}) => ({
  id: uid(),
  name,
  phone: '',
  st: 'none',
  plus: 0,
  drink: true,
  diet: '',
  at: 0,
  arr: 0,
  ride: '',
  seats: 0,
  with: '',
  pay: 'auto',
  pays: [],
  ...o,
});
const ben = (p) => p.guests.find((g) => g.me) || p.guests[0];
const ad = (p, id) => (p.guests.find((g) => g.id === id) || ben(p))?.name || '';
const kac = (g) => 1 + (+g.plus || 0);
const bas = (p) => gun(p.date, p.time);
const son = (p) => {
  const d = gun(p.date, p.end || p.time);
  if (dk(p.end) <= dk(p.time)) d.setDate(d.getDate() + 1);
  return d;
};
const saat = (p) => (p.end ? Math.max(1, Math.round((son(p) - bas(p)) / 36e5)) : 5);
/* Kontenjan dolunca sonradan "var" diyen yedeğe düşer; sıra cevap saatine göre. */
function yedek(p) {
  const m = new Map();
  if (!p.cap) return m;
  let t = 0,
    k = 0;
  [...p.guests]
    .filter((g) => g.st === 'yes')
    .sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || a.at - b.at)
    .forEach((g) => {
      if (k || t + kac(g) > p.cap) m.set(g.id, ++k);
      else t += kac(g);
    });
  return m;
}
const gelen = (p) => {
  const y = yedek(p);
  return p.guests.filter((g) => g.st === 'yes' && !y.has(g.id));
};
const bas2 = (a) => sum(a, kac);
const sayi = (p) => ({
  var: bas2(gelen(p)),
  belki: bas2(p.guests.filter((g) => g.st === 'maybe')),
  yok: p.guests.filter((g) => g.st === 'no').length,
  bos: p.guests.filter((g) => g.st === 'none').length,
  yedek: yedek(p).size,
});
const durumYaz = (g, s) => {
  if (s === 'yes' && g.st !== 'yes') g.at = Date.now();
  g.st = s;
  if (s !== 'yes') g.arr = 0;
};

/* ---------- masraf ---------- */
function giderler(p) {
  const b = ben(p)?.id,
    var_ = (id) => (p.guests.some((g) => g.id === id) ? id : b);
  return [
    ...p.exp.map((e) => ({ ...e, by: var_(e.by) })),
    ...p.items
      .filter((i) => i.price > 0)
      .map((i) => ({ id: i.id, n: i.n, a: i.price, by: var_(i.by), kim: i.cat === 'icki' ? 'icen' : 'herkes', item: true })),
  ];
}
function hesap(p) {
  const y = yedek(p),
    R = +S.settings.round || 1,
    G = giderler(p),
    pay = {},
    od = {};
  const P = p.guests.filter((g) => g.pay === 'evet' || (g.pay !== 'hayir' && (p.kime === 'davetli' || (g.st === 'yes' && !y.has(g.id)))));
  P.forEach((g) => (pay[g.id] = 0));
  G.forEach((e) => (od[e.by] = (od[e.by] || 0) + e.a));
  if (p.mode === 'sabit') P.forEach((g) => (pay[g.id] = kac(g) * (p.alcohol && !g.drink && p.soft ? p.soft : p.fixed || 0)));
  else {
    G.forEach((e) => {
      let k = e.kim === 'icen' && p.alcohol ? P.filter((g) => g.drink) : P;
      if (!k.length) k = P;
      const h = bas2(k);
      if (h) k.forEach((g) => (pay[g.id] += (e.a * kac(g)) / h));
    });
    P.forEach((g) => (pay[g.id] = Math.ceil((pay[g.id] - 1e-6) / R) * R));
  }
  const rows = p.guests
    .map((g) => {
      const v = sum(g.pays || [], (x) => x.a),
        s = pay[g.id] || 0,
        o = od[g.id] || 0;
      return { g, pay: s, od: o, verdi: v, net: g.me ? 0 : Math.round((s - o - v) * 100) / 100, in: g.id in pay };
    })
    .filter((r) => r.in || r.od || r.verdi);
  const top = sum(G, (e) => e.a),
    hedef = sum(rows, (r) => r.pay),
    bor = rows.filter((r) => r.net > 0),
    al = rows.filter((r) => r.net < 0);
  return {
    G,
    top,
    rows,
    hedef,
    bor,
    al,
    kalan: sum(bor, (r) => r.net),
    geri: -sum(al, (r) => r.net),
    toplandi: sum(
      rows.filter((r) => !r.g.me),
      (r) => r.verdi,
    ),
    fark: Math.round((hedef - top) * 100) / 100,
    kisi: bas2(P),
  };
}

/* ---------- alışveriş miktarı ---------- */
const KAT = { icki: 'İçki', icecek: 'İçecek ve buz', yemek: 'Yiyecek', malz: 'Malzeme' };
function miktar(p, n, d, h) {
  const u = Math.ceil,
    o = [],
    ek = (k, cat, nm, q, b) => {
      if (q > 0) o.push({ k, cat, n: nm, q, b });
    },
    ic = n - d;
  if (p.alcohol && d > 0) {
    const x = d * h;
    ek('bira', 'icki', 'Bira (33 cl)', u(x * 0.6), 'adet');
    ek('sarap', 'icki', 'Şarap (75 cl)', u((x * 0.25) / 5), 'şişe');
    ek('sert', 'icki', 'Sert içki (70 cl)', u((x * 0.15) / 15), 'şişe');
  }
  ek('su', 'icecek', 'Su (1,5 L)', u((n * 0.8) / 1.5), 'şişe');
  ek('mesrubat', 'icecek', 'Meşrubat ve meyve suyu (1 L)', u(p.alcohol ? ic * (h + 1) * 0.2 + d * 0.4 : n * (h + 1) * 0.2), 'şişe');
  ek('buz', 'icecek', 'Buz', u(n * 0.5), 'kg');
  if (p.food === 'mangal') {
    ek('et', 'yemek', 'Et, köfte, tavuk', u(n * 0.3 * 10) / 10, 'kg');
    ek('ekmek', 'yemek', 'Ekmek', u(n * 0.6), 'adet');
    ek('salata', 'yemek', 'Salatalık malzeme', u(n * 0.2 * 10) / 10, 'kg');
    ek('komur', 'malz', 'Mangal kömürü', u(n * 0.35), 'kg');
  }
  if (p.food === 'yemek') ek('pizza', 'yemek', 'Büyük boy pizza', u(n / 2.5), 'adet');
  if (p.food === 'atistir') {
    ek('kanape', 'yemek', 'Börek, kanepe, sandviç', u((n * 6) / 5) * 5, 'parça');
    ek('cips', 'yemek', 'Cips (büyük paket)', u(n / 4), 'paket');
    ek('yemis', 'yemek', 'Kuruyemiş', u(n * 0.06 * 10) / 10, 'kg');
  }
  if (p.type === 'dogum' || p.type === 'surpriz') {
    ek('pasta', 'yemek', 'Pasta', n, 'kişilik');
    ek('mum', 'malz', 'Mum ve çakmak', 1, 'set');
  }
  if (p.type === 'yilbasi') ek('sayim', 'malz', 'Konfeti ve şapka', n, 'adet');
  ek('bardak', 'malz', 'Bardak', u((n * 2.5) / 10) * 10, 'adet');
  ek('tabak', 'malz', 'Tabak', u((n * 1.5) / 10) * 10, 'adet');
  ek('pecete', 'malz', 'Peçete', u((n * 4) / 50), 'paket');
  ek('cop', 'malz', 'Büyük çöp poşeti', u(n / 6), 'adet');
  return o;
}
const adet = (i) => (i.q ? `${(+i.q).toLocaleString('tr-TR')} ${i.b || ''}`.trim() : '');

/* ---------- yapıştırılan listeyi okuma ---------- */
const HAYIR =
  'yok yokum yokuz gelemem gelemeyiz gelemiyorum gelemiyoruz gelmiyorum gelmiyoruz gelmiyor gelemiyor gelemeyecegim katilamiyorum katilamayacagim iptal hayir maalesef'.split(
    ' ',
  );
const BELKI = 'belki bakariz'.split(' '),
  EVET = 'var varim variz geliyorum geliyoruz geliyor gelirim geliriz evet tamam ok okey ordayim oradayim katiliyorum'.split(' ');
const DOLGU = 'ben bende biz de da icin kesin degil emin degilim haber veririm arti'.split(' ');
function cevapDurumu(s) {
  const w = norm(s).split(' '),
    n = ' ' + w.join(' ') + ' ';
  if (/[❌🚫👎]/u.test(s) || w.some((x) => HAYIR.includes(x))) return 'no';
  if (/🤔/u.test(s) || /\?\s*$/.test(s) || / (kesin degil|emin degilim|haber veririm) /.test(n) || w.some((x) => BELKI.includes(x)))
    return 'maybe';
  if (/[✅👍✔🙋]/u.test(s) || w.some((x) => EVET.includes(x))) return 'yes';
  return null;
}
const arti = (s) => {
  const m = s.match(/\+\s*(\d)/);
  return m ? +m[1] : /art[ıi] bir/i.test(s) ? 1 : 0;
};
function eslesen(p, name) {
  const n = norm(name);
  if (!n) return null;
  let g = p.guests.find((x) => norm(x.name) === n);
  if (g) return g;
  const t = n.split(' '),
    a = p.guests.filter((x) => {
      const k = norm(x.name).split(' '),
        m = Math.min(k.length, t.length);
      for (let i = 0; i < m; i++) if (!(i ? k[i].startsWith(t[i]) || t[i].startsWith(k[i]) : k[i] === t[i])) return false;
      return true;
    });
  return a.length === 1 ? a[0] : null;
}
function listeOku(txt, p) {
  const out = [],
    L = txt
      .split(/\r?\n/)
      .map((l) => l.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069*_~]/g, '').trim())
      .filter(Boolean);
  const NO = /^(\d{1,3})\s*[-.)–:]\s*(.*)$/,
    WA =
      /^\[?(?:\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?|\d{1,2}:\d{2}(?::\d{2})?,\s+\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?)\]?\s*[-–]?\s*([^:]{2,40}):\s*(.*)$/;
  const num = L.some((l) => !WA.test(l) && (l.match(NO)?.[2] || '').length > 1);
  let def = 'yes';
  const ekle = (o) => {
    o.name = o.name.trim();
    if (o.name.length < 2) return;
    o.g = eslesen(p, o.name);
    const i = out.findIndex((x) => (o.g && x.g === o.g) || norm(x.name) === norm(o.name));
    if (i >= 0) out[i] = { ...out[i], ...o };
    else out.push(o);
  };
  const temiz = (s) =>
    s
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\+\s*\d/g, ' ')
      .replace(/[^\p{L}\s.'-]/gu, ' ')
      .split(/\s+/)
      .filter((w) => {
        const n = norm(w);
        return n && ![...HAYIR, ...BELKI, ...EVET, ...DOLGU].includes(n);
      })
      .join(' ')
      .replace(/^[-.\s]+|[-.\s]+$/g, '');
  for (const l of L) {
    const z = Math.max(l.indexOf('ZİL ·'), l.indexOf('LCV ·'));
    if (z >= 0) {
      const f = l.slice(z).split(' · ').slice(1),
        o = { name: f[0] || '', st: 'yes', plus: 0 };
      for (const x of f.slice(1)) {
        const v = x.split(': ').slice(1).join(': ');
        if (/^Getiriyor/.test(x)) o.bring = v.split(', ');
        else if (/^Not/.test(x)) o.diet = v;
        else if (/^İçki/.test(x)) o.drink = !/içmiyor/.test(v);
        else if (/^\+/.test(x)) o.plus = arti(x);
        else o.st = cevapDurumu(x) || o.st;
      }
      ekle(o);
      continue;
    }
    const w = l.match(WA);
    if (w) {
      const st = cevapDurumu(w[2]) || (arti(w[2]) ? 'yes' : null);
      if (st) ekle({ name: w[1], st, plus: arti(w[2]) });
      continue;
    }
    const h = norm(l.replace(/\d+/g, ''));
    if (/^(gelenler|gelecekler|geliyor|geliyorlar|katilanlar|kadro|yedek|yedekler)$/.test(h)) {
      def = 'yes';
      continue;
    }
    if (/^(belki|belkiler|kararsizlar)$/.test(h)) {
      def = 'maybe';
      continue;
    }
    if (/^(gelmeyenler|gelemeyenler|gelmiyor|gelemiyor|yok|yoklar)$/.test(h)) {
      def = 'no';
      continue;
    }
    const m = l.match(NO);
    let b = m ? m[2] : l.replace(/^[-•–]\s*/, '');
    if (!b || (num && !m)) continue;
    if (!m && /https?:|\d{2}[:.]\d{2}|:/.test(b)) continue;
    const nm = temiz(b);
    if (!nm || nm.split(' ').length > (m ? 5 : 3)) continue;
    ekle({ name: nm, st: cevapDurumu(b) || def, plus: arti(b) });
  }
  return out;
}
function bankaOku(txt, p) {
  const H = hesap(p),
    A = /(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:TL|₺|TRY)/i;
  let B = txt
    .split(/\n\s*\n/)
    .flatMap((b) => {
      const l = b.split('\n').filter((x) => x.trim());
      return l.filter((x) => A.test(x)).length > 1 ? l : [b];
    })
    .filter((b) => b.trim());
  return B.map((b) => {
    const n = ' ' + norm(b) + ' ',
      m = b.match(A);
    if (!m) return null;
    if (/ (gonderildi|gonderdiniz|harcama|cekildi|odemeniz) /.test(n)) return { b, neden: 'giden para' };
    const r = H.rows.filter((r) => !r.g.me && n.includes(' ' + norm(r.g.name) + ' ')).sort((x, y) => y.g.name.length - x.g.name.length)[0];
    return r ? { b, g: r.g, a: para(m[1]), net: r.net } : { b, a: para(m[1]), neden: 'isim bulunamadı' };
  }).filter(Boolean);
}

export {
  KAT,
  TUR,
  ad,
  adet,
  bankaOku,
  bas,
  bas2,
  ben,
  durumYaz,
  eslesen,
  gelen,
  hesap,
  kac,
  kisi,
  listeOku,
  miktar,
  saat,
  sayi,
  son,
  yedek,
  yeniParti,
};

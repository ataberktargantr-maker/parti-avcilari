/* ---------- mesajlar ---------- */
import { KAT, ad, adet, bas, bas2, gelen, hesap, son } from './parti.js';
import { S } from './veri.js';
import { gun, iso, pad, tarih, tl } from './yardimci.js';
import { LINKLI } from './platform.js';

const MSJ = {
  davet: [
    'Davet',
    '{parti}\n{tarih}, {saat}\nYer: {yer}\nKıyafet: {kiyafet}\n{not}\nSon cevap günü: {soncevap}\n{link}\n\nGelen adını yazsın, yanında biri varsa +1 eklesin:\n{liste}',
  ],
  hatirlat: [
    'Cevap hatırlatma',
    '{parti} ({tarih}) için cevabını beklediklerim: {cevapsiz}.\nAlışverişi sayıya göre yapacağım, {songun} akşamına kadar yazar mısınız?',
  ],
  bilgi: [
    'Son bilgiler',
    '{parti}: {tarih}, {saat}\nAdres: {adres}\nHarita: {harita}\nKıyafet: {kiyafet}\n\nKim ne getiriyor:\n{getiren}\n\nEvde birkaç rica:\n{kurallar}',
  ],
  komsu: [
    'Komşulara haber',
    'Merhaba, {tarih} akşamı evde arkadaşlarımla bir araya geliyoruz. Saat {saat} gibi başlayıp {bitis} gibi bitirmeyi planlıyoruz. Sesten rahatsız olursanız lütfen çekinmeden bana yazın, hemen kısarım.\n{ben}, {telefon}',
  ],
  alis: ['Alışveriş listesi', '{parti} için alınacaklar\n{alinacak}'],
  getir: ['Kim ne getiriyor', '{parti}\n\nGetirenler:\n{getiren}\n\nSahipsiz kalanlar:\n{sahipsiz}\n\nBirini alabilecek olan yazsın.'],
  donus: ['Dönüş planı', 'Dönüşler\n{donus}\n\nİçen direksiyona geçmesin. Eve varan gruba yazsın.'],
  borc: [
    'Ödeme dökümü',
    '{parti} masrafı\nToplam: {toplam}\n\nÖdeyecekler:\n{borclar}\n\nGeri alacaklar:\n{alacaklar}\n\nIBAN: {iban}\nAlıcı: {ibanad}',
  ],
  kisi: [
    'Kişiye hatırlatma',
    'Selam {isim}, {parti} için payından kalan {borc}. Uygun olunca gönderebilir misin?\nIBAN: {iban}\nAlıcı: {ibanad}',
  ],
  tesekkur: ['Teşekkür', 'Geldiğiniz için teşekkürler, çok güzel bir geceydi. Fotoğrafları buraya atalım. Evde eşyası kalan varsa yazsın.'],
};
function doldur(k, p, ek = {}) {
  const H = hesap(p),
    s = S.settings,
    G = gelen(p),
    sg = gun(p.lcv || p.date);
  if (!p.lcv) sg.setDate(sg.getDate() - 2);
  const li = (a) => a.join('\n');
  const sahip = (i) => p.guests.some((g) => g.id === i.by);
  const getiren = p.guests
    .map((g) => {
      const i = p.items.filter((i) => i.by === g.id);
      return i.length
        ? `- ${g.name}: ${i.map((x) => (adet(x) + ' ' + (x.k && !x.el ? x.n.toLocaleLowerCase('tr').replace(/ l\)/, ' L)') : x.n)).trim()).join(', ')}`
        : '';
    })
    .filter(Boolean);
  const v = {
    parti: p.title,
    tarih: tarih(p.date),
    saat: p.time,
    bitis: p.end,
    yer: p.later ? [p.place, 'adres son gün gelecek'].filter(Boolean).join(', ') : [p.place, p.addr].filter(Boolean).join(', '),
    adres: [p.place, p.addr].filter(Boolean).join(', '),
    harita: p.addr ? harita(p) : '',
    kiyafet: p.dress,
    not: p.note,
    soncevap: p.lcv && p.lcv >= iso(new Date()) ? tarih(p.lcv) : '',
    link: LINKLI && globalThis.location?.protocol === 'https:' ? 'Davetiye: ' + davetLink(p) : '',
    liste: li([...G.map((g, i) => `${i + 1}- ${g.name}${g.plus ? ' +' + g.plus : ''}`), ...[1, 2, 3].map((i) => `${G.length + i}- `)]),
    cevapsiz: p.guests
      .filter((g) => g.st === 'none')
      .map((g) => g.name)
      .join(', '),
    songun: (sg > new Date() ? sg : new Date()).toLocaleDateString('tr-TR', { weekday: 'long' }),
    getiren: li(getiren),
    sahipsiz: li(p.items.filter((i) => !sahip(i) && !i.done).map((i) => `- ${i.n}${adet(i) ? ': ' + adet(i) : ''}`)),
    kurallar: p.home
      ? li(
          (s.rules || '')
            .split('\n')
            .filter(Boolean)
            .map((r) => '- ' + r),
        )
      : '',
    ben: s.name,
    telefon: s.phone,
    alinacak: Object.entries(KAT)
      .map(([c, t]) => {
        const i = p.items.filter((i) => i.cat === c && !i.done);
        return i.length
          ? `\n${t}\n${i.map((x) => `- ${x.n}${adet(x) ? ': ' + adet(x) : ''}${sahip(x) ? ` (${ad(p, x.by)})` : ''}`).join('\n')}`
          : '';
      })
      .filter(Boolean)
      .join('\n'),
    donus: li(donusSatir(p)),
    toplam: tl(H.top),
    borclar: li(H.bor.map((r) => `- ${r.g.name}: ${tl(r.net)}`)),
    alacaklar: li(H.al.map((r) => `- ${r.g.name}: ${tl(-r.net)}`)),
    iban: s.iban,
    ibanad: s.ibanad || s.name,
    ...ek,
  };
  /* Boş kalan alanın satırı, listesi boş kalan başlığın kendisi düşer. */
  const T = (s.tpl?.[k] || MSJ[k][1]).split('\n'),
    o = [];
  T.forEach((l) => {
    const a = [...l.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (a.length && a.every((x) => !v[x])) {
      if (/^\{\w+\}$/.test(l.trim()) && /:$/.test(o.at(-1) || '')) o.pop();
      return;
    }
    o.push(l.replace(/\{(\w+)\}/g, (m, x) => v[x] ?? ''));
  });
  return o
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
const harita = (p) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.addr || p.place);
const takvim = (p) => {
  const f = (d) => iso(d).replace(/-/g, '') + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
    encodeURIComponent(p.title) +
    '&dates=' +
    f(bas(p)) +
    '/' +
    f(son(p)) +
    '&location=' +
    encodeURIComponent(p.later && p.inv ? p.place : [p.place, p.addr].filter(Boolean).join(', '))
  );
};
const tel = (t) => {
  let d = String(t || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '90' + d.slice(1);
  else if (d.length === 10) d = '90' + d;
  return d.length > 9 ? d : '';
};
const wa = (t, no = '') => 'https://wa.me/' + tel(no) + '?text=' + encodeURIComponent(t);
const RIDE = {
  '': 'Belli değil',
  arac: 'Arabası var',
  yolcu: 'Birinin arabasında',
  taksi: 'Taksi',
  toplu: 'Toplu taşıma',
  yuruyerek: 'Yürüyerek',
  kaliyor: 'Burada kalıyor',
};
function donusSatir(p) {
  const G = gelen(p).filter((g) => !(g.me && p.home)),
    o = [];
  G.filter((g) => g.ride === 'arac').forEach((a) => {
    const y = G.filter((g) => g.ride === 'yolcu' && g.with === a.id);
    o.push(`- ${a.name} arabayla${y.length ? ': ' + y.map((g) => g.name + (g.plus ? ' +' + g.plus : '')).join(', ') : ''}`);
  });
  ['taksi', 'toplu', 'yuruyerek', 'kaliyor'].forEach((k) => {
    const y = G.filter((g) => g.ride === k);
    if (y.length) o.push(`- ${RIDE[k]}: ${y.map((g) => g.name).join(', ')}`);
  });
  const b = G.filter((g) => !g.ride || (g.ride === 'yolcu' && !G.some((a) => a.id === g.with && a.ride === 'arac')));
  if (b.length) o.push(`- Henüz belli değil: ${b.map((g) => g.name).join(', ')}`);
  return o;
}

/* ---------- davet linki (telefon, IBAN, borç taşımaz) ---------- */
const b64 = (s) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const un64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
const davetLink = (p) =>
  location.origin +
  location.pathname +
  '#davet=' +
  b64(
    JSON.stringify({
      t: p.title,
      d: p.date,
      s: p.time,
      e: p.end,
      p: p.place,
      a: p.later ? '' : p.addr,
      l: p.later ? 1 : 0,
      k: p.dress,
      n: p.note,
      r: p.lcv || '',
      i: p.alcohol ? 1 : 0,
      o: S.settings.name,
      c: bas2(gelen(p)),
      x: p.items
        .filter((i) => !i.by && !i.done && i.cat !== 'malz')
        .slice(0, 12)
        .map((i) => i.n),
    }),
  );

export { MSJ, RIDE, davetLink, doldur, harita, takvim, un64, wa };

/* ---------- sıradaki iş ---------- */
import { KAT, TUR, ad, adet, bas, bas2, gelen, hesap, sayi, son, yedek } from './parti.js';
import { $, dk, esc, gun, iso, tarih, tl } from './yardimci.js';
import { davetSayfa } from './pencere.js';
import { S, cur } from './veri.js';
import { IC, TAB, ik } from './ikon.js';
import { SK } from './konfeti.js';
import { MSJ, RIDE, harita, takvim } from './mesaj.js';
import { LINKLI } from './platform.js';

function isler(p) {
  const n = sayi(p),
    H = hesap(p),
    sn = p.sent,
    ge = gelen(p),
    ar = ge.filter((g) => g.arr).length,
    bitti = Date.now() > +son(p),
    al = p.items.filter((i) => i.done).length;
  const L = [
    [
      'yer',
      'Yeri ve saati gir',
      p.place || p.addr ? '' : 'Davet mesajı buradan dolacak.',
      !!(p.date && p.time && (p.place || p.addr)),
      'partiDuzen',
      'Bilgileri gir',
    ],
    ['kisiler', 'Davetlileri ekle', 'Tek tek yaz ya da toplu yapıştır.', p.guests.length > 1, 'ekleSheet', 'Davetli ekle'],
    ['davet', 'Daveti gönder', 'Numaralı liste mesajın içinde hazır.', !!sn.davet, 'msj:davet', 'Mesajı aç'],
    [
      'cevap',
      'Cevapları işle',
      n.bos
        ? `${n.bos} kişi cevap vermedi.${p.lcv ? (p.lcv < iso(new Date()) ? ' Son gün geçti.' : ` Son gün ${tarih(p.lcv)}.`) : ''}`
        : 'Gruptaki listeyi yapıştır.',
      !!sn.davet && !n.bos,
      'yapistir',
      'Listeyi yapıştır',
    ],
    [
      'liste',
      'Alışveriş listesini çıkar',
      `${n.var} kişiye göre miktarlar hesaplanır.`,
      p.items.length > 0,
      'hesapSheet',
      'Miktarları hesapla',
    ],
    [
      'alis',
      'Alışverişi bitir',
      p.items.length ? `${al}/${p.items.length} alındı.` : '',
      p.items.length > 0 && al === p.items.length,
      'tab:alis',
      'Listeyi aç',
    ],
    p.home && ['komsu', 'Komşulara haber ver', 'Kapıya asmalık ya da mesajlık kısa metin.', !!sn.komsu, 'msj:komsu', 'Mesajı aç'],
    ['bilgi', 'Adresi ve son bilgileri gönder', 'Parti günü ya da bir gün önce.', !!sn.bilgi, 'msj:bilgi', 'Mesajı aç'],
    [
      'kapi',
      'Geleni işaretle',
      `${ar}/${ge.length} isim geldi.`,
      bitti || (ge.length > 1 && ar === ge.length),
      'sub:kapi',
      'Kapı listesini aç',
    ],
    [
      'masraf',
      p.mode === 'sabit' ? 'Giderleri gir' : 'Masrafları gir',
      H.top ? '' : 'Fişi kim ödediyse onun adına yaz.',
      H.top > 0,
      'giderSheet',
      'Masraf ekle',
    ],
    [
      'odeme',
      'Ödemeleri topla',
      H.kalan ? `${H.bor.length} kişiden ${tl(H.kalan)} bekleniyor.` : '',
      H.hedef > 0 && !H.bor.length,
      'tab:masraf',
      'Ödemelere bak',
    ],
    ['tesekkur', 'Teşekkür mesajı gönder', 'Fotoğraf ve unutulan eşya için.', !!sn.tesekkur, 'msj:tesekkur', 'Mesajı aç'],
  ].filter(Boolean);
  return L.map(([k, t, s, d, a, b]) => ({ k, t, s, d: d || !!p.done[k], a, b }));
}
const akt = (a) => {
  const [x, y] = a.split(':');
  return `data-a="${x}"${y ? ` data-v="${y}"` : ''}`;
};
function kalan(p) {
  const n = new Date(),
    a = gun(iso(n)),
    g = Math.round((gun(p.date) - a) / 864e5);
  if (n >= bas(p) && n <= son(p)) return 'Parti sürüyor';
  if (n > son(p)) return 'Parti bitti';
  return g === 0 ? 'Bugün' : g === 1 ? 'Yarın' : g + ' gün kaldı';
}

/* ---------- çizim ---------- */
let eskiYanik = '',
  ilkW = 0;
function ciz() {
  if (location.hash.startsWith('#davet=')) return davetSayfa();
  const p = cur(),
    t = S.tab;
  $('#tabs').hidden = !p;
  $('#tabs div').innerHTML = Object.entries(TAB)
    .map(([k, n]) => `<button data-a="tab" data-v="${k}" ${t === k ? 'aria-current="page"' : ''}>${ik(IC[k], 24)}${n}</button>`)
    .join('');
  const T = $('#top'),
    full = !p || t === 'parti';
  T.className = 'top ' + (full ? 'full' : 'slim');
  T.innerHTML = SK.top(p, full);
  if (full) resim();
  $('#main').innerHTML = p ? EK[t](p) : ilk();
  const c = $('.chips'),
    e = $('.chips [aria-pressed=true]');
  if (e) c.scrollLeft = e.offsetLeft - (c.clientWidth - e.offsetWidth) / 2;
}
function resim() {
  const f = $('#fac');
  if (!f || !SK.pic) return;
  const p = cur(),
    im = p
      ? p.id +
        gelen(p)
          .map((g) => g.id + g.plus)
          .join()
      : 'ilk',
    W = f.clientWidth,
    H = f.clientHeight;
  if (!W) return;
  f.innerHTML = SK.pic(W, H, p || {}, im !== eskiYanik);
  eskiYanik = im;
  ilkW = W;
}
const ilk = () =>
  `<section class="sec"><div class="hd"><h2>Ne kutluyoruz?</h2></div>${turler()}</section><section class="sec"><p class="mute">Önce nasıl çalıştığını görmek istersen, uydurma isimlerle dolu bir yılbaşı partisi açabilirsin.</p><button class="b gap" data-a="ornek">Örnek partiyi aç</button></section>`;
const turler = () =>
  `<div class="types">${Object.entries(TUR)
    .map(([k, t]) => `<button data-a="kur" data-v="${k}">${t.t}<small>${t.s}</small></button>`)
    .join('')}</div>`;
const EK = {
  parti(p) {
    const L = isler(p),
      a = L.filter((x) => !x.d),
      b = L.filter((x) => x.d),
      s = a[0],
      sat = (x) =>
        `<li class="${x.d ? 'off' : ''}"><button class="ck" data-a="isBitti" data-v="${x.k}" aria-pressed="${x.d}" aria-label="${esc(x.t)} bitti"></button><button class="g" ${akt(x.a)}><b>${x.t}</b>${x.s && !x.d ? `<small>${esc(x.s)}</small>` : ''}</button></li>`;
    return `${p.ornek ? `<p class="note orn"><span>Örnek parti, isimler ve tutarlar uydurma.</span><button class="b t s" data-a="partiSil">Sil</button></p>` : ''}<div class="two"><div><section class="sec">${s ? `<div class="next"><p class="mute" style="margin:0 0 4px">Sıradaki iş</p><h2>${s.t}</h2><p>${esc(s.s)}</p><div class="row"><button class="b p" ${akt(s.a)}>${s.b}</button>${s.k === 'cevap' && sayi(p).bos ? '<button class="b" data-a="msj" data-v="hatirlat">Hatırlat</button>' : ''}<button class="b t" data-a="isBitti" data-v="${s.k}">Bitti say</button></div></div>` : '<div class="next"><h2>Her şey tamam</h2><p>Listedeki bütün işler bitti.</p><button class="b" data-a="tekrar">Aynı ekiple yeni parti</button></div>'}</section>
  ${a.length > 1 ? `<section class="sec"><ul class="ls">${a.slice(1).map(sat).join('')}</ul></section>` : ''}${b.length ? `<details class="gap"><summary>Biten ${b.length} iş</summary><ul class="ls">${b.map(sat).join('')}</ul></details>` : ''}</div>
  <div><section class="sec"><div class="hd"><h2>Parti bilgileri</h2><button class="b s" data-a="partiDuzen">Düzenle</button></div><dl><dt>Tarih</dt><dd>${esc(tarih(p.date))}</dd><dt>Saat</dt><dd>${esc(p.time)}${p.end ? ' – ' + esc(p.end) : ''}</dd><dt>Yer</dt><dd>${esc([p.place, p.addr].filter(Boolean).join(', ')) || 'Girilmedi'}${p.later ? '<br><span class="mute">Adres davette yok, son gün gidecek</span>' : ''}</dd>${p.lcv ? `<dt>Son cevap</dt><dd>${esc(tarih(p.lcv))}</dd>` : ''}${p.cap ? `<dt>Kontenjan</dt><dd>${p.cap} kişi</dd>` : ''}${p.dress ? `<dt>Kıyafet</dt><dd>${esc(p.dress)}</dd>` : ''}${p.note ? `<dt>Not</dt><dd>${esc(p.note)}</dd>` : ''}</dl>
  <div class="row gap"><button class="b" data-a="afis">Davetiye görseli</button><a class="b" href="${esc(takvim(p))}" target="_blank" rel="noopener">Takvime ekle</a>${p.addr ? `<a class="b" href="${esc(harita(p))}" target="_blank" rel="noopener">Harita</a>` : ''}${LINKLI ? '<button class="b" data-a="link">Davet linki</button>' : ''}</div></section>
  <section class="sec"><div class="hd"><h2>Hazır mesajlar</h2></div><div class="row">${Object.entries(MSJ)
    .filter(([k]) => k !== 'kisi' && (k !== 'komsu' || p.home))
    .map(([k, m]) => `<button class="b s" data-a="msj" data-v="${k}">${m[0]}</button>`)
    .join('')}</div></section></div></div>`;
  },
  liste(p) {
    const n = sayi(p),
      y = yedek(p),
      F = {
        hepsi: ['Hepsi', p.guests.length],
        yes: ['Geliyor', p.guests.filter((g) => g.st === 'yes').length],
        maybe: ['Belki', p.guests.filter((g) => g.st === 'maybe').length],
        none: ['Cevapsız', n.bos],
        no: ['Gelmiyor', n.yok],
      },
      o = { yes: 0, maybe: 1, none: 2, no: 3 };
    const G = p.guests
      .filter((g) => S.fil === 'hepsi' || g.st === S.fil)
      .sort(
        (a, b) =>
          o[a.st] - o[b.st] || (a.st === 'yes' ? (b.me ? 1 : 0) - (a.me ? 1 : 0) || a.at - b.at : a.name.localeCompare(b.name, 'tr')),
      );
    return `<section class="sec"><div class="hd"><h2>${n.var} kişi geliyor${p.cap ? `, ${p.cap > n.var ? p.cap - n.var + ' yer var' : 'kontenjan dolu'}` : ''}</h2></div><div class="row" style="margin-bottom:16px"><button class="b p" data-a="yapistir">Listeyi yapıştır</button><button class="b" data-a="ekleSheet">Davetli ekle</button></div>
  <div class="chips">${Object.entries(F)
    .map(([k, [t, c]]) => `<button data-a="fil" data-v="${k}" aria-pressed="${S.fil === k}">${t} ${c}</button>`)
    .join('')}</div>
  <ul class="ls">${
    G.map((g) => {
      const al = [
        y.has(g.id) ? `Yedek ${y.get(g.id)}. sıra` : '',
        g.plus ? '+' + g.plus : '',
        p.alcohol && !g.drink ? 'içmiyor' : '',
        g.diet,
        p.items
          .filter((i) => i.by === g.id)
          .map((i) => i.n.replace(/ \(.*/, ''))
          .join(', '),
      ]
        .filter(Boolean)
        .join(' · ');
      return `<li><button class="g" data-a="kisi" data-v="${g.id}"><b>${esc(g.name)}${g.me ? ' <span class="tag">sen</span>' : ''}</b>${al ? `<small>${esc(al)}</small>` : ''}</button><div class="seg" role="group" aria-label="${esc(g.name)} durumu">${[
        ['yes', 'Var', ''],
        ['maybe', 'Belki', 'm'],
        ['no', 'Yok', 'n'],
      ]
        .map(([k, t, c]) => `<button class="${c}" data-a="st" data-v="${g.id}" data-s="${k}" aria-pressed="${g.st === k}">${t}</button>`)
        .join('')}</div></li>`;
    }).join('') || '<li class="empty">Bu durumda kimse yok.</li>'
  }</ul>
  ${n.bos ? '<button class="b w gap" data-a="msj" data-v="hatirlat">Cevap vermeyenlere hatırlat</button>' : ''}</section>`;
  },
  alis(p) {
    const al = p.items.filter((i) => i.done).length,
      dk_ = p.guests.filter((g) => g.diet && g.st !== 'no');
    return `<section class="sec"><div class="hd"><h2>${p.items.length ? `${al}/${p.items.length} alındı` : 'Alışveriş'}</h2><button class="b s" data-a="urun">Ürün ekle</button></div>
  ${dk_.length ? `<p class="note">Yemekte dikkat: ${dk_.map((g) => `<b>${esc(g.name)}</b> (${esc(g.diet)})`).join(', ')}</p>` : ''}
  ${
    p.items.length
      ? Object.entries(KAT)
          .map(([c, t]) => {
            const I = p.items.filter((i) => i.cat === c).sort((a, b) => a.done - b.done);
            return I.length
              ? `<h3 style="margin:22px 0 4px">${t}</h3><ul class="ls">${I.map((i) => {
                  const s = p.guests.some((g) => g.id === i.by);
                  return `<li class="${i.done ? 'off' : ''}"><button class="ck" data-a="alindi" data-v="${i.id}" aria-pressed="${!!i.done}" aria-label="${esc(i.n)} alındı"></button><button class="g" data-a="urun" data-v="${i.id}"><b>${esc(i.n)}</b>${s || i.price ? `<small>${[s ? esc(ad(p, i.by)) + ' getiriyor' : '', i.price ? tl(i.price) : ''].filter(Boolean).join(' · ')}</small>` : ''}</button><span class="num">${esc(adet(i))}</span></li>`;
                }).join('')}</ul>`
              : '';
          })
          .join('') +
        `<div class="row gap" style="margin-top:20px"><button class="b" data-a="hesapSheet">Miktarları yeniden hesapla</button><button class="b" data-a="msj" data-v="alis">Listeyi gönder</button><button class="b" data-a="msj" data-v="getir">Kim ne getiriyor</button></div>`
      : `<div class="empty">Kişi sayısına, süreye ve yemeğe göre ne kadar içecek, buz ve yiyecek gerektiğini hesaplar.<br><button class="b p" data-a="hesapSheet">Miktarları hesapla</button></div>`
  }</section>`;
  },
  gece(p) {
    const K = { kapi: 'Kapı', prog: 'Program', oyun: 'Çekiliş ve oyun', muzik: 'Şarkılar', donus: 'Dönüş' };
    return `<div class="chips">${Object.entries(K)
      .map(([k, t]) => `<button data-a="sub" data-v="${k}" aria-pressed="${S.sub === k}">${t}</button>`)
      .join('')}</div>${GECE[S.sub](p)}`;
  },
  masraf(p) {
    const H = hesap(p),
      hd = H.kalan + Math.max(0, H.toplandi),
      yz = hd ? Math.round((Math.max(0, H.toplandi) / hd) * 100) : 0,
      bk = H.kisi ? H.hedef / H.kisi : 0;
    const sat = (r) =>
      `<li><button class="g" data-a="odeme" data-v="${r.g.id}"><b>${esc(r.g.name)}${r.g.plus ? ' +' + r.g.plus : ''}</b><small>${[`payı ${tl(r.pay)}`, r.od ? `${tl(r.od)} harcadı` : '', r.verdi > 0 ? `${tl(r.verdi)} ödedi` : r.verdi < 0 ? `${tl(-r.verdi)} geri aldı` : ''].filter(Boolean).join(' · ')}</small></button>${r.g.me ? '<span class="tag">sen</span>' : r.net > 0 ? `<span class="num">${tl(r.net)}</span><button class="b s" data-a="odedi" data-v="${r.g.id}">Ödedi</button>` : r.net < 0 ? `<span class="num cut">${tl(-r.net)}</span><button class="b s" data-a="odedi" data-v="${r.g.id}">Verdim</button>` : '<span class="tag">tamam</span>'}</li>`;
    return `<div class="two money"><div><section class="sec"><p class="mute">Toplam masraf</p><div class="big num">${tl(H.top)}</div><p class="gap">${p.mode === 'sabit' ? `Sabit katılım: kişi başı ${tl(p.fixed || 0)}${p.alcohol && p.soft ? `, içmeyen ${tl(p.soft)}` : ''}` : H.kisi && H.top ? `${H.kisi} kişi, ortalama ${tl(Math.round(bk))}${p.kime === 'davetli' ? '. Bütün davetlilere bölünüyor' : ''}` : 'Masraf girince paylar burada hesaplanır.'}</p>
  ${hd ? `<div class="bar2" role="img" aria-label="Yüzde ${yz} toplandı"><i style="width:${yz}%"></i></div><p class="mute">${tl(H.toplandi)} toplandı, ${tl(H.kalan)} bekleniyor${H.fark && p.mode !== 'sabit' ? `. Yuvarlamadan ${tl(H.fark)} artıyor` : ''}</p>` : ''}${p.mode === 'sabit' && H.hedef ? `<p class="mute">${H.fark >= 0 ? `Giderlerden sonra kasada ${tl(H.fark)} kalıyor.` : `Katılım giderleri karşılamıyor, açık ${tl(-H.fark)}.`}</p>` : ''}
  <div class="row gap"><button class="b p" data-a="giderSheet">Masraf ekle</button><button class="b" data-a="banka">Banka bildirimi yapıştır</button><button class="b" data-a="bolme">Bölüşme ayarı</button></div></section>
  ${H.bor.length || H.al.length ? `<section class="sec"><div class="hd"><h2>Kim ne kadar?</h2></div><ul class="ls">${[...H.bor, ...H.al].map(sat).join('')}</ul><div class="row gap"><button class="b" data-a="msj" data-v="borc">Dökümü gönder</button>${H.bor.length ? '<button class="b" data-a="sirala">Sırayla hatırlat</button>' : ''}</div></section>` : ''}
  ${
    H.rows.some((r) => !r.net) && H.hedef
      ? `<details class="gap"><summary>Hesabı kapananlar</summary><ul class="ls">${H.rows
          .filter((r) => !r.net)
          .map(sat)
          .join('')}</ul></details>`
      : ''
  }</div>
  <div><section class="sec"><div class="hd"><h2>Masraflar</h2></div>${H.G.length ? `<ul class="ls">${H.G.map((e) => `<li><button class="g" data-a="${e.item ? 'urun' : 'giderSheet'}" data-v="${e.id}"><b>${esc(e.n)}</b><small>${esc(ad(p, e.by))} ödedi${e.kim === 'icen' && p.alcohol ? ' · yalnız içenler arasında' : ''}${e.item ? ' · alışverişten' : ''}</small></button><span class="num">${tl(e.a)}</span></li>`).join('')}</ul>` : '<p class="empty">Alışverişte fiyat girdiğin ürünler de buraya düşer.</p>'}</section></div></div>`;
  },
};

const GECE = {
  kapi(p) {
    const G = [...gelen(p)].sort((a, b) => a.name.localeCompare(b.name, 'tr')),
      a = G.filter((g) => g.arr);
    return `<section class="sec"><div class="hd"><h2>${bas2(a)}/${bas2(G)} kişi içeride</h2></div><p class="mute" style="margin-bottom:12px">Zili çalanın adına dokun.</p><div class="zil">${G.map((g) => `<button data-a="geldi" data-v="${g.id}" aria-pressed="${!!g.arr}"><span>${esc(g.name)}${g.plus ? ' +' + g.plus : ''}${g.arr ? `<small>${new Date(g.arr).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</small>` : ''}</span></button>`).join('')}</div><button class="b gap" data-a="ekleSheet" data-v="kapi">Listede olmayan biri geldi</button></section>`;
  },
  prog(p) {
    const s = dk(p.time),
      an = (t) => {
        const d = gun(p.date, t);
        if (dk(t) < s - 240) d.setDate(d.getDate() + 1);
        return d;
      },
      L = [...p.prog].sort((a, b) => an(a.t) - an(b.t)),
      n = new Date(),
      sn = L.find((x) => an(x.t) > n),
      f = sn ? Math.round((an(sn.t) - n) / 6e4) : 0,
      bugun = sn && f < 1440;
    return `<section class="sec"><div class="hd"><h2>Gecenin programı</h2><button class="b s" data-a="progSheet">Ekle</button></div><ul class="prog">${L.map((x) => `<li><button data-a="progSheet" data-v="${x.id}" class="${an(x.t) <= n ? 'past' : bugun && x === sn ? 'now' : ''}"><time>${esc(x.t)}</time><span><b>${esc(x.n)}</b>${bugun && x === sn ? `<br><span class="mute">${f >= 60 ? Math.floor(f / 60) + ' saat ' : ''}${f % 60} dakika sonra</span>` : ''}</span></button></li>`).join('') || '<li class="empty">Henüz program yok.</li>'}</ul></section>`;
  },
  oyun(p) {
    const G = gelen(p),
      d = p.draw,
      eski = d && (G.length !== Object.keys(d.m).length || G.some((g) => !d.m[g.id]));
    return `<section class="sec"><div class="hd"><h2>Hediye çekilişi</h2></div><p class="mute">Herkes bir kişiye hediye alır, kimse kendini çekmez. Telefon elden ele gezer, herkes yalnız kendi sonucunu görür.</p>${
      d
        ? `${eski ? '<p class="note gap">Liste çekilişten sonra değişti. Yeni gelenin de girmesi için yeniden çek.</p>' : ''}<div class="zil gap">${G.filter(
            (g) => d.m[g.id],
          )
            .map(
              (g) =>
                `<button data-a="cek" data-v="${g.id}" aria-pressed="${!!d.s[g.id]}"><span>${esc(g.name)}<small>${d.s[g.id] ? 'baktı' : 'bakmadı'}</small></span></button>`,
            )
            .join('')}</div><button class="b gap" data-a="cekilis">Yeniden çek</button>`
        : `<button class="b p gap" data-a="cekilis" ${G.length < 3 ? 'disabled' : ''}>${G.length < 3 ? 'En az 3 kişi gerekli' : G.length + ' kişiyle çek'}</button>`
    }</section>
  <section class="sec"><div class="hd"><h2>Takımlara böl</h2></div><p class="mute">Sessiz sinema, tabu ya da bilgi yarışması için.</p><div class="row gap">${[2, 3, 4].map((n) => `<button class="b" data-a="takim" data-v="${n}">${n} takım</button>`).join('')}</div>${S.takim ? `<div class="teams">${S.takim.map((t, i) => `<div class="note" style="margin:0"><h3>${i + 1}. takım</h3>${t.map(esc).join('<br>')}</div>`).join('')}</div>` : ''}</section>
  <section class="sec"><div class="hd"><h2>Birini seç</h2></div><p class="mute">Buza kim gidecek, sıradaki şarkıyı kim seçecek?</p>${S.secilen ? `<p class="big gap">${esc(S.secilen)}</p>` : ''}<button class="b gap" data-a="sec">${S.secilen ? 'Bir daha' : 'Kura çek'}</button></section>`;
  },
  muzik(p) {
    return `<section class="sec"><div class="hd"><h2>Şarkı istekleri</h2></div><form data-f="sarki" class="row"><input class="in" name="n" aria-label="Şarkı adı" placeholder="Şarkı ve sanatçı" style="flex:1 1 200px;margin:0" required><button class="b p" style="flex:none">Ekle</button></form><ul class="ls gap">${
      [...p.songs]
        .sort((a, b) => a.done - b.done)
        .map(
          (s) =>
            `<li class="${s.done ? 'off' : ''}"><button class="ck" data-a="caldi" data-v="${s.id}" aria-pressed="${!!s.done}" aria-label="${esc(s.n)} çaldı"></button><span class="g"><b>${esc(s.n)}</b></span><a class="b s" href="https://open.spotify.com/search/${encodeURIComponent(s.n)}" target="_blank" rel="noopener">Aç</a><button class="b s t" data-a="sarkiSil" data-v="${s.id}" aria-label="${esc(s.n)} sil">Sil</button></li>`,
        )
        .join('') || '<li class="empty">Gelen istekleri buraya yaz, çalınca işaretle.</li>'
    }</ul></section>`;
  },
  donus(p) {
    const G = gelen(p).filter((g) => !(g.me && p.home)),
      A = G.filter((g) => g.ride === 'arac'),
      yo = (a) => bas2(G.filter((g) => g.ride === 'yolcu' && g.with === a.id)) + (+a.plus || 0),
      bos = G.filter((g) => !g.ride);
    return `<section class="sec"><div class="hd"><h2>${bos.length ? `${bos.length} kişinin dönüşü belli değil` : 'Herkesin dönüşü belli'}</h2></div>${
      p.alcohol
        ? A.filter((a) => a.drink)
            .map((a) => `<p class="note"><b>${esc(a.name)}</b> arabayla dönüyor ama listede içiyor görünüyor. İçecekse taksiye çevir.</p>`)
            .join('')
        : ''
    }${A.filter((a) => yo(a) > (+a.seats || 0))
      .map((a) => `<p class="note"><b>${esc(a.name)}</b> için ${+a.seats || 0} boş koltuk yazılı, ${yo(a)} kişi binecek.</p>`)
      .join('')}
  <ul class="ls">${
    G.sort((a, b) => !!a.ride - !!b.ride || a.name.localeCompare(b.name, 'tr'))
      .map(
        (g) =>
          `<li><button class="g" data-a="donusSheet" data-v="${g.id}"><b>${esc(g.name)}${g.plus ? ' +' + g.plus : ''}</b><small>${g.ride === 'yolcu' && A.some((a) => a.id === g.with) ? esc(ad(p, g.with)) + ' ile' : RIDE[g.ride || '']}${g.ride === 'arac' ? `, ${+g.seats || 0} boş koltuk` : ''}</small></button><span class="mute">Değiştir</span></li>`,
      )
      .join('') || '<li class="empty">Gelenler belli olunca burada görünür.</li>'
  }</ul><button class="b w gap" data-a="msj" data-v="donus">Dönüş planını gönder</button></section>`;
  },
};

export { ciz, ilkW, isler, kalan, resim, turler };

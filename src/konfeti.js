/* ---------- görünüm B: konfeti ---------- */
import { kac, sayi, yedek } from './parti.js';
import { AY, ik } from './ikon.js';
import { esc, tarih } from './yardimci.js';
import { kalan } from './cizim.js';

function konfeti(W, H, p, an) {
  const hs = (s) => {
      let h = 2166136261;
      for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
      return h;
    },
    y = yedek(p),
    L = [];
  [...p.guests]
    .sort((a, b) => hs(a.id) - hs(b.id))
    .forEach((g) => {
      const s = g.st === 'yes' && !y.has(g.id) ? 'v' : g.st === 'maybe' ? 'b' : g.st === 'none' ? 'n' : '';
      if (s) for (let i = 0; i < kac(g); i++) L.push([s, hs(g.id + ':' + i)]);
    });
  const k = Math.max(1, Math.min(3.2, Math.min(W / 330, H / 165))),
    Lc = Math.min(H * 0.42, W * 0.3),
    ax = 12 * k,
    ay = H - 8 * k,
    d = [0.8, -0.6],
    m = [ax + d[0] * Lc, ay + d[1] * Lc],
    nn = [-d[1], d[0]],
    hw = Lc * 0.3;
  const pt = (t, s) => [ax + d[0] * Lc * t + nn[0] * hw * t * s, ay + d[1] * Lc * t + nn[1] * hw * t * s],
    P = (a) => a.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L');
  const rx = W - m[0] - 16 * k,
    ry = m[1] - 12 * k,
    n = Math.min(L.length, 120),
    C = ['#FFD23F', '#3ED6D6', '#FFFFFF', '#FFB199'];
  let o = '';
  o += `<g fill="none" stroke-linecap="round" stroke-width="${3.6 * k}"><path stroke="#3ED6D6" d="M${m[0]} ${m[1]}c${-6 * k} ${-22 * k} ${10 * k} ${-34 * k} ${2 * k} ${-58 * k}s${6 * k} ${-28 * k} ${4 * k} ${-38 * k}"/><path stroke="#FFD23F" d="M${m[0] + 4 * k} ${m[1] - 2 * k}c${10 * k} ${-16 * k} ${30 * k} ${-22 * k} ${30 * k} ${-46 * k}s${12 * k} ${-30 * k} ${30 * k} ${-22 * k}"/><path stroke="#fff" d="M${m[0] + 6 * k} ${m[1] + 4 * k}c${22 * k} ${-12 * k} ${46 * k} ${6 * k} ${70 * k} ${-10 * k}s${30 * k} ${-26 * k} ${46 * k} ${-18 * k}"/></g>`;
  for (let i = 0; i < n; i++) {
    const [s, h] = L[i],
      t = (i + 0.5) / n,
      u = 0.24 + 0.76 * Math.sqrt(t),
      a = ((-94 + 92 * ((i * 0.6180339 + 0.13) % 1)) * Math.PI) / 180,
      x = m[0] + rx * u * Math.cos(a),
      yy = m[1] + ry * u * Math.sin(a),
      r = h % 180,
      c = C[(h >>> 4) % 4],
      ty = (h >>> 8) % 4;
    let sh;
    const tr = `transform="translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${r}) scale(${k.toFixed(2)})"`;
    if (s === 'n') sh = `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${(1.9 * k).toFixed(1)}" fill="#fff" opacity=".45"/>`;
    else {
      const f = s === 'v' ? `fill="${c}"` : 'fill="none" stroke="#fff" stroke-width="1.5" opacity=".95"',
        fz = s === 'v' && ty === 2 ? `fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"` : f;
      sh =
        ty === 0
          ? `<rect x="-5.5" y="-2.4" width="11" height="4.8" rx="1" ${f} ${tr}/>`
          : ty === 1
            ? `<circle r="3.8" ${f} ${tr}/>`
            : ty === 2
              ? `<path d="M-7 0q3.5-5 7 0t7 0" ${s === 'v' ? fz : 'fill="none" stroke="#fff" stroke-width="1.5"'} ${tr}/>`
              : `<path d="M0-5.2L4.6 3.4h-9.2z" ${f} ${tr}/>`;
    }
    o += an && s === 'v' ? `<g class="pop" style="animation-delay:${Math.round(i * 22)}ms">${sh}</g>` : sh;
  }
  o += `<path d="M${P([[ax, ay], pt(1, 1), pt(1, -1)])}z" fill="#fff"/>`;
  for (const [a, b] of [
    [0.34, 0.48],
    [0.64, 0.78],
  ])
    o += `<path d="M${P([pt(a, 1), pt(b, 1), pt(b, -1), pt(a, -1)])}z" fill="#FFD23F"/>`;
  o += `<path d="M${P([[ax, ay], pt(1, -1)])}" stroke="rgba(60,20,80,.18)" stroke-width="${3 * k}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Davetliler konfeti olarak: gelenler renkli, belki diyenler çerçeveli">${o}</svg>`;
}
const demoP = (c, b = 0) => ({
  cap: 0,
  guests: Array.from({ length: Math.max(18, c + 6) }, (_, i) => ({
    id: 'd' + i,
    st: i < c ? 'yes' : i < c + b ? 'maybe' : 'none',
    plus: 0,
    at: i,
  })),
});
const SK = {
  top(p, full) {
    const G = `<button class="ib" data-a="ayar" aria-label="Ayarlar">${ik(AY)}</button>`,
      P = `<button class="ib" data-a="yeni" aria-label="Yeni parti">${ik('<path d="M12 5v14M5 12h14"/>')}</button>`,
      V = ik('<path d="M6 9l6 6 6-6"/>', 18);
    if (!full)
      return `<div class="hin"><div class="bar"><button class="who" data-a="partiler" aria-label="Partiler"><img class="ico" src="img/ikon.png" alt=""><span class="ttl">${esc(p.title)}</span>${V}</button>${P}${G}</div></div>`;
    const n = p && sayi(p);
    return `<div class="hin"><div class="bar"><button class="who" data-a="partiler" aria-label="Partiler"${p ? '' : ' disabled'}><img class="ico" src="img/ikon.png" alt=""><span class="wm">parti avcıları<i>.</i></span>${p ? V : ''}</button>${p ? P : ''}${G}</div>
  <div class="hero">${p ? `<h1>${esc(p.title)}</h1><p>${esc(tarih(p.date))}, ${esc(p.time)}${p.place ? ' · ' + esc(p.place) : ''}</p><span class="left">${kalan(p)}</span>` : '<h1>İlk partini kur</h1><p>Davet, liste, alışveriş, kapı ve masraf tek yerde.</p>'}</div><div id="fac"></div>
  ${p ? `<div class="cnt"><button data-a="fil" data-v="yes"><b>${n.var}${p.cap ? '/' + p.cap : ''}</b><span><i></i>geliyor</span></button><button data-a="fil" data-v="maybe"><b>${n.belki}</b><span><i class="m"></i>belki</span></button><button data-a="fil" data-v="none"><b>${n.bos}</b><span><i class="n"></i>cevapsız</span></button></div>` : '<div style="height:14px"></div>'}</div>`;
  },
  pic: (W, H, p, an) => konfeti(W, H, p.guests ? p : demoP(14, 3), an),
  davet(p, v, kl) {
    return `<div class="hin"><div class="bar"><span class="who"><img class="ico" src="img/ikon.png" alt=""><span class="wm">parti avcıları<i>.</i></span></span></div><div class="hero"><h1>${esc(p.title)}</h1><p>${esc(tarih(p.date))}, ${esc(p.time)}${v.o ? ` · Davet eden: ${esc(v.o)}` : ''}</p><span class="left">${kl}</span></div><div id="fac"></div><div style="height:14px"></div></div>`;
  },
  davetPic: (c) => demoP(Math.min(60, c || 8), 3),
  async afis(p) {
    const W = 1080,
      H = 1350,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    try {
      await document.fonts.load('800 120px Fig', 'İığşaz');
    } catch {}
    let g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#D63B55');
    g.addColorStop(0.52, '#B9459B');
    g.addColorStop(1, '#7B4CE8');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const ch = 640,
      q = { ...p, guests: p.guests.some((g) => g.st === 'yes') ? p.guests : demoP(16).guests },
      im = new Image();
    im.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(konfeti(W, ch, q, false).replace(/width="\d+" height="\d+" role/, `width="${W * 2}" height="${ch * 2}" role`));
    await im.decode().catch(() => {});
    x.drawImage(im, 0, H - ch, W, ch);
    const ic = new Image();
    ic.src = 'img/ikon.png';
    await ic.decode().catch(() => {});
    if (ic.naturalWidth) x.drawImage(ic, 70, 64, 84, 84);
    x.fillStyle = '#fff';
    x.font = '800 46px Fig,sans-serif';
    x.fillText('parti avcıları', 176, 122);
    x.fillStyle = '#FFD23F';
    x.fillText('.', 176 + x.measureText('parti avcıları').width, 122);
    const sar = (t, w) => {
      const o = [];
      let l = '';
      t.split(' ').forEach((k) => {
        if (l && x.measureText(l + ' ' + k).width > w) {
          o.push(l);
          l = k;
        } else l = l ? l + ' ' + k : k;
      });
      o.push(l);
      return o;
    };
    let s = 124,
      L;
    do {
      x.font = `800 ${s}px Fig,sans-serif`;
      L = sar(p.title, W - 140);
      s -= 8;
    } while ((L.length > 2 || L.some((l) => x.measureText(l).width > W - 140)) && s > 60);
    s += 8;
    let y = 230 + s * 0.82;
    x.fillStyle = '#fff';
    L.forEach((l) => {
      x.fillText(l, 70, y);
      y += s * 1.04;
    });
    y += -s * 0.35 + 30;
    x.font = '800 52px Fig,sans-serif';
    const t = `${tarih(p.date)}, ${p.time}`,
      tw = x.measureText(t).width;
    x.fillStyle = '#FFD23F';
    x.beginPath();
    x.roundRect(70, y - 6, tw + 48, 82, 18);
    x.fill();
    x.fillStyle = '#2A2140';
    x.fillText(t, 94, y + 52);
    y += 134;
    x.fillStyle = '#fff';
    x.font = '600 42px Fig,sans-serif';
    [p.later ? p.place : [p.place, p.addr].filter(Boolean).join(', '), p.dress, p.note].filter(Boolean).forEach((q) =>
      sar(q, W - 140)
        .slice(0, 2)
        .forEach((l) => {
          if (y < H - ch + 180) {
            x.fillText(l, 70, y);
            y += 54;
          }
        }),
    );
    return c;
  },
};

export { SK };

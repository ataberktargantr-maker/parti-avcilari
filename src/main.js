/* Başlangıç ve olaylar. data-a → A (düğmeler), data-f → F (formlar). */
import { A, F, acik, kapat } from './pencere.js';
import { oturumBaslat, oturumEylem, oturumForm } from './oturum.js';
import { kurulumBaslat, temaSec } from './platform.js';
import { $ } from './yardimci.js';
import { wa } from './mesaj.js';
import { ciz, ilkW, resim } from './cizim.js';
import { S, cur, oku, yakin } from './veri.js';
import { bas, son } from './parti.js';

import './stil.css';
Object.assign(A, oturumEylem, {
  tema(d) {
    temaSec(d.v);
    for (const b of document.querySelectorAll('[data-a=tema]')) b.setAttribute('aria-pressed', b.dataset.v === d.v);
  },
});
Object.assign(F, oturumForm);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset, b, e);
  else if (e.target === $('#sheet')) kapat();
});
document.addEventListener('submit', (e) => {
  const m = e.target.dataset.f;
  if (m && F[m]) {
    e.preventDefault();
    F[m](Object.fromEntries(new FormData(e.target)), e.target);
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'mt' && $('#mw')) $('#mw').href = wa(e.target.value, acik.g?.phone);
});
const davetli = () => location.hash.startsWith('#davet=');
addEventListener('hashchange', ciz);
addEventListener('resize', () => {
  const f = $('#fac');
  if (f && Math.abs(f.clientWidth - ilkW) > 2 && !davetli()) resim();
});
setInterval(() => {
  if (S.tab === 'gece' && S.sub === 'prog' && cur() && !$('#sheet').open) ciz();
}, 60000);
oku();
if (!cur()) S.cur = yakin()?.id || '';
/* Parti saatinde açılınca doğrudan kapı listesine. */
{
  const p = cur(),
    n = Date.now();
  if (p && n > +bas(p) - 36e5 && n < +son(p)) S.tab = 'gece';
}
kurulumBaslat();
ciz();
/* Davet linkini açan misafirde giriş ve eşitleme hiç başlamaz. */
if (!davetli()) oturumBaslat();

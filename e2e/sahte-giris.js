/** Test derlemesinde src/giris.js'in yerine geçer (vite.config.js): Google penceresi açmadan oturum açar. */
const KISI = { uid: 'u1', email: 'organizator@example.com', ad: 'Test' };
let dinle = () => {};
export function basla(f) {
  dinle = f;
  setTimeout(() => f(localStorage.getItem('sahte-kisi') ? KISI : null), 0);
}
export const googleHazirla = async () => true;
export async function google() {
  localStorage.setItem('sahte-kisi', '1');
  dinle(KISI);
}
export const eposta = google;
export const hesapAc = google;
export const sifreSifirla = async () => {};
export async function cikis() {
  localStorage.removeItem('sahte-kisi');
  dinle(null);
}
export const belirtec = async () => 'sahte';

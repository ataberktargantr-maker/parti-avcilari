/*
 * Firebase ile giriş (Google ya da e-posta/şifre). Yalnız giriş istenince ya da oturum açıkken yüklenir.
 * Predators · Organizatör'deki src/sync/auth.ts'ten uyarlandı; Firebase sürümü bu yüzden sabittir.
 */
import { FIREBASE } from './ayar-firebase.js';

import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
let auth = null;
/*
 * Firebase, telefonda ve Safari'de Google penceresinin altyapısını oturum açıkken bile açılışta kurar ve oturumu
 * geri yüklemeyi buna bağlar. Burada yalnız giriş bölümü açılınca kurulur (googleHazirla): internetsiz açılış
 * beklemez. Firebase'in iç alanını kullanır; alan değişirse Firebase'in kendi davranışı geçerli olur.
 */
function istenince() {
  const B = browserPopupRedirectResolver;
  if (typeof B !== 'function') return B;
  return class extends B {
    get _shouldInitProactively() {
      return false;
    }
  };
}
const kisa = (u) => (u ? { uid: u.uid, email: u.email || '', ad: u.displayName || '' } : null);
export function basla(degisti) {
  if (!auth)
    auth = initializeAuth(initializeApp(FIREBASE, 'partiavcilari'), {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: istenince(),
    });
  auth.languageCode = 'tr';
  onAuthStateChanged(auth, (u) => degisti(kisa(u)));
}
/* Pencere dokunuşta hemen açılsın diye altyapıyı önceden kurar (yavaş bağlantıda pencere engellenebiliyor). */
export async function googleHazirla() {
  await auth.authStateReady();
  if (auth.currentUser) return true;
  const r = auth._popupRedirectResolver;
  if (!r?._initialize) return true;
  return r._initialize(auth).then(
    () => true,
    () => false,
  );
}
export async function google() {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, p);
}
export const eposta = (e, s) => signInWithEmailAndPassword(auth, e.trim(), s);
export const hesapAc = (e, s) => createUserWithEmailAndPassword(auth, e.trim(), s);
export const sifreSifirla = (e) => sendPasswordResetEmail(auth, e.trim());
export const cikis = () => signOut(auth);
export async function belirtec(yenile = false) {
  const u = auth?.currentUser;
  if (!u) throw Object.assign(new Error('signed-out'), { code: 'auth/signed-out' });
  return u.getIdToken(yenile);
}

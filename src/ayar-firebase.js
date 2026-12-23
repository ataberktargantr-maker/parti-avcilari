/*
 * Firebase web yapılandırması. Gizli değildir: apiKey bir şifre değil, projenin herkese açık kimliğidir.
 * Veriyi Firestore izin kuralları korur (firestore.rules): herkes yalnız kendi kayıtlarını okur ve yazar.
 * Parti Avcıları'nın kendi projesidir; başka uygulamayla ortak değildir (README → "Eşitleme kurulumu").
 */
const FIREBASE = {
  apiKey: 'AIzaSyCqXMjtrcTGZzp_nJ3SVRkeYdEk0sODdeI',
  authDomain: 'parti-avcilari.firebaseapp.com',
  projectId: 'parti-avcilari',
  storageBucket: 'parti-avcilari.firebasestorage.app',
  messagingSenderId: '322556412219',
  appId: '1:322556412219:web:f9c14f9f2291fa711fb71e',
};

export { FIREBASE };

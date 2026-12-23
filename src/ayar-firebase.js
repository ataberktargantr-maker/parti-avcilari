/*
 * Firebase web yapılandırması. Gizli değildir: apiKey bir şifre değil, projenin herkese açık kimliğidir.
 * Veriyi Firestore izin kuralları korur (firestore.rules): herkes yalnız kendi kayıtlarını okur ve yazar.
 * Aşağıdaki değerler hâlâ Predators'ın projesinindir; Parti Avcıları'nın kendi projesi kurulunca değişecek (README → "Eşitleme kurulumu").
 */
const FIREBASE = {
  apiKey: 'AIzaSyBJ0Q5klZvC6qlhjc0Hs8FtL120Ufoq5fU',
  authDomain: 'halisaha-684bc.firebaseapp.com',
  projectId: 'halisaha-684bc',
  storageBucket: 'halisaha-684bc.firebasestorage.app',
  messagingSenderId: '87259258821',
  appId: '1:87259258821:web:6479c3261ae0695133b5ac',
};

export { FIREBASE };

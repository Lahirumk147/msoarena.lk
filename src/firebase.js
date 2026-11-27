import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDvQ1PPKMbQB4paWd1hyzspLj4MJjMCzfE",
  authDomain: "mso-study-arena.firebaseapp.com",
  databaseURL: "https://mso-study-arena-default-rtdb.firebaseio.com",
  projectId: "mso-study-arena",
  storageBucket: "mso-study-arena.firebasestorage.app",
  messagingSenderId: "664895155713",
  appId: "1:664895155713:web:fe8b1de8f71e28356d1a00",
  measurementId: "G-FLE8R0EM8F"
};

const isConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

let app = null;
let db = null;

if (isConfigured) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export { db, isConfigured };
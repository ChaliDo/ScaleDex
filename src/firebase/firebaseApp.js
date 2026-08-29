import {
  initializeApp,
} from "firebase/app";


const firebaseConfig = {
  apiKey:
    "AIzaSyDyYdsszvdOTSQdn_mJ7WOBiHRGlxo2yG0",

  authDomain:
    "scaledex-production.firebaseapp.com",

  projectId:
    "scaledex-production",

  storageBucket:
    "scaledex-production.firebasestorage.app",

  messagingSenderId:
    "322091363457",

  appId:
    "1:322091363457:web:a27cf02bfb1277d7d83180",
};


const app =
  initializeApp(
    firebaseConfig
  );


export default app;

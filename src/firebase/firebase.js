import {
  initializeApp,
} from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";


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


export const auth =
  getAuth(
    app
  );


export const db =
  initializeFirestore(
    app,
    {
      localCache:
        persistentLocalCache({
          tabManager:
            persistentMultipleTabManager(),
        }),
    }
  );


export const googleProvider =
  new GoogleAuthProvider();


export default app;
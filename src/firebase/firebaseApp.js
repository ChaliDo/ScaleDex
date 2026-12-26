import {
  initializeApp,
} from "firebase/app";


const productionConfig = {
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

const uploadTestConfig = {
  apiKey: "AIzaSyDaZ8b4F_YPpVjZwHpVyvhIMX71jMsdf5o",
  authDomain: "scaledex-upload-test.firebaseapp.com",
  projectId: "scaledex-upload-test",
  messagingSenderId: "1030979041317",
  appId: "1:1030979041317:web:a6a172ad952940e5d3e7cc",
};

// Test mode is explicit and cannot silently fall back to production.
const firebaseConfig = import.meta.env.MODE === "upload-test" ? uploadTestConfig : productionConfig;

const app =
  initializeApp(
    firebaseConfig
  );


export default app;


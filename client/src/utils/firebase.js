
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "aiinterview-c1c96.firebaseapp.com",
  projectId: "aiinterview-c1c96",
  storageBucket: "aiinterview-c1c96.firebasestorage.app",
  messagingSenderId: "939192956428",
  appId: "1:939192956428:web:f7eb6da88bb0845e4be029"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider()

export {auth , provider}
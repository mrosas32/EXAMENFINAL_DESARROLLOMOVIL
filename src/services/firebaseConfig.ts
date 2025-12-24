import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDXnv2tKwz6SX2PWLoPhOqiuMg4_sju2as",
  authDomain: "gestor-panoramas.firebaseapp.com",
  projectId: "gestor-panoramas",
  storageBucket: "gestor-panoramas.firebasestorage.app",
  messagingSenderId: "318728615472",
  appId: "1:318728615472:web:8fa1742e8f4c01ec4bdff5",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

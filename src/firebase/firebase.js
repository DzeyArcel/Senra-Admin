// src/firebase/firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAk6FNDsJP3Pl1tWrMhYlS1e-dWnFMnMQ",
  authDomain: "senra-805d0.firebaseapp.com",
  projectId: "senra-805d0",
  storageBucket: "senra-805d0.appspot.com",
  messagingSenderId: "953407757856",
  appId: "1:953407757856:web:d0b0e9ab8b2c70f1dea645",
  measurementId: "G-1ZEET2QSG5"
};

const app = initializeApp(firebaseConfig);

// Firestore DB instance
export const db = getFirestore(app);

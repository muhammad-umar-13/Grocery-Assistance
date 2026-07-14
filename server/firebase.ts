import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore/lite";
import firebaseConfig from "../firebase-applet-config.json";

const firebaseClientConfig = {
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId
};

export const fApp = getApps().length === 0 ? initializeApp(firebaseClientConfig) : getApp();
export const db = getFirestore(fApp, firebaseConfig.firestoreDatabaseId);

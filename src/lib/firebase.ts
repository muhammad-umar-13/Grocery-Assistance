import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, setLogLevel } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Suppress benign lease-related warnings in the console
setLogLevel('error');

const firebaseConfig = {
  apiKey: "AIzaSyAT4CGAXV25Sr03tARIBI3YUE1dpe4ULjs",
  authDomain: "fluid-scion-w67s8.firebaseapp.com",
  projectId: "fluid-scion-w67s8",
  storageBucket: "fluid-scion-w67s8.firebasestorage.app",
  messagingSenderId: "676910818305",
  appId: "1:676910818305:web:1557f11d84a4cb19038c00"
};

// Initialize Firebase once
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// Initialize Firestore with persistent cache
// This handles multiple tabs gracefully but may log "Primary Lease" messages
// if multiple tabs compete for background maintenance tasks.
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ 
    tabManager: persistentMultipleTabManager() 
  })
}, "ai-studio-groceryassistant-461de3df-0c1a-4eb4-89f5-299acae648e0");

export { app, auth, db };

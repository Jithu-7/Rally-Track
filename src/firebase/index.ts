
'use client';

import { initializeApp, getApps, FirebaseApp, deleteApp } from 'firebase/app';
import { getAuth, Auth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig, isConfigValid } from './config';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let googleProvider: GoogleAuthProvider;

export function initializeFirebase() {
  if (typeof window !== 'undefined') {
    if (!isConfigValid) {
      console.warn("Firebase configuration is invalid. Please check your .env file.");
    }

    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
  }
  return { app, auth, db, googleProvider };
}

export { app, auth, db, googleProvider };
export * from './provider';
export * from './client-provider';

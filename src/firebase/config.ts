
'use client';

/**
 * Firebase configuration object.
 * 
 * IMPORTANT: The API Key provided must have permission to access the 'Identity Toolkit API'.
 * If you get an 'API blocked' error, ensure 'Identity Toolkit API' and 'Token Service API' 
 * are enabled for this key in the Google Cloud Console (APIs & Services > Credentials).
 */

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || (projectId ? `${projectId}.firebaseapp.com` : undefined),
  projectId: projectId,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || (projectId ? `${projectId}.firebasestorage.app` : undefined),
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isConfigValid = 
  !!(firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'undefined' && 
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== 'your-project-id');

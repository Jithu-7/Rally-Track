
'use client';

/**
 * Firebase configuration object for Rally Track.
 * Values are pulled from environment variables.
 */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim(),
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isConfigValid = 
  !!(firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'REPLACE_WITH_YOUR_WEB_API_KEY' && 
  firebaseConfig.projectId);

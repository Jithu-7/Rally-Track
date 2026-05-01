
'use client';

/**
 * Firebase configuration object.
 * Values are pulled from environment variables.
 * IMPORTANT: You must replace REPLACE_WITH_YOUR_WEB_API_KEY in .env with the 
 * Web API Key found in your Firebase Project Settings.
 */

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim(),
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || (projectId ? `${projectId}.firebaseapp.com` : undefined),
  projectId: projectId,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || (projectId ? `${projectId}.firebasestorage.app` : undefined),
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isConfigValid = 
  !!(firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'REPLACE_WITH_YOUR_WEB_API_KEY' && 
  firebaseConfig.apiKey !== 'undefined' && 
  firebaseConfig.projectId);

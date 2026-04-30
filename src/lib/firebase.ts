
'use client';

// This file is deprecated. Please use the hooks from '@/firebase' instead.
// Redirecting to the central initialization to avoid configuration mismatches.
import { initializeFirebase } from "@/firebase";

const firebase = initializeFirebase();

export const auth = firebase.auth;
export const db = firebase.db;
export const googleProvider = firebase.googleProvider;


"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  User, 
  UserCredential,
  FirebaseError,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInAnonymously
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { isConfigValid } from "@/firebase/config";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<UserCredential | void>;
  signInWithEmail: (email: string, pass: string) => Promise<UserCredential | void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<UserCredential | void>;
  signInGuest: () => Promise<UserCredential | void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, db, googleProvider } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!isConfigValid) {
      toast({
        variant: "destructive",
        title: "Configuration Needed",
        description: "Please update your .env file with your Firebase credentials.",
        duration: 0,
      });
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName || (currentUser.isAnonymous ? "Guest Player" : "Player"),
              email: currentUser.email || "",
              photoURL: currentUser.photoURL || "",
              createdAt: serverTimestamp(),
              totalMatches: 0,
              totalWins: 0,
              totalLosses: 0,
            }, { merge: true });
          }
        } catch (e) {
          // Silent catch for initial profile checks
        }
      }
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, db, toast]);

  const handleAuthError = (error: any) => {
    const firebaseError = error as FirebaseError;
    const currentDomain = typeof window !== 'undefined' ? window.location.hostname : 'unknown';
    
    let title = "Authentication Issue";
    let description = firebaseError.message;
    
    if (description.includes('identitytoolkit') && description.includes('blocked')) {
      title = "API Key Restriction Found";
      description = "Your API key is restricted. Go to Google Cloud Console > APIs & Services > Credentials, click your key, and ensure 'Identity Toolkit API' is allowed.";
    } else if (firebaseError.code === 'auth/unauthorized-domain') {
      title = "Domain Not Authorized";
      description = `Add '${currentDomain}' to Authorized Domains in Firebase Console > Auth > Settings.`;
    } else if (firebaseError.code === 'auth/api-key-not-valid') {
      title = "Invalid API Key";
      description = "The API key in your .env file is incorrect. Please check it against your Firebase Project Settings.";
    }

    toast({
      variant: "destructive",
      title: title,
      description: description,
      duration: 15000,
    });
  };

  const signInWithGoogle = async () => {
    try {
      return await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      handleAuthError(error);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      return await signInWithEmailAndPassword(auth, email, pass);
    } catch (error: any) {
      handleAuthError(error);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      if (result.user) {
        await updateProfile(result.user, { displayName: name });
        setUser({ ...result.user, displayName: name });
      }
      return result;
    } catch (error: any) {
      handleAuthError(error);
    }
  };

  const signInGuest = async () => {
    try {
      return await signInAnonymously(auth);
    } catch (error: any) {
      handleAuthError(error);
    }
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      signInWithGoogle, 
      signInWithEmail, 
      signUpWithEmail, 
      signInGuest,
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

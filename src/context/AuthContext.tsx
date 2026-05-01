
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
  updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<UserCredential | void>;
  signInWithEmail: (email: string, pass: string) => Promise<UserCredential | void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<UserCredential | void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, db, googleProvider } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        console.log("Rally Track User Logged In:", currentUser.uid, currentUser.displayName, currentUser.email);
        const userRef = doc(db, "users", currentUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName || "Player",
              email: currentUser.email,
              photoURL: currentUser.photoURL || "",
              createdAt: serverTimestamp(),
              totalMatches: 0,
              totalWins: 0,
              totalLosses: 0,
            }, { merge: true });
          }
        } catch (e) {
          // Handle potential permission errors silently during initialization
        }
      }
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, db]);

  const handleAuthError = (error: any) => {
    const firebaseError = error as FirebaseError;
    const currentDomain = typeof window !== 'undefined' ? window.location.hostname : 'unknown';
    
    let title = "Authentication Failed";
    let description = firebaseError.message;
    
    // Check for specifically blocked API key restrictions
    if (firebaseError.message.toLowerCase().includes('identitytoolkit') || firebaseError.message.toLowerCase().includes('blocked')) {
      title = "API Key Restriction Issue";
      description = `Your API key is restricted. In Google Cloud Console, find this key and enable 'Identity Toolkit API' and 'Token Service API'. Domain: ${currentDomain}`;
    } else if (firebaseError.code === 'auth/unauthorized-domain') {
      title = "Unauthorized Domain";
      description = `This domain (${currentDomain}) is not authorized in Firebase Console > Authentication > Settings.`;
    } else if (firebaseError.code === 'auth/user-not-found' || firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/invalid-credential') {
      title = "Login Failed";
      description = "Invalid email or password.";
    } else if (firebaseError.code === 'auth/email-already-in-use') {
      title = "Signup Failed";
      description = "This email is already registered.";
    } else if (firebaseError.code === 'auth/popup-closed-by-user') {
      return;
    }

    toast({
      variant: "destructive",
      title: title,
      description: description,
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

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      signInWithGoogle, 
      signInWithEmail, 
      signUpWithEmail, 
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

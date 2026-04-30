"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  User, 
  UserCredential,
  FirebaseError
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<UserCredential | void>;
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
        // Sync user profile to Firestore
        const userRef = doc(db, "users", currentUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              photoURL: currentUser.photoURL,
              createdAt: serverTimestamp(),
              totalMatches: 0,
              totalWins: 0,
              totalLosses: 0,
            }, { merge: true });
          }
        } catch (e) {
          // Errors here are caught silently to avoid interrupting the user flow
        }
      }
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, db]);

  const signInWithGoogle = async () => {
    try {
      return await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      const firebaseError = error as FirebaseError;
      
      let title = "Sign In Failed";
      let description = "Please check your internet connection and try again.";
      
      // Handle specific configuration errors gracefully
      if (firebaseError.code.includes('requests-to-this-api-identitytoolkit-method')) {
        title = "API Key Restricted";
        description = "The API key provided is restricted. Please go to the Google Cloud Console and enable the 'Identity Toolkit API' for this key, or use your Firebase Web API key.";
      } else if (firebaseError.code === 'auth/unauthorized-domain') {
        title = "Unauthorized Domain";
        description = "This domain is not authorized. Add it to the 'Authorized Domains' list in the Firebase Authentication console.";
      } else if (firebaseError.code === 'auth/invalid-api-key') {
        title = "Invalid API Key";
        description = "The Firebase API key is invalid.";
      } else if (firebaseError.code === 'auth/popup-closed-by-user') {
        return; // Silent if user just closed the popup
      }

      toast({
        variant: "destructive",
        title: title,
        description: description,
      });
    }
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout }}>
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

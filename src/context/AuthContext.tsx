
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
          // Silent error handling for background sync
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
      const currentDomain = typeof window !== 'undefined' ? window.location.hostname : 'unknown';
      
      let title = "Sign In Failed";
      let description = "Please check your configuration.";
      
      if (firebaseError.message.includes('identitytoolkit') || firebaseError.message.includes('blocked')) {
        title = "API Key Restriction Issue";
        description = `Your API key is restricted. 1. Go to Google Cloud Console > Credentials. 2. Edit your API key. 3. Ensure 'Identity Toolkit API' is enabled in restrictions. 4. If 'Website restrictions' are on, add: ${currentDomain}`;
      } else if (firebaseError.code === 'auth/unauthorized-domain') {
        title = "Unauthorized Domain";
        description = `This domain (${currentDomain}) is not authorized. Go to Firebase Console > Authentication > Settings > Authorized domains and add it.`;
      } else if (firebaseError.code === 'auth/popup-closed-by-user') {
        return;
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

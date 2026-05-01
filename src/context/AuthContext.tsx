
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  User, 
  UserCredential
} from "firebase/auth";
import { doc, setDoc, serverTimestamp, onSnapshot } from "firebase/firestore";
import { useFirebase } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

interface ExtendedUser extends User {
  teamId?: string;
  displayName: string | null;
}

interface AuthContextType {
  user: ExtendedUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<UserCredential | void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, db, googleProvider } = useFirebase();
  const [user, setUser] = useState<ExtendedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        
        // Use an error handler for the Firestore listener
        const unsubUser = onSnapshot(userRef, 
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setUser({ ...currentUser, teamId: data.teamId } as ExtendedUser);
            } else {
              // Create user profile if it doesn't exist
              setDoc(userRef, {
                uid: currentUser.uid,
                displayName: currentUser.displayName,
                email: currentUser.email,
                photoURL: currentUser.photoURL,
                totalMatches: 0,
                totalWins: 0,
                totalLosses: 0,
                createdAt: serverTimestamp(),
              }, { merge: true }).catch(err => {
                console.error("Error creating user profile:", err);
              });
              setUser(currentUser as ExtendedUser);
            }
            setLoading(false);
          },
          (error) => {
            console.error("Firestore connection error in AuthContext:", error);
            // If Firestore fails, we still have the Auth user
            setUser(currentUser as ExtendedUser);
            setLoading(false);
            
            if (error.code === 'unavailable' || error.message.includes('offline')) {
              toast({
                variant: "destructive",
                title: "Firestore Offline",
                description: "Could not connect to the database. Please ensure Firestore is enabled in your console.",
              });
            }
          }
        );
        return () => unsubUser();
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [auth, db, toast]);

  const signInWithGoogle = async () => {
    try {
      return await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Auth Error",
        description: error.message,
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
};

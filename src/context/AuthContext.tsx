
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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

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
        
        const unsubUser = onSnapshot(userRef, 
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setUser({ ...currentUser, teamId: data.teamId } as ExtendedUser);
            } else {
              const userData = {
                uid: currentUser.uid,
                displayName: currentUser.displayName,
                email: currentUser.email,
                photoURL: currentUser.photoURL,
                totalMatches: 0,
                totalWins: 0,
                totalLosses: 0,
                createdAt: serverTimestamp(),
              };

              setDoc(userRef, userData, { merge: true })
                .catch(async (serverError) => {
                  const permissionError = new FirestorePermissionError({
                    path: userRef.path,
                    operation: 'write',
                    requestResourceData: userData,
                  } satisfies SecurityRuleContext);
                  errorEmitter.emit('permission-error', permissionError);
                });
              setUser(currentUser as ExtendedUser);
            }
            setLoading(false);
          },
          async (error) => {
            if (error.code === 'permission-denied') {
              const permissionError = new FirestorePermissionError({
                path: userRef.path,
                operation: 'get',
              } satisfies SecurityRuleContext);
              errorEmitter.emit('permission-error', permissionError);
            }
            
            setUser(currentUser as ExtendedUser);
            setLoading(false);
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

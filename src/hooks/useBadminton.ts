
"use client";

import { useEffect, useState } from "react";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  where, 
  limit,
  Timestamp
} from "firebase/firestore";
import { useFirebase } from "@/firebase";

export function useSessions() {
  const { db } = useFirebase();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "sessions"), orderBy("date", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSessions(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [db]);

  return { sessions, loading };
}

export function useMatches(sessionId?: string) {
  const { db } = useFirebase();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, "matches"), orderBy("createdAt", "desc"));
    if (sessionId) {
      q = query(collection(db, "matches"), where("sessionId", "==", sessionId), orderBy("createdAt", "desc"));
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMatches(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [db, sessionId]);

  return { matches, loading };
}

export function useLeaderboard() {
  const { db } = useFirebase();
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "users"), where("totalMatches", ">=", 1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => {
        const data = doc.data();
        const winRatio = data.totalMatches > 0 ? (data.totalWins / data.totalMatches) : 0;
        return { id: doc.id, ...data, winRatio };
      });
      
      // Sort client side for flexibility
      docs.sort((a, b) => b.winRatio - a.winRatio || b.totalMatches - a.totalMatches);
      setPlayers(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [db]);

  return { players, loading };
}

export function useRSVPs(sessionId?: string) {
  const { db } = useFirebase();
  const [rsvps, setRsvps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    const q = query(collection(db, "rsvps"), where("sessionId", "==", sessionId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRsvps(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [db, sessionId]);

  return { rsvps, loading };
}

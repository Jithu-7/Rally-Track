
"use client";

import { useEffect, useState } from "react";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  where, 
  doc 
} from "firebase/firestore";
import { useFirebase } from "@/firebase";

export function useTeam(teamId?: string) {
  const { db } = useFirebase();
  const [team, setTeam] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) {
      setLoading(false);
      return;
    }
    const unsub = onSnapshot(doc(db, "teams", teamId), 
      (docSnap) => {
        setTeam(docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching team:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [db, teamId]);

  return { team, loading };
}

export function useTeamSessions(teamId?: string) {
  const { db } = useFirebase();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) {
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "teams", teamId, "sessions"),
      orderBy("date", "desc")
    );
    const unsub = onSnapshot(q, 
      (snapshot) => {
        setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching sessions:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [db, teamId]);

  return { sessions, loading };
}

export function useSessionAttendance(teamId?: string, sessionId?: string) {
  const { db } = useFirebase();
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId || !sessionId) {
      setLoading(false);
      return;
    }
    const q = collection(db, "teams", teamId, "sessions", sessionId, "attendance");
    const unsub = onSnapshot(q, 
      (snapshot) => {
        setAttendance(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching attendance:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [db, teamId, sessionId]);

  return { attendance, loading };
}

export function useSessionMatches(teamId?: string, sessionId?: string) {
  const { db } = useFirebase();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId || !sessionId) {
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "teams", teamId, "sessions", sessionId, "matches"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, 
      (snapshot) => {
        setMatches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching matches:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [db, teamId, sessionId]);

  return { matches, loading };
}

export function useTeamMembers(teamId?: string) {
  const { db } = useFirebase();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) {
      setLoading(false);
      return;
    }
    const q = query(collection(db, "users"), where("teamId", "==", teamId));
    const unsub = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => {
          const d = doc.data();
          const winRatio = d.totalMatches > 0 ? (d.totalWins / d.totalMatches) : 0;
          return { id: doc.id, ...d, winRatio };
        });
        data.sort((a, b) => b.winRatio - a.winRatio);
        setMembers(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching members:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [db, teamId]);

  return { members, loading };
}

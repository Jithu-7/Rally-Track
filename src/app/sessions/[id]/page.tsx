
"use client";

import { useParams } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFirebase } from "@/firebase";
import { useSessionAttendance, useSessionMatches, useTeamMembers } from "@/hooks/useRally";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Check, X, HelpCircle, Loader2, Trophy, Users, Plus } from "lucide-react";
import { doc, setDoc, serverTimestamp, onSnapshot, collection, addDoc, runTransaction, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SessionDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const { db } = useFirebase();
  const { toast } = useToast();
  
  const [session, setSession] = useState<any>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  useEffect(() => {
    if (!user?.teamId) return;
    const unsub = onSnapshot(doc(db, "teams", user.teamId, "sessions", id), (docSnap) => {
      setSession(docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null);
      setSessionLoading(false);
    });
    return () => unsub();
  }, [db, id, user?.teamId]);

  const { attendance, loading: attendLoading } = useSessionAttendance(user?.teamId!, id);
  const { matches, loading: matchesLoading } = useSessionMatches(user?.teamId!, id);
  const { members } = useTeamMembers(user?.teamId);

  const handleRSVP = async (status: string) => {
    if (!user?.teamId) return;
    try {
      await setDoc(doc(db, "teams", user.teamId, "sessions", id, "attendance", user.uid), {
        userId: user.uid,
        displayName: user.displayName,
        status,
        updatedAt: serverTimestamp(),
      });
      toast({ title: "RSVP Sent", description: `Marked as ${status}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to update RSVP." });
    }
  };

  const currentUserRSVP = attendance.find(a => a.id === user?.uid);

  if (sessionLoading || attendLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-4xl">
      <Navigation />

      <header className="mb-8 space-y-1">
        <h2 className="text-3xl font-black tracking-tight">{session?.location}</h2>
        <p className="text-muted-foreground text-lg">
          {session?.date ? format(new Date(session.date), "EEEE, MMMM do · p") : ""}
        </p>
      </header>

      {/* RSVP Section */}
      <Card className="mb-8 border-none shadow-xl bg-secondary/20">
        <CardContent className="p-6">
          <p className="text-sm font-bold mb-4 text-center text-muted-foreground uppercase tracking-widest">Will you attend?</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { status: 'going', label: 'Going', icon: Check, color: 'bg-green-500' },
              { status: 'maybe', label: 'Maybe', icon: HelpCircle, color: 'bg-yellow-500' },
              { status: 'not_going', label: 'No', icon: X, color: 'bg-red-500' },
            ].map((btn) => {
              const isActive = currentUserRSVP?.status === btn.status;
              const Icon = btn.icon;
              return (
                <Button
                  key={btn.status}
                  variant={isActive ? "default" : "outline"}
                  className={cn(
                    "flex flex-col h-20 gap-2 rounded-2xl transition-all",
                    isActive && "ring-2 ring-primary ring-offset-2"
                  )}
                  onClick={() => handleRSVP(btn.status)}
                >
                  <Icon className={cn("h-6 w-6", isActive ? "text-white" : "text-muted-foreground")} />
                  <span className="text-xs font-bold">{btn.label}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="matches" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 rounded-2xl h-12 p-1">
          <TabsTrigger value="matches" className="rounded-xl font-bold">Matches</TabsTrigger>
          <TabsTrigger value="attendance" className="rounded-xl font-bold">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="space-y-6">
          <MatchModal teamId={user?.teamId!} sessionId={id} members={members} />
          
          <div className="space-y-4">
            {matches.map((m) => (
              <Card key={m.id} className="border-none shadow-lg overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between text-center gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-center -space-x-2">
                        {m.teamA.map((uid: string) => (
                          <Avatar key={uid} className="h-8 w-8 ring-2 ring-background border">
                            <AvatarFallback className="text-[10px]">P</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <span className={cn("text-4xl font-black", m.winner === 'A' ? "text-primary" : "text-muted-foreground/30")}>
                        {m.scoreA}
                      </span>
                    </div>
                    <div className="px-3 py-1 bg-secondary rounded-full text-[10px] font-black uppercase text-muted-foreground">VS</div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-center -space-x-2">
                        {m.teamB.map((uid: string) => (
                          <Avatar key={uid} className="h-8 w-8 ring-2 ring-background border">
                            <AvatarFallback className="text-[10px]">P</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <span className={cn("text-4xl font-black", m.winner === 'B' ? "text-primary" : "text-muted-foreground/30")}>
                        {m.scoreB}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          <div className="grid grid-cols-2 gap-4">
            {attendance.map((a) => (
              <div key={a.id} className="flex items-center gap-3 p-4 bg-card rounded-2xl border shadow-sm">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{a.displayName?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{a.displayName}</p>
                  <Badge variant={a.status === 'going' ? 'default' : 'secondary'} className="text-[10px] h-4">
                    {a.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MatchModal({ teamId, sessionId, members }: { teamId: string, sessionId: string, members: any[] }) {
  const { user } = useAuth();
  const { db } = useFirebase();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [teamA, setTeamA] = useState<string[]>([]);
  const [teamB, setTeamB] = useState<string[]>([]);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const togglePlayer = (uid: string) => {
    if (teamA.includes(uid)) setTeamA(prev => prev.filter(i => i !== uid));
    else if (teamB.includes(uid)) setTeamB(prev => prev.filter(i => i !== uid));
    else {
      if (teamA.length < 2) setTeamA(prev => [...prev, uid]);
      else if (teamB.length < 2) setTeamB(prev => [...prev, uid]);
    }
  };

  const handleLogMatch = async () => {
    if (teamA.length !== 2 || teamB.length !== 2) return;
    setSubmitting(true);
    try {
      const winner = scoreA > scoreB ? 'A' : 'B';
      const winners = winner === 'A' ? teamA : teamB;
      const losers = winner === 'A' ? teamB : teamA;

      await runTransaction(db, async (tx) => {
        const matchRef = doc(collection(db, "teams", teamId, "sessions", sessionId, "matches"));
        tx.set(matchRef, {
          teamA, teamB, scoreA, scoreB, winner,
          loggedBy: user?.uid,
          createdAt: serverTimestamp()
        });

        winners.forEach(uid => {
          tx.update(doc(db, "users", uid), {
            totalMatches: increment(1),
            totalWins: increment(1)
          });
        });

        losers.forEach(uid => {
          tx.update(doc(db, "users", uid), {
            totalMatches: increment(1),
            totalLosses: increment(1)
          });
        });
      });

      setOpen(false);
      toast({ title: "Match Logged" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error logging match" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full h-16 rounded-2xl text-lg font-black gap-2 shadow-xl">
          <Plus className="h-6 w-6" /> Log New Match
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black">Score Keeper</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 text-center">
              <Label className="text-[10px] uppercase font-bold tracking-widest">Team A</Label>
              <Input type="number" value={scoreA} onChange={e => setScoreA(parseInt(e.target.value))} className="text-center text-3xl font-black h-16 rounded-2xl" />
            </div>
            <div className="space-y-2 text-center">
              <Label className="text-[10px] uppercase font-bold tracking-widest">Team B</Label>
              <Input type="number" value={scoreB} onChange={e => setScoreB(parseInt(e.target.value))} className="text-center text-3xl font-black h-16 rounded-2xl" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Select Players (2 vs 2)</Label>
            <div className="grid grid-cols-2 gap-2">
              {members.map(m => {
                const isA = teamA.includes(m.id);
                const isB = teamB.includes(m.id);
                return (
                  <Button
                    key={m.id}
                    variant={isA ? "default" : isB ? "secondary" : "outline"}
                    className="h-14 rounded-xl justify-start gap-2 text-xs"
                    onClick={() => togglePlayer(m.id)}
                  >
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={m.photoURL} />
                      <AvatarFallback>{m.displayName[0]}</AvatarFallback>
                    </Avatar>
                    <span className="truncate">{m.displayName}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Button className="w-full h-14 rounded-2xl font-black text-lg" disabled={submitting} onClick={handleLogMatch}>
            {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : "Save Match Result"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

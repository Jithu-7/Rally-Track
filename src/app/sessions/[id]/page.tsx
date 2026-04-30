
"use client";

import { useParams } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFirebase } from "@/firebase";
import { useRSVPs, useMatches } from "@/hooks/useBadminton";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Check, X, HelpCircle, Loader2, Trophy, Users } from "lucide-react";
import { doc, setDoc, serverTimestamp, onSnapshot } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { MatchLogger } from "@/components/MatchLogger";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function SessionDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const { db } = useFirebase();
  const { rsvps, loading: rsvpLoading } = useRSVPs(id);
  const { matches, loading: matchesLoading } = useMatches(id);
  const { toast } = useToast();
  const [session, setSession] = useState<any>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "sessions", id), (doc) => {
      setSession({ id: doc.id, ...doc.data() });
      setSessionLoading(false);
    });
    return () => unsub();
  }, [db, id]);

  const currentUserRSVP = rsvps.find(r => r.uid === user?.uid);
  
  const attendees = useMemo(() => {
    const going = rsvps.filter(r => r.status === 'going');
    const maybe = rsvps.filter(r => r.status === 'maybe');
    const notGoing = rsvps.filter(r => r.status === 'not_going');
    return { going, maybe, notGoing };
  }, [rsvps]);

  const handleRSVP = async (status: string) => {
    if (!user) return;
    try {
      const rsvpId = `${id}_${user.uid}`;
      setDoc(doc(db, "rsvps", rsvpId), {
        sessionId: id,
        uid: user.uid,
        status,
        displayName: user.displayName,
        photoURL: user.photoURL,
        updatedAt: serverTimestamp(),
      });
      toast({ title: "RSVP Updated", description: `You marked yourself as ${status.replace('_', ' ')}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to update RSVP." });
    }
  };

  if (sessionLoading || rsvpLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-4xl">
      <Navigation />

      <header className="mb-8 flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">{session?.location || "Loading..."}</h2>
          <p className="text-muted-foreground">
            {session?.date ? format(session.date.toDate(), "EEEE, MMMM do · p") : ""}
          </p>
        </div>
      </header>

      {/* RSVP Picker */}
      <Card className="mb-8 border-none shadow-lg overflow-hidden bg-secondary/50">
        <CardContent className="p-6">
          <p className="text-sm font-semibold mb-4 text-center">Are you going?</p>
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
                    isActive ? "shadow-md ring-2 ring-primary ring-offset-2" : "bg-background"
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

      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 rounded-2xl h-12 p-1">
          <TabsTrigger value="attendance" className="rounded-xl font-bold">
            <Users className="h-4 w-4 mr-2" />
            Attendance ({attendees.going.length})
          </TabsTrigger>
          <TabsTrigger value="matches" className="rounded-xl font-bold">
            <Trophy className="h-4 w-4 mr-2" />
            Matches ({matches.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          {/* Attendees Lists */}
          <div className="space-y-8">
            <section>
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Confirmed ({attendees.going.length})</h3>
              <div className="grid grid-cols-2 gap-4">
                {attendees.going.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-3 bg-card rounded-2xl shadow-sm border">
                    <Avatar className="h-10 w-10 border-2 border-green-500/20">
                      <AvatarImage src={p.photoURL} />
                      <AvatarFallback>{p.displayName?.[0]}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-bold truncate">{p.displayName}</span>
                  </div>
                ))}
              </div>
            </section>

            {attendees.maybe.length > 0 && (
              <section>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Interested ({attendees.maybe.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {attendees.maybe.map((p) => (
                    <Badge key={p.id} variant="secondary" className="px-3 py-1.5 rounded-full text-xs font-medium border">
                      {p.displayName}
                    </Badge>
                  ))}
                </div>
              </section>
            )}
          </div>
        </TabsContent>

        <TabsContent value="matches" className="space-y-6">
          {/* Match Creation Button */}
          <MatchLogger sessionId={id} goingPlayers={attendees.going} />

          {/* Match History */}
          <div className="space-y-4">
            {matches.map((m) => (
              <Card key={m.id} className="border-none shadow-sm bg-card overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 text-center space-y-1">
                      <div className="flex justify-center -space-x-2 mb-1">
                        {m.teamA?.map((uid: string, i: number) => (
                          <Avatar key={uid} className="h-8 w-8 ring-2 ring-background">
                            <AvatarFallback className="text-[10px]">{m.teamANames?.[i]?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <p className="font-bold text-xs truncate max-w-[100px] mx-auto">
                        {m.teamANames?.join(' & ') || 'Team A'}
                      </p>
                      <span className={cn("text-3xl font-black block", m.winningTeam === 'A' ? "text-primary" : "text-muted-foreground/30")}>
                        {m.scoreA}
                      </span>
                    </div>
                    
                    <div className="flex flex-col items-center gap-2">
                      <div className="px-3 py-1 bg-secondary rounded-full text-[10px] font-black uppercase text-muted-foreground">VS</div>
                      <div className="text-[10px] text-muted-foreground font-medium">
                        {m.createdAt ? format(m.createdAt.toDate(), "p") : ""}
                      </div>
                    </div>

                    <div className="flex-1 text-center space-y-1">
                      <div className="flex justify-center -space-x-2 mb-1">
                        {m.teamB?.map((uid: string, i: number) => (
                          <Avatar key={uid} className="h-8 w-8 ring-2 ring-background">
                            <AvatarFallback className="text-[10px]">{m.teamBNames?.[i]?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <p className="font-bold text-xs truncate max-w-[100px] mx-auto">
                        {m.teamBNames?.join(' & ') || 'Team B'}
                      </p>
                      <span className={cn("text-3xl font-black block", m.winningTeam === 'B' ? "text-primary" : "text-muted-foreground/30")}>
                        {m.scoreB}
                      </span>
                    </div>
                  </div>
                  {m.aiInsight && (
                    <p className="mt-4 pt-4 border-t text-[11px] italic text-muted-foreground leading-relaxed">
                      " {m.aiInsight} "
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
            
            {matches.length === 0 && (
              <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-3xl">
                No matches recorded yet. Start playing!
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

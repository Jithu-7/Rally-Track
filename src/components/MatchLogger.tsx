"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Plus, Minus, Loader2, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { collection, addDoc, serverTimestamp, runTransaction, doc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { suggestBalancedTeams } from "@/ai/flows/suggest-balanced-teams";
import { generatePostMatchInsights } from "@/ai/flows/generate-post-match-insights";

interface Player {
  uid: string;
  displayName: string;
  photoURL?: string;
  winRatio?: number;
}

export function MatchLogger({ sessionId, goingPlayers }: { sessionId: string, goingPlayers: any[] }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [teamA, setTeamA] = useState<string[]>([]);
  const [teamB, setTeamB] = useState<string[]>([]);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isBalancing, setIsBalancing] = useState(false);

  const handleSelectPlayer = (uid: string) => {
    if (teamA.includes(uid)) {
      setTeamA(prev => prev.filter(id => id !== uid));
    } else if (teamB.includes(uid)) {
      setTeamB(prev => prev.filter(id => id !== uid));
    } else {
      if (teamA.length < 2) {
        setTeamA(prev => [...prev, uid]);
      } else if (teamB.length < 2) {
        setTeamB(prev => [...prev, uid]);
      }
    }
  };

  const balanceTeams = async () => {
    if (goingPlayers.length < 4) {
      toast({ title: "Not enough players", description: "Need at least 4 confirmed players." });
      return;
    }
    try {
      setIsBalancing(true);
      const playersForAi = goingPlayers.map(p => ({
        uid: p.uid,
        displayName: p.displayName,
        winRatio: p.winRatio || 0.5
      })).slice(0, 10); // Limit to top 10 for AI efficiency

      const result = await suggestBalancedTeams({ availablePlayers: playersForAi });
      setTeamA(result.teamA.map(p => p.uid));
      setTeamB(result.teamB.map(p => p.uid));
      toast({ title: "Teams Balanced", description: "AI suggested optimal pairings based on stats." });
    } catch (error) {
      toast({ variant: "destructive", title: "Balance Failed", description: "Could not suggest teams." });
    } finally {
      setIsBalancing(false);
    }
  };

  const handleLogMatch = async () => {
    if (!user || teamA.length !== 2 || teamB.length !== 2) return;
    if (scoreA === scoreB) {
      toast({ title: "Draw not allowed", description: "Badminton matches must have a winner." });
      return;
    }

    try {
      setLoading(true);
      const winningTeam = scoreA > scoreB ? 'A' : 'B';
      const winners = winningTeam === 'A' ? teamA : teamB;
      const losers = winningTeam === 'A' ? teamB : teamA;

      const teamANames = teamA.map(id => goingPlayers.find(p => p.uid === id)?.displayName || 'Player');
      const teamBNames = teamB.map(id => goingPlayers.find(p => p.uid === id)?.displayName || 'Player');

      const matchRef = collection(db, "matches");
      const matchDoc = {
        sessionId,
        teamA,
        teamB,
        teamANames,
        teamBNames,
        scoreA,
        scoreB,
        winningTeam,
        loggedBy: user.uid,
        createdAt: serverTimestamp(),
      };

      // Atomic update for stats
      await runTransaction(db, async (transaction) => {
        // Log match
        const newMatchDoc = doc(matchRef);
        transaction.set(newMatchDoc, matchDoc);

        // Update winners
        winners.forEach(uid => {
          const userRef = doc(db, "users", uid);
          transaction.update(userRef, {
            totalMatches: increment(1),
            totalWins: increment(1)
          });
        });

        // Update losers
        losers.forEach(uid => {
          const userRef = doc(db, "users", uid);
          transaction.update(userRef, {
            totalMatches: increment(1),
            totalLosses: increment(1)
          });
        });
      });

      // Try generate AI insights in background/parallelish
      try {
        const insights = await generatePostMatchInsights({
          matchId: "new",
          teamA: teamA.map(id => ({ uid: id, displayName: goingPlayers.find(p => p.uid === id)?.displayName })),
          teamB: teamB.map(id => ({ uid: id, displayName: goingPlayers.find(p => p.uid === id)?.displayName })),
          scoreA,
          scoreB,
          winningTeam
        });
        // We'd ideally update the match doc here, but for simplicity we'll just toast or leave it
      } catch (e) { /* ignore */ }

      setOpen(false);
      setTeamA([]);
      setTeamB([]);
      setScoreA(0);
      setScoreB(0);
      toast({ title: "Match Logged", description: "Statistics have been updated." });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to log", description: "Database error occurred." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full h-16 rounded-2xl shadow-xl flex items-center justify-center gap-3 text-lg font-bold">
          <Plus className="h-6 w-6" />
          Log Match
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] h-[90vh] flex flex-col p-0 rounded-t-3xl sm:rounded-3xl overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-black">Record Match</DialogTitle>
            <Button variant="ghost" size="sm" onClick={balanceTeams} disabled={isBalancing} className="rounded-full gap-2">
              <Wand2 className="h-4 w-4 text-primary" />
              {isBalancing ? "..." : "Balance"}
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-8">
          {/* Score Entry */}
          <div className="grid grid-cols-2 gap-8 items-center justify-center py-4 bg-secondary/30 rounded-3xl">
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Team A</span>
              <div className="flex items-center gap-3">
                <Button size="icon" variant="outline" className="h-10 w-10 rounded-full" onClick={() => setScoreA(Math.max(0, scoreA - 1))}><Minus /></Button>
                <span className="text-5xl font-black min-w-[50px] text-center">{scoreA}</span>
                <Button size="icon" variant="outline" className="h-10 w-10 rounded-full" onClick={() => setScoreA(scoreA + 1)}><Plus /></Button>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2 border-l border-border/50">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Team B</span>
              <div className="flex items-center gap-3">
                <Button size="icon" variant="outline" className="h-10 w-10 rounded-full" onClick={() => setScoreB(Math.max(0, scoreB - 1))}><Minus /></Button>
                <span className="text-5xl font-black min-w-[50px] text-center">{scoreB}</span>
                <Button size="icon" variant="outline" className="h-10 w-10 rounded-full" onClick={() => setScoreB(scoreB + 1)}><Plus /></Button>
              </div>
            </div>
          </div>

          {/* Team Selection */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Select Players</h4>
            <div className="grid grid-cols-2 gap-4">
              {goingPlayers.map((p) => {
                const isTeamA = teamA.includes(p.uid);
                const isTeamB = teamB.includes(p.uid);
                const isSelected = isTeamA || isTeamB;

                return (
                  <button
                    key={p.uid}
                    onClick={() => handleSelectPlayer(p.uid)}
                    className={cn(
                      "flex flex-col items-center gap-3 p-4 rounded-3xl border-2 transition-all active:scale-95",
                      isTeamA ? "border-primary bg-primary/10" : 
                      isTeamB ? "border-accent bg-accent/10" : 
                      "border-transparent bg-secondary/50"
                    )}
                  >
                    <Avatar className="h-16 w-16 border-2 border-background">
                      <AvatarImage src={p.photoURL} />
                      <AvatarFallback className="text-xl">{p.displayName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold truncate max-w-full">{p.displayName}</span>
                      {isSelected && (
                        <Badge variant={isTeamA ? "default" : "secondary"} className="mt-1 text-[8px] h-4">
                          {isTeamA ? "Team A" : "Team B"}
                        </Badge>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-6 bg-background border-t">
          <Button 
            className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg" 
            disabled={teamA.length !== 2 || teamB.length !== 2 || loading}
            onClick={handleLogMatch}
          >
            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Confirm Results"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
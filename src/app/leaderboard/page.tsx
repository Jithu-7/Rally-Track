
"use client";

import { useAuth } from "@/context/AuthContext";
import { useTeamMembers } from "@/hooks/useRally";
import { Navigation } from "@/components/Navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Medal, Star, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const { members, loading } = useTeamMembers(user?.teamId);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-2xl">
      <Navigation />
      
      <header className="mb-8">
        <h2 className="text-3xl font-black tracking-tight">Leaderboard</h2>
        <p className="text-muted-foreground">Team rankings by win ratio</p>
      </header>

      <div className="space-y-3">
        {members.map((player, index) => {
          const rank = index + 1;
          return (
            <Card key={player.id} className={cn(
              "border-none shadow-sm transition-all overflow-hidden",
              rank === 1 && "bg-gradient-to-r from-yellow-500/10 to-background border-l-4 border-l-yellow-500",
              rank === 2 && "border-l-4 border-l-slate-400",
              rank === 3 && "border-l-4 border-l-amber-600"
            )}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-8 flex items-center justify-center">
                  {rank === 1 ? <Trophy className="h-6 w-6 text-yellow-500" /> :
                   rank === 2 ? <Medal className="h-6 w-6 text-slate-400" /> :
                   rank === 3 ? <Star className="h-6 w-6 text-amber-600" /> :
                   <span className="text-sm font-bold text-muted-foreground">#{rank}</span>}
                </div>
                
                <Avatar className="h-12 w-12 border shadow-sm">
                  <AvatarImage src={player.photoURL} />
                  <AvatarFallback>{player.displayName?.[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate">{player.displayName}</h4>
                  <p className="text-xs text-muted-foreground">{player.totalMatches} Matches · {player.totalWins}W {player.totalLosses}L</p>
                </div>

                <div className="text-right">
                  <div className="text-xl font-black text-primary">{(player.winRatio * 100).toFixed(0)}%</div>
                  <div className="text-[8px] uppercase font-black text-muted-foreground tracking-widest">Ratio</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

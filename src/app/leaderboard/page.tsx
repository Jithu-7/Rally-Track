"use client";

import { useLeaderboard } from "@/hooks/useBadminton";
import { Navigation } from "@/components/Navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Medal, Star, Info, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LeaderboardPage() {
  const { players, loading } = useLeaderboard();

  // Filter for the actual leaderboard (min 5 matches)
  const rankedPlayers = players.filter(p => p.totalMatches >= 5);
  // Filter for others
  const casualPlayers = players.filter(p => p.totalMatches < 5);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-2xl">
      <Navigation />
      
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Leaderboard</h2>
        <p className="text-muted-foreground">The group's elite performers</p>
      </header>

      <Tabs defaultValue="ranked" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 rounded-2xl h-12 p-1">
          <TabsTrigger value="ranked" className="rounded-xl font-bold">Pro (5+ matches)</TabsTrigger>
          <TabsTrigger value="casual" className="rounded-xl font-bold">Casual</TabsTrigger>
        </TabsList>

        <TabsContent value="ranked" className="space-y-4">
          {rankedPlayers.length > 0 ? (
            <div className="space-y-3">
              {rankedPlayers.map((player, index) => {
                const rank = index + 1;
                const isTop3 = rank <= 3;

                return (
                  <Card key={player.id} className={cn(
                    "border-none shadow-sm transition-all overflow-hidden",
                    rank === 1 && "bg-gradient-to-r from-yellow-500/10 to-background border-l-4 border-l-yellow-500",
                    rank === 2 && "border-l-4 border-l-slate-400",
                    rank === 3 && "border-l-4 border-l-amber-600"
                  )}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 flex items-center justify-center">
                        {rank === 1 ? <Trophy className="h-6 w-6 text-yellow-500" /> :
                         rank === 2 ? <Medal className="h-6 w-6 text-slate-400" /> :
                         rank === 3 ? <Star className="h-6 w-6 text-amber-600" /> :
                         <span className="text-sm font-bold text-muted-foreground">#{rank}</span>}
                      </div>
                      
                      <Avatar className="h-12 w-12 ring-2 ring-background border shadow-sm">
                        <AvatarImage src={player.photoURL} />
                        <AvatarFallback>{player.displayName?.[0]}</AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold truncate">{player.displayName}</h4>
                        <p className="text-xs text-muted-foreground">{player.totalMatches} matches · {player.totalWins}W {player.totalLosses}L</p>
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
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 border-2 border-dashed rounded-3xl">
              <Info className="h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">Play at least 5 matches to appear on the official leaderboard.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="casual">
          <div className="space-y-3">
            {casualPlayers.map((player) => (
              <Card key={player.id} className="border-none shadow-sm opacity-80">
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={player.photoURL} />
                    <AvatarFallback>{player.displayName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold truncate">{player.displayName}</h4>
                    <p className="text-xs text-muted-foreground">{player.totalMatches} matches played</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-muted-foreground">{(player.winRatio * 100).toFixed(0)}%</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
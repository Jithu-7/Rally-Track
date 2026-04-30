"use client";

import { useAuth } from "@/context/AuthContext";
import { useSessions, useLeaderboard, useMatches } from "@/hooks/useBadminton";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Calendar, Zap, ArrowRight, LogIn } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const { sessions, loading: sessionsLoading } = useSessions();
  const { players, loading: leaderboardLoading } = useLeaderboard();
  const { matches, loading: matchesLoading } = useMatches();

  if (authLoading) return null;

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="w-full max-w-sm space-y-8 text-center">
          <div className="relative inline-block">
            <div className="absolute -inset-4 bg-primary/20 blur-2xl rounded-full"></div>
            <Zap className="h-16 w-16 text-primary relative mx-auto" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Badminton Tracker</h1>
            <p className="text-muted-foreground text-lg">
              Track matches, rank up, and connect with your crew.
            </p>
          </div>
          <Button 
            size="lg" 
            className="w-full h-14 text-lg rounded-2xl shadow-xl hover:scale-[1.02] transition-transform"
            onClick={signInWithGoogle}
          >
            <LogIn className="mr-2 h-5 w-5" />
            Continue with Google
          </Button>
        </div>
      </div>
    );
  }

  const nextSession = sessions.find(s => s.date?.toDate() > new Date()) || sessions[0];
  const topPlayers = players.filter(p => p.totalMatches >= 5).slice(0, 3);
  const recentMatches = matches.slice(0, 3);

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-4xl md:pb-8">
      <Navigation />
      
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">Welcome back, {user.displayName?.split(' ')[0]}</p>
        </div>
        <Avatar className="h-12 w-12 border-2 border-primary/20 ring-4 ring-primary/5">
          <AvatarImage src={user.photoURL || ""} />
          <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
        </Avatar>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Next Session Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Next Session
            </h3>
            <Link href="/sessions" className="text-sm text-primary font-medium hover:underline">View all</Link>
          </div>
          {nextSession ? (
            <Link href={`/sessions/${nextSession.id}`}>
              <Card className="hover:ring-2 hover:ring-primary/20 transition-all border-none shadow-lg bg-primary text-primary-foreground overflow-hidden">
                <CardContent className="p-6 relative">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Calendar className="h-24 w-24" />
                  </div>
                  <div className="space-y-1 relative">
                    <p className="text-primary-foreground/80 font-medium">
                      {nextSession.date ? format(nextSession.date.toDate(), "EEEE, MMMM do") : "Upcoming"}
                    </p>
                    <h4 className="text-2xl font-bold">{nextSession.location || "Club Court"}</h4>
                    <p className="text-sm font-medium pt-2">
                      {nextSession.date ? format(nextSession.date.toDate(), "p") : ""}
                    </p>
                  </div>
                  <Button variant="secondary" className="mt-6 w-full rounded-xl font-bold">
                    RSVP Now
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ) : (
            <Card className="border-dashed flex flex-col items-center justify-center p-8 text-center">
              <p className="text-muted-foreground mb-4">No sessions scheduled yet.</p>
              <Button asChild variant="outline">
                <Link href="/sessions/new">Create Session</Link>
              </Button>
            </Card>
          )}
        </section>

        {/* Leaderboard Snapshot */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Top Players
            </h3>
            <Link href="/leaderboard" className="text-sm text-primary font-medium hover:underline">Full list</Link>
          </div>
          <Card className="shadow-lg border-none">
            <CardContent className="p-0">
              {topPlayers.length > 0 ? (
                <div className="divide-y">
                  {topPlayers.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-4 p-4">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-sm">
                        {i + 1}
                      </div>
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={p.photoURL} />
                        <AvatarFallback>{p.displayName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{p.displayName}</p>
                        <p className="text-xs text-muted-foreground">{p.totalMatches} matches</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{(p.winRatio * 100).toFixed(0)}%</p>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Win Ratio</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  Minimum 5 matches required.
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Recent Matches */}
        <section className="space-y-4 md:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent Match Results</h3>
          </div>
          <div className="grid gap-3">
            {recentMatches.map((m) => (
              <Card key={m.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex-1 text-right">
                    <p className="font-bold text-sm truncate">{m.teamANames?.join(' & ') || 'Team A'}</p>
                    <span className={cn("text-2xl font-black", m.winningTeam === 'A' ? "text-primary" : "text-muted-foreground/30")}>
                      {m.scoreA}
                    </span>
                  </div>
                  <div className="px-3 py-1 bg-secondary rounded-full text-[10px] font-bold uppercase text-muted-foreground">VS</div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-sm truncate">{m.teamBNames?.join(' & ') || 'Team B'}</p>
                    <span className={cn("text-2xl font-black", m.winningTeam === 'B' ? "text-primary" : "text-muted-foreground/30")}>
                      {m.scoreB}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
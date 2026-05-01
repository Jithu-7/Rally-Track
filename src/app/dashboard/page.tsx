
"use client";

import { useAuth } from "@/context/AuthContext";
import { useTeam, useTeamSessions, useTeamMembers } from "@/hooks/useRally";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Trophy, Users, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { team, loading: teamLoading } = useTeam(user?.teamId);
  const { sessions } = useTeamSessions(user?.teamId);
  const { members } = useTeamMembers(user?.teamId);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push("/");
    if (!authLoading && user && !user.teamId) router.push("/setup-team");
  }, [user, authLoading, router]);

  if (authLoading || teamLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  const upcomingSession = sessions.find(s => new Date(s.date) > new Date()) || sessions[0];
  const topPlayers = members.slice(0, 3);

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-4xl">
      <Navigation />
      
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight">{team?.teamName || "Team Hub"}</h2>
          <p className="text-muted-foreground">Welcome back, {user?.displayName?.split(' ')[0]}</p>
        </div>
        <Avatar className="h-12 w-12 border-2 border-primary/20">
          <AvatarImage src={user?.photoURL || ""} />
          <AvatarFallback>{user?.displayName?.[0]}</AvatarFallback>
        </Avatar>
      </header>

      <div className="grid gap-6">
        {/* Next Session Card */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Next Session
          </h3>
          {upcomingSession ? (
            <Link href={`/sessions/${upcomingSession.id}`}>
              <Card className="bg-primary text-primary-foreground border-none shadow-xl overflow-hidden hover:scale-[1.01] transition-transform">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-primary-foreground/80 font-medium">
                      {format(new Date(upcomingSession.date), "EEEE, MMM do")}
                    </p>
                    <h4 className="text-2xl font-black">{upcomingSession.location}</h4>
                  </div>
                  <ArrowRight className="h-8 w-8 opacity-50" />
                </CardContent>
              </Card>
            </Link>
          ) : (
            <Card className="border-dashed flex flex-col items-center justify-center p-8 text-center bg-card/50">
              <p className="text-muted-foreground mb-4">No sessions scheduled.</p>
              <Button asChild variant="outline" className="rounded-xl">
                <Link href="/sessions">Schedule One</Link>
              </Button>
            </Card>
          )}
        </section>

        <div className="grid grid-cols-2 gap-4">
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Team Stats</h3>
            <Card className="border-none shadow-lg bg-secondary/50">
              <CardContent className="p-4 space-y-4">
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-primary">{members.length}</span>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Players</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-primary">{sessions.length}</span>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Total Sessions</span>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Top Rank</h3>
            <Card className="border-none shadow-lg">
              <CardContent className="p-0 divide-y">
                {topPlayers.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-3 p-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={p.photoURL} />
                      <AvatarFallback>{p.displayName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{p.displayName}</p>
                      <p className="text-[10px] text-muted-foreground">{(p.winRatio * 100).toFixed(0)}% Win</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}

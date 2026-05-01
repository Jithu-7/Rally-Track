
"use client";

import { useAuth } from "@/context/AuthContext";
import { useSessions, useLeaderboard, useMatches } from "@/hooks/useBadminton";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Calendar, Zap, LogIn, Loader2, AlertCircle, UserRound, Copy } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user, loading: authLoading, signInWithGoogle, signInWithEmail, signUpWithEmail, signInGuest } = useAuth();
  const { sessions, loading: sessionsLoading } = useSessions();
  const { players, loading: leaderboardLoading } = useLeaderboard();
  const { matches, loading: matchesLoading } = useMatches();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentDomain, setCurrentDomain] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentDomain(window.location.hostname);
    }
    setNow(new Date());
  }, []);

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentDomain);
    toast({
      title: "Domain Copied",
      description: "Paste this into Firebase Authorized Domains.",
    });
  };

  if (!user) {
    const handleEmailLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      await signInWithEmail(email, password);
      setIsSubmitting(false);
    };

    const handleEmailSignUp = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      await signUpWithEmail(email, password, name);
      setIsSubmitting(false);
    };

    const handleGuestLogin = async () => {
      setIsSubmitting(true);
      await signInGuest();
      setIsSubmitting(false);
    };

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-2">
            <div className="relative inline-block mb-4">
              <div className="absolute -inset-4 bg-primary/20 blur-2xl rounded-full"></div>
              <Zap className="h-16 w-16 text-primary relative mx-auto" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Rally Track</h1>
            <p className="text-muted-foreground">
              Level up your local community.
            </p>
          </div>

          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground overflow-hidden">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle className="text-xs font-bold">Domain Setup Required</AlertTitle>
            <AlertDescription className="text-[10px] leading-tight flex flex-col gap-2">
              <p>Add this domain to Authorized Domains in Firebase Console &gt; Auth &gt; Settings:</p>
              <div className="flex items-center gap-2 bg-background/50 p-2 rounded border border-destructive/20">
                <code className="flex-1 truncate font-mono text-[9px]">{currentDomain}</code>
                <Button size="icon" variant="ghost" className="h-6 w-6" onClick={copyToClipboard}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </AlertDescription>
          </Alert>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-2xl h-12 mb-6">
              <TabsTrigger value="login" className="rounded-xl font-bold">Log In</TabsTrigger>
              <TabsTrigger value="signup" className="rounded-xl font-bold">Join Us</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="shuttler@example.com" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl h-12"
                  />
                </div>
                <Button type="submit" className="w-full h-12 rounded-xl font-bold" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleEmailSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <Input 
                    id="signup-name" 
                    placeholder="Lin Dan" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input 
                    id="signup-email" 
                    type="email" 
                    placeholder="shuttler@example.com" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input 
                    id="signup-password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl h-12"
                  />
                </div>
                <Button type="submit" className="w-full h-12 rounded-xl font-bold" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="space-y-3 pt-2">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground font-bold">Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <Button 
                variant="outline"
                size="lg" 
                className="w-full h-12 text-sm rounded-xl shadow-sm hover:bg-secondary/50 transition-colors font-semibold"
                onClick={signInWithGoogle}
                disabled={isSubmitting}
              >
                <LogIn className="mr-2 h-4 w-4" />
                Google Account
              </Button>

              <Button 
                variant="secondary"
                size="lg" 
                className="w-full h-12 text-sm rounded-xl shadow-sm transition-colors font-bold"
                onClick={handleGuestLogin}
                disabled={isSubmitting}
              >
                <UserRound className="mr-2 h-4 w-4" />
                Continue as Guest
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const nextSession = sessions.find(s => s.date && now && s.date.toDate() > now) || sessions[0];
  const topPlayers = players.filter(p => p.totalMatches >= 5).slice(0, 3);
  const recentMatches = matches.slice(0, 3);

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-4xl md:pb-8">
      <Navigation />
      
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Rally Track</h2>
          <p className="text-muted-foreground">Welcome back, {user.displayName?.split(' ')[0]}</p>
        </div>
        <Avatar className="h-12 w-12 border-2 border-primary/20 ring-4 ring-primary/5">
          <AvatarImage src={user.photoURL || ""} />
          <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
        </Avatar>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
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
                <Link href="/sessions">Create Session</Link>
              </Button>
            </Card>
          )}
        </section>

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

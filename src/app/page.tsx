
"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Zap, LogIn, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LandingPage() {
  const { user, loading, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (!user.teamId) {
        router.push("/setup-team");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, loading, router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-primary/10 via-background to-accent/5">
      <div className="w-full max-w-sm space-y-8 text-center">
        <div className="space-y-4">
          <div className="relative inline-block">
            <div className="absolute -inset-4 bg-primary/20 blur-2xl rounded-full"></div>
            <Zap className="h-20 w-20 text-primary relative mx-auto" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-foreground">Rally Track</h1>
          <p className="text-muted-foreground text-lg">
            The elite dashboard for your local badminton community.
          </p>
        </div>

        <div className="pt-8">
          <Button 
            size="lg" 
            className="w-full h-16 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20"
            onClick={signInWithGoogle}
          >
            <LogIn className="mr-2 h-6 w-6" />
            Continue with Google
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            Sign in to access your matches and team analytics.
          </p>
        </div>
      </div>
    </div>
  );
}

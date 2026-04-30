"use client";

import { useAuth } from "@/context/AuthContext";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, Settings, Award, History, TrendingUp } from "lucide-react";
import { useLeaderboard } from "@/hooks/useBadminton";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { players } = useLeaderboard();
  const router = useRouter();

  if (!user) return null;

  const userData = players.find(p => p.uid === user.uid);
  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-2xl">
      <Navigation />
      
      <header className="mb-8 flex flex-col items-center text-center space-y-4">
        <div className="relative">
          <div className="absolute -inset-2 bg-primary/20 blur-xl rounded-full"></div>
          <Avatar className="h-24 w-24 border-4 border-background shadow-xl relative">
            <AvatarImage src={user.photoURL || ""} />
            <AvatarFallback className="text-2xl">{user.displayName?.[0]}</AvatarFallback>
          </Avatar>
        </div>
        <div>
          <h2 className="text-2xl font-bold">{user.displayName}</h2>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="border-none shadow-sm bg-primary/5">
          <CardContent className="p-4 flex flex-col items-center">
            <span className="text-2xl font-black text-primary">{userData?.totalMatches || 0}</span>
            <span className="text-[10px] font-bold uppercase text-muted-foreground">Matches</span>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-green-500/5">
          <CardContent className="p-4 flex flex-col items-center">
            <span className="text-2xl font-black text-green-600">{userData?.totalWins || 0}</span>
            <span className="text-[10px] font-bold uppercase text-muted-foreground">Wins</span>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-red-500/5">
          <CardContent className="p-4 flex flex-col items-center">
            <span className="text-2xl font-black text-red-500">{userData?.totalLosses || 0}</span>
            <span className="text-[10px] font-bold uppercase text-muted-foreground">Losses</span>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Button variant="outline" className="w-full h-14 rounded-2xl justify-start gap-4 px-6 text-base font-medium">
          <Award className="h-5 w-5 text-primary" />
          Achievement Badges
        </Button>
        <Button variant="outline" className="w-full h-14 rounded-2xl justify-start gap-4 px-6 text-base font-medium">
          <History className="h-5 w-5 text-primary" />
          Personal History
        </Button>
        <Button variant="outline" className="w-full h-14 rounded-2xl justify-start gap-4 px-6 text-base font-medium">
          <TrendingUp className="h-5 w-5 text-primary" />
          Performance Insights
        </Button>
        <Button variant="outline" className="w-full h-14 rounded-2xl justify-start gap-4 px-6 text-base font-medium">
          <Settings className="h-5 w-5 text-primary" />
          Settings
        </Button>
        
        <Button 
          variant="destructive" 
          className="w-full h-14 rounded-2xl gap-4 text-base font-bold shadow-lg mt-8"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
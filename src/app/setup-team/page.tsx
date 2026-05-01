
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFirebase } from "@/firebase";
import { doc, setDoc, getDoc, arrayUnion, updateDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Users, PlusCircle, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export default function SetupTeamPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { db } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form states
  const [teamName, setTeamName] = useState("");
  const [teamId, setTeamId] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    } else if (!authLoading && user?.teamId) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName || !teamId || !password) return;
    
    setLoading(true);
    try {
      const normalizedId = teamId.toLowerCase().trim().replace(/\s+/g, '-');
      const teamRef = doc(db, "teams", normalizedId);
      
      // Attempt to check if team exists with a timeout/error handling
      let teamSnap;
      try {
        teamSnap = await getDoc(teamRef);
      } catch (err: any) {
        if (err.message.includes('offline') || err.code === 'unavailable') {
          throw new Error("Firestore is unavailable. Please check if it's enabled in your Firebase Console.");
        }
        throw err;
      }

      if (teamSnap.exists()) {
        toast({ variant: "destructive", title: "ID Taken", description: "This Team ID is already in use." });
        setLoading(false);
        return;
      }

      await setDoc(teamRef, {
        teamId: normalizedId,
        teamName,
        password, 
        members: [user.uid],
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, "users", user.uid), {
        teamId: normalizedId
      });

      toast({ title: "Team Created!", description: `Welcome to ${teamName}.` });
      router.push("/dashboard");
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId || !password) return;

    setLoading(true);
    try {
      const normalizedId = teamId.toLowerCase().trim();
      const teamRef = doc(db, "teams", normalizedId);
      
      let teamSnap;
      try {
        teamSnap = await getDoc(teamRef);
      } catch (err: any) {
        if (err.message.includes('offline') || err.code === 'unavailable') {
          throw new Error("Firestore is unavailable. Please ensure you have created the database in the Firebase Console.");
        }
        throw err;
      }

      if (!teamSnap.exists()) {
        toast({ variant: "destructive", title: "Not Found", description: "Team ID does not exist." });
        setLoading(false);
        return;
      }

      const teamData = teamSnap.data();
      if (teamData.password !== password) {
        toast({ variant: "destructive", title: "Invalid Password", description: "Incorrect team password." });
        setLoading(false);
        return;
      }

      await updateDoc(teamRef, {
        members: arrayUnion(user.uid)
      });

      await updateDoc(doc(db, "users", user.uid), {
        teamId: normalizedId
      });

      toast({ title: "Joined Team!", description: `Welcome to ${teamData.teamName}.` });
      router.push("/dashboard");
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-secondary/30">
      <div className="w-full max-w-md space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-black tracking-tighter text-primary">Rally Track</h1>
          <p className="text-muted-foreground">Welcome {user.displayName?.split(' ')[0]}! Setup your squad.</p>
        </header>

        <Tabs defaultValue="join" className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-2xl h-12 p-1 bg-background shadow-sm mb-6">
            <TabsTrigger value="join" className="rounded-xl font-bold">Join Team</TabsTrigger>
            <TabsTrigger value="create" className="rounded-xl font-bold">New Team</TabsTrigger>
          </TabsList>

          <TabsContent value="join">
            <Card className="border-none shadow-xl rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Join Existing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoinTeam} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="join-id">Team ID</Label>
                    <Input 
                      id="join-id" 
                      placeholder="e.g. downtown-flyers" 
                      required 
                      value={teamId}
                      onChange={e => setTeamId(e.target.value)}
                      className="rounded-xl h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="join-pass">Team Password</Label>
                    <Input 
                      id="join-pass" 
                      type="password" 
                      required 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="rounded-xl h-12"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 rounded-xl font-bold" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Join Team"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create">
            <Card className="border-none shadow-xl rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="h-5 w-5 text-primary" />
                  Create Squad
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateTeam} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="create-name">Team Name</Label>
                    <Input 
                      id="create-name" 
                      placeholder="e.g. The Shuttle Smashers" 
                      required 
                      value={teamName}
                      onChange={e => setTeamName(e.target.value)}
                      className="rounded-xl h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-id">Unique Team ID</Label>
                    <Input 
                      id="create-id" 
                      placeholder="e.g. smash-kings-2024" 
                      required 
                      value={teamId}
                      onChange={e => setTeamId(e.target.value)}
                      className="rounded-xl h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-pass">Secure Password</Label>
                    <Input 
                      id="create-pass" 
                      type="password" 
                      required 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="rounded-xl h-12"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 rounded-xl font-bold" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create & Join"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-center pt-4">
          <Button variant="ghost" className="text-muted-foreground" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}

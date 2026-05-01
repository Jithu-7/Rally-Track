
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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export default function SetupTeamPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { db } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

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
    const normalizedId = teamId.toLowerCase().trim().replace(/\s+/g, '-');
    const teamRef = doc(db, "teams", normalizedId);
    
    try {
      const teamSnap = await getDoc(teamRef);
      if (teamSnap.exists()) {
        toast({ variant: "destructive", title: "ID Taken", description: "This Team ID is already in use." });
        setLoading(false);
        return;
      }

      const teamData = {
        teamId: normalizedId,
        teamName,
        password, 
        members: [user.uid],
        createdAt: serverTimestamp(),
      };

      setDoc(teamRef, teamData)
        .then(async () => {
          const userRef = doc(db, "users", user.uid);
          const updateData = { teamId: normalizedId };
          
          updateDoc(userRef, updateData)
            .catch(async () => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: userRef.path,
                operation: 'update',
                requestResourceData: updateData
              }));
            });

          toast({ title: "Team Created!", description: `Welcome to ${teamName}.` });
          router.push("/dashboard");
        })
        .catch(async () => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: teamRef.path,
            operation: 'create',
            requestResourceData: teamData
          }));
        });

    } catch (e: any) {
      if (e.code === 'permission-denied') {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: teamRef.path,
          operation: 'get',
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId || !password) return;

    setLoading(true);
    const normalizedId = teamId.toLowerCase().trim();
    const teamRef = doc(db, "teams", normalizedId);
    
    try {
      const teamSnap = await getDoc(teamRef);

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

      const teamUpdate = { members: arrayUnion(user.uid) };
      updateDoc(teamRef, teamUpdate)
        .then(async () => {
          const userRef = doc(db, "users", user.uid);
          const userUpdate = { teamId: normalizedId };
          
          updateDoc(userRef, userUpdate)
            .catch(async () => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: userRef.path,
                operation: 'update',
                requestResourceData: userUpdate
              }));
            });

          toast({ title: "Joined Team!", description: `Welcome to ${teamData.teamName}.` });
          router.push("/dashboard");
        })
        .catch(async () => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: teamRef.path,
            operation: 'update',
            requestResourceData: teamUpdate
          }));
        });

    } catch (e: any) {
      if (e.code === 'permission-denied') {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: teamRef.path,
          operation: 'get',
        }));
      }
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
                    <Input id="join-id" placeholder="e.g. downtown-flyers" required value={teamId} onChange={e => setTeamId(e.target.value)} className="rounded-xl h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="join-pass">Team Password</Label>
                    <Input id="join-pass" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="rounded-xl h-12" />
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
                    <Input id="create-name" placeholder="e.g. The Shuttle Smashers" required value={teamName} onChange={e => setTeamName(e.target.value)} className="rounded-xl h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-id">Unique Team ID</Label>
                    <Input id="create-id" placeholder="e.g. smash-kings-2024" required value={teamId} onChange={e => setTeamId(e.target.value)} className="rounded-xl h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-pass">Secure Password</Label>
                    <Input id="create-pass" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="rounded-xl h-12" />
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

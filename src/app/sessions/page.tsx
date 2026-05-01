
"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFirebase } from "@/firebase";
import { useTeamSessions } from "@/hooks/useRally";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Calendar, MapPin, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function SessionsPage() {
  const { user } = useAuth();
  const { db } = useFirebase();
  const { sessions, loading } = useTeamSessions(user?.teamId);
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [newLocation, setNewLocation] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.teamId || !newDate || !newTime) return;

    try {
      setIsCreating(true);
      await addDoc(collection(db, "teams", user.teamId, "sessions"), {
        date: `${newDate}T${newTime}`,
        location: newLocation || "Main Court",
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });

      setNewLocation("");
      setNewDate("");
      setNewTime("");
      toast({ title: "Session Created", description: "Team schedule updated." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to create session." });
    } finally {
      setIsCreating(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto pt-6 px-4 pb-24 md:max-w-2xl">
      <Navigation />
      
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Sessions</h2>
          <p className="text-muted-foreground">Team match planning</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button size="icon" className="h-12 w-12 rounded-2xl shadow-lg">
              <Plus className="h-6 w-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-3xl">
            <DialogHeader>
              <DialogTitle>New Session</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSession} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" required value={newDate} onChange={e => setNewDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input id="time" type="time" required value={newTime} onChange={e => setNewTime(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" placeholder="e.g. Sports Hall" value={newLocation} onChange={e => setNewLocation(e.target.value)} />
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl" disabled={isCreating}>
                {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Session"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="space-y-4">
        {sessions.map((session) => {
          const date = new Date(session.date);
          const isPast = date < new Date();

          return (
            <Link key={session.id} href={`/sessions/${session.id}`}>
              <Card className={cn(
                "hover:ring-2 hover:ring-primary/20 transition-all border-none shadow-sm overflow-hidden",
                isPast && "opacity-60 grayscale"
              )}>
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-primary">
                      <Calendar className="h-4 w-4" />
                      {format(date, "EEE, MMM do")}
                    </div>
                    <h4 className="text-xl font-black">{session.location}</h4>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                      <MapPin className="h-3 w-3" />
                      {format(date, "p")}
                    </div>
                  </div>
                  <ChevronRight className="h-6 w-6 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

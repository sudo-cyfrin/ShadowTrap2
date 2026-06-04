"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { useAuth, useUser } from '@/firebase';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Terminal, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { user, loading: authLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user && !authLoading) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all required fields.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      toast({
        title: "Account Created",
        description: "Operator credentials provisioned successfully.",
      });
      
      router.push('/');
    } catch (error: any) {
      console.error("Signup error:", error);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An unexpected error occurred during registration.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Terminal className="w-12 h-12 text-primary animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />

      <Card className="w-full max-w-md glass-panel border-white/5 relative z-10 shadow-2xl">
        <CardHeader className="space-y-2 text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center glow-accent border border-accent/40">
              <UserPlus className="text-accent w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold tracking-tighter">
            PROVISION<span className="text-accent">ACCESS</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground uppercase tracking-[0.2em] font-bold">
            New Operator Registration
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                placeholder="Operator Name" 
                required 
                className="bg-white/5 border-white/10"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Work Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="name@agency.gov" 
                required 
                className="bg-white/5 border-white/10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Security Key (Password)</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="Min 6 characters"
                required 
                className="bg-white/5 border-white/10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-accent hover:bg-accent/80 text-white font-headline tracking-widest glow-accent h-12"
              disabled={isLoading}
            >
              {isLoading ? "PROVISIONING..." : "CREATE ACCOUNT"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pb-8">
          <p className="text-xs text-center text-muted-foreground">
            Already registered?{" "}
            <Link href="/login" className="text-accent font-bold hover:underline">
              Access Terminal
            </Link>
          </p>
          <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground uppercase font-bold tracking-tighter opacity-50">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            Infrastructure: Verified Node
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

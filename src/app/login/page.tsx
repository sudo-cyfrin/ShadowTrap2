
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { useAuth } from '@/firebase';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Terminal, ShieldCheck, Github, Chrome } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const router = useRouter();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Google Login Failed",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-[100px]" />

      <Card className="w-full max-w-md glass-panel border-white/5 relative z-10 shadow-2xl">
        <CardHeader className="space-y-2 text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center glow-primary border border-primary/40">
              <Terminal className="text-primary w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold tracking-tighter">
            SHADOW<span className="text-primary">TRAP</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground uppercase tracking-[0.2em] font-bold">
            Authorized Access Only
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Operator Email</Label>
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Security Key</Label>
                <Link href="#" className="text-[10px] text-primary hover:underline uppercase font-bold tracking-wider">
                  Forgot key?
                </Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                className="bg-white/5 border-white/10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/80 text-white font-headline tracking-widest glow-primary h-12"
              disabled={isLoading}
            >
              {isLoading ? "AUTHENTICATING..." : "INITIATE SESSION"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
              <span className="bg-card px-2 text-muted-foreground">Or federated login</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Button 
              variant="outline" 
              className="border-white/10 bg-white/5 hover:bg-white/10 h-12 gap-3"
              onClick={handleGoogleLogin}
              disabled={isLoading}
            >
              <Chrome className="w-4 h-4" />
              Sign in with Google
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pb-8">
          <p className="text-xs text-center text-muted-foreground">
            New operator?{" "}
            <Link href="/signup" className="text-primary font-bold hover:underline">
              Create Credentials
            </Link>
          </p>
          <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground uppercase font-bold tracking-tighter opacity-50">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            Encryption: AES-256 Bit
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

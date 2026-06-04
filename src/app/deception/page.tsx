
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Eye, ShieldAlert, Ghost } from "lucide-react";

export default function DeceptionPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">Deception Technology</h1>
            <p className="text-muted-foreground">Manage honeypots, breadcrumbs, and active decoys.</p>
          </div>
          <Card className="glass-panel border-white/5 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-6">
                <Ghost className="w-8 h-8 text-accent animate-bounce" />
              </div>
              <h2 className="text-xl font-headline font-bold">Honeypot Orchestrator Coming Soon</h2>
              <p className="text-muted-foreground max-w-md mx-auto mt-2">
                We are currently integrating the dynamic decoy generator to deploy virtual assets across your network topology.
              </p>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

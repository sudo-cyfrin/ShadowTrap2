
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Settings, Shield, Bell, Database, Terminal, User, BrainCircuit } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1200px] mx-auto w-full">
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">System Settings</h1>
            <p className="text-muted-foreground">Configure your ShadowTrap SOC environment and AI behavior.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="glass-panel border-white/5">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" /> Detection Engine
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Inline IPS Mode</Label>
                    <p className="text-xs text-muted-foreground">Enable active blocking via NFQUEUE.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Heuristic Analysis</Label>
                    <p className="text-xs text-muted-foreground">Apply AI behavioral modeling to traffic.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-white/5">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-accent" /> AI Analyst Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Auto-Investigation</Label>
                    <p className="text-xs text-muted-foreground">Trigger AI summary for critical alerts.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Verbose AI Logic</Label>
                    <p className="text-xs text-muted-foreground">Show detailed reasoning in chat.</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost">Reset Defaults</Button>
            <Button className="bg-primary text-white font-headline">SAVE CONFIGURATION</Button>
          </div>
        </main>
      </div>
    </div>
  );
}

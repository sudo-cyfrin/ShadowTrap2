
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Database, Laptop, Server, Smartphone, ShieldAlert, CheckCircle2, Clock } from "lucide-react";
import { useCollection, useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function IngestionPage() {
  const db = useFirestore();
  const { data: devices } = useCollection(db ? collection(db, 'devices') : null);

  const getDeviceIcon = (hostname: string) => {
    if (hostname?.toLowerCase().includes('srv')) return <Server className="w-5 h-5" />;
    if (hostname?.toLowerCase().includes('phone')) return <Smartphone className="w-5 h-5" />;
    return <Laptop className="w-5 h-5" />;
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">Data Ingestion</h1>
            <p className="text-muted-foreground">Monitoring virtual Access Point connections and packet streams.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Active Devices</p>
                    <p className="text-3xl font-headline font-bold">{devices?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Ingestion Status</p>
                    <p className="text-3xl font-headline font-bold">Healthy</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-panel border-white/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-accent/10 text-accent">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Uptime</p>
                    <p className="text-3xl font-headline font-bold">99.9%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="glass-panel border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Connected Devices (DHCP Leases)</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Asset</TableHead>
                    <TableHead className="text-muted-foreground">IP Address</TableHead>
                    <TableHead className="text-muted-foreground">MAC Address</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Last Seen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {devices?.map((device: any) => (
                    <TableRow key={device.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded bg-white/5">
                            {getDeviceIcon(device.hostname)}
                          </div>
                          <span>{device.hostname || 'Unknown Device'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{device.ip}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{device.mac}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          device.status === 'suspicious' 
                            ? "border-destructive/40 text-destructive bg-destructive/5"
                            : "border-emerald-500/40 text-emerald-500 bg-emerald-500/5"
                        }>
                          {device.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {device.last_seen ? new Date(device.last_seen).toLocaleString() : 'Just now'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!devices || devices.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">
                        No devices currently connected to Neo AP.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

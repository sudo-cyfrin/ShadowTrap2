
"use client";

import React from 'react';
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FileText, Download, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Compliance & Reporting</h1>
              <p className="text-muted-foreground">Executive summaries and technical audit logs.</p>
            </div>
            <Button className="bg-primary text-white">GENERATE REPORT</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['Daily SOC Activity', 'Monthly Compliance (ISO 27001)', 'Asset Inventory Audit'].map((name, i) => (
              <Card key={i} className="glass-panel border-white/5">
                <CardContent className="pt-6">
                  <div className="p-3 rounded-xl bg-white/5 w-fit mb-4">
                    <FileText className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-headline font-bold mb-4">{name}</h3>
                  <Button variant="outline" size="sm" className="w-full gap-2 text-xs">
                    <Download className="w-3 h-3" /> Download PDF
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

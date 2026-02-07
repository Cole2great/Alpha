import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, TrendingUp, ChevronRight, Play, Pause, PlusCircle, History } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

const generateChartData = (trend: number) => {
  return Array.from({ length: 20 }, (_, i) => ({
    value: 100 + (i * trend) + (Math.random() * 20 - 10)
  }));
};

export default function CopyTrading() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: traders = [], isLoading: tradersLoading } = useQuery<any[]>({ queryKey: ["/api/copy-trading/traders"] });
  const { data: subscriptions = [], isLoading: subsLoading } = useQuery<any[]>({ queryKey: ["/api/copy-trading/subscriptions"] });

  const subscribeMutation = useMutation({
    mutationFn: (data: { traderId: number; amount: number }) => apiRequest("POST", "/api/copy-trading/subscribe", data),
    onSuccess: () => {
      toast({ title: "Subscribed", description: "You are now copying this trader." });
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Subscribe Failed", description: err.message });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/copy-trading/unsubscribe/${id}`),
    onSuccess: () => {
      toast({ title: "Unsubscribed", description: "Copy trading stopped." });
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Unsubscribe Failed", description: err.message });
    },
  });

  const handleStartCopying = (traderId: number) => {
    const amount = prompt("Enter amount to allocate (USD):");
    if (amount && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0) {
      subscribeMutation.mutate({ traderId, amount: parseFloat(amount) });
    }
  };

  const activeSubscriptions = subscriptions.filter((s: any) => s.isActive);

  return (
    <div className="container p-4 md:p-6 space-y-12 max-w-7xl mx-auto">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold text-gradient-blue">
          Copy Trading
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Automatically mirror the world's best traders and earn passive income with precision execution.
        </p>
      </div>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Play className="w-5 h-5 text-success fill-success" /> Active Copies
          </h2>
          <Badge variant="outline" className="border-success/20 bg-success/5 text-success">
            {activeSubscriptions.length} Strategies Running
          </Badge>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          {subsLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border-primary/20 bg-primary/5 overflow-hidden">
                <CardContent className="p-6 space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-12 w-full" />
                </CardContent>
              </Card>
            ))
          ) : activeSubscriptions.length === 0 ? (
            <div className="col-span-2 text-center py-8 text-muted-foreground">
              <p>No active copy trading subscriptions</p>
            </div>
          ) : (
            activeSubscriptions.map((sub: any) => {
              const trader = traders.find((t: any) => t.id === sub.traderId);
              const allocated = parseFloat(sub.allocatedAmount || "0");
              const pnl = parseFloat(sub.currentPnl || "0");
              const roi = allocated > 0 ? (pnl / allocated * 100) : 0;
              return (
                <Card key={`active-${sub.id}`} className="border-primary/20 bg-primary/5 overflow-hidden" data-testid={`card-active-copy-${sub.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-16 h-16 border-2 border-primary/20">
                          <AvatarImage src={trader?.avatar} />
                          <AvatarFallback>{trader?.name?.[0] || "?"}</AvatarFallback>
                        </Avatar>
                        <div>
                          <Link href={`/platform/copy-trading/${trader?.id || sub.traderId}`}>
                            <h3 className="font-bold text-lg hover:text-primary cursor-pointer">{trader?.name || "Trader"}</h3>
                          </Link>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <History className="w-3 h-3" /> Since {new Date(sub.subscribedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-success text-white">Running</Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">Invested</div>
                        <div className="text-lg font-bold font-display">${allocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">Profit</div>
                        <div className={`text-lg font-bold font-display ${pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">ROI</div>
                        <div className={`text-lg font-bold font-display ${roi >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {roi >= 0 ? '+' : ''}{roi.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button className="flex-1 bg-primary text-white font-bold h-11" size="sm" data-testid={`button-increase-copy-${sub.id}`}>
                        <PlusCircle className="w-4 h-4 mr-2" /> Increase
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/5 font-bold h-11" 
                        size="sm"
                        onClick={() => unsubscribeMutation.mutate(sub.id)}
                        disabled={unsubscribeMutation.isPending}
                        data-testid={`button-stop-copy-${sub.id}`}
                      >
                        <Pause className="w-4 h-4 mr-2" /> Stop Copy
                      </Button>
                      <Link href={`/platform/copy-trading/${trader?.id || sub.traderId}`} className="flex-none">
                        <Button variant="ghost" size="icon" className="h-11 w-11 border border-border/50">
                          <ChevronRight className="w-5 h-5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </section>

      <section className="space-y-6 pt-8">
        <h2 className="text-2xl font-display font-bold">Recommended Traders</h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {tradersLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-border/50 bg-card/40">
                <div className="p-6 space-y-4">
                  <Skeleton className="h-24 w-24 rounded-full mx-auto" />
                  <Skeleton className="h-6 w-32 mx-auto" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </Card>
            ))
          ) : (
            traders.map((trader: any) => {
              const totalReturn = parseFloat(trader.totalReturn || "0");
              const winRate = parseFloat(trader.winRate || "0");
              const totalCopiers = trader.totalCopiers || 0;
              const risk = trader.riskLevel || "Medium";
              return (
                <Card key={trader.id} className="relative overflow-hidden border-border/50 bg-card/40 hover:bg-card/60 transition-all duration-300 group" data-testid={`card-trader-${trader.id}`}>
                  <div className="absolute inset-x-0 top-0 h-48 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={generateChartData(totalReturn > 30 ? 5 : 2)}>
                        <Area type="monotone" dataKey="value" stroke="var(--color-primary)" fill="var(--color-primary)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="p-6 pt-12 flex flex-col items-center text-center relative z-10">
                    <Link href={`/platform/copy-trading/${trader.id}`} className="relative mb-6 cursor-pointer hover:scale-105 transition-transform">
                      <Avatar className="w-24 h-24 border-4 border-background shadow-2xl ring-2 ring-primary/20">
                        <AvatarImage src={trader.avatar} />
                        <AvatarFallback className="text-xl font-bold">{trader.name?.[0] || "?"}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-2 -right-2 bg-success text-white p-1.5 rounded-full shadow-lg">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    </Link>

                    <div className="space-y-1 mb-6">
                      <Link href={`/platform/copy-trading/${trader.id}`}>
                        <h3 className="font-bold text-2xl font-display tracking-tight cursor-pointer hover:text-primary transition-colors">{trader.name}</h3>
                      </Link>
                      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        <Users className="w-3 h-3 text-primary" /> {totalCopiers} Global Copiers
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full mb-8">
                      <div className="bg-muted/40 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-inner text-center">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Return (30d)</div>
                        <div className="text-2xl font-display font-black text-success">+{totalReturn}%</div>
                      </div>
                      <div className="bg-muted/40 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-inner text-center">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Risk Index</div>
                        <div className="text-2xl font-display font-black text-foreground">{risk === 'High' ? '09' : risk === 'Medium' ? '05' : '02'}</div>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full">
                      <Button 
                        className="flex-1 h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-2xl shadow-[0_10px_20px_-5px_rgba(31,122,224,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                        onClick={() => handleStartCopying(trader.id)}
                        disabled={subscribeMutation.isPending}
                        data-testid={`button-start-copying-${trader.id}`}
                      >
                        Start Copying
                      </Button>
                      <Link href={`/platform/copy-trading/${trader.id}`}>
                        <Button variant="outline" className="h-14 px-4 border-border/50 hover:bg-accent font-bold rounded-2xl">
                          View Stats
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

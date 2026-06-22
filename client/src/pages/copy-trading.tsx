import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import {
  Copy, Users, TrendingUp, ChevronRight, Play, Pause,
  PlusCircle, History, ShieldCheck, Loader2,
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { Link } from "wouter";

const generateChartData = (trend: number) =>
  Array.from({ length: 20 }, (_, i) => ({
    value: 100 + i * trend + (Math.random() * 20 - 10),
  }));

export default function CopyTrading() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTraderId, setSelectedTraderId] = useState<number | null>(null);
  const [selectedTraderName, setSelectedTraderName] = useState("");
  const [amount, setAmount] = useState("");

  const { data: traders = [], isLoading: tradersLoading } = useQuery<any[]>({ queryKey: ["/api/copy-trading/traders"] });
  const { data: subscriptions = [], isLoading: subsLoading } = useQuery<any[]>({ queryKey: ["/api/copy-trading/subscriptions"] });
  const { data: balances = [] } = useQuery<any[]>({ queryKey: ["/api/user/balances"] });

  const copyBalance = (balances as any[]).find((b: any) => b.type === "copy");

  const subscribeMutation = useMutation({
    mutationFn: (data: { traderId: number; amount: number }) => apiRequest("POST", "/api/copy-trading/subscribe", data),
    onSuccess: () => {
      toast({ title: "Subscribed", description: "You are now copying this trader." });
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      setDrawerOpen(false);
      setAmount("");
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Subscribe Failed", description: err.message });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/copy-trading/unsubscribe/${id}`),
    onSuccess: () => {
      toast({ title: "Unsubscribed", description: "Copy trading stopped. Funds returned." });
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Unsubscribe Failed", description: err.message });
    },
  });

  const openDrawer = (traderId: number, traderName: string) => {
    setSelectedTraderId(traderId);
    setSelectedTraderName(traderName);
    setAmount("");
    setDrawerOpen(true);
  };

  const handleSubscribe = () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      toast({ variant: "destructive", title: "Invalid amount", description: "Please enter a valid amount." });
      return;
    }
    if (selectedTraderId !== null) subscribeMutation.mutate({ traderId: selectedTraderId, amount: num });
  };

  const activeSubscriptions = subscriptions.filter((s: any) => s.isActive);

  return (
    <div className="container p-4 md:p-6 space-y-12 max-w-7xl mx-auto">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold text-gradient-blue">Copy Trading</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Automatically mirror the world's best traders and earn passive income with precision execution.
        </p>
      </div>

      {/* Active Subscriptions */}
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
            <div className="col-span-2 text-center py-10 text-muted-foreground border border-dashed border-border/50 rounded-2xl">
              <Copy className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No active copy trading subscriptions — browse traders below.</p>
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
                        <div className={`text-lg font-bold font-display ${pnl >= 0 ? "text-success" : "text-destructive"}`}>
                          {pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">ROI</div>
                        <div className={`text-lg font-bold font-display ${roi >= 0 ? "text-success" : "text-destructive"}`}>
                          {roi >= 0 ? "+" : ""}{roi.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        className="flex-1 bg-primary text-white font-bold h-11"
                        size="sm"
                        onClick={() => openDrawer(trader?.id || sub.traderId, trader?.name || "Trader")}
                        data-testid={`button-increase-copy-${sub.id}`}
                      >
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

      {/* Trader Grid */}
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
              const risk = trader.riskLevel || "medium";
              const isAlreadyCopying = activeSubscriptions.some((s: any) => s.traderId === trader.id);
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

                    <div className="space-y-1 mb-4">
                      <Link href={`/platform/copy-trading/${trader.id}`}>
                        <h3 className="font-bold text-2xl font-display tracking-tight cursor-pointer hover:text-primary transition-colors">{trader.name}</h3>
                      </Link>
                      <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-primary" /> {totalCopiers} Copiers
                        </span>
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-primary" /> {winRate.toFixed(1)}% Win
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full mb-6">
                      <div className="bg-muted/40 p-4 rounded-2xl border border-white/5 text-center">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Return (30d)</div>
                        <div className="text-2xl font-display font-black text-success">+{totalReturn.toFixed(1)}%</div>
                      </div>
                      <div className="bg-muted/40 p-4 rounded-2xl border border-white/5 text-center">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1 capitalize">Risk</div>
                        <div className={`text-2xl font-display font-black capitalize ${risk === "high" ? "text-destructive" : risk === "low" ? "text-success" : "text-warning"}`}>{risk}</div>
                      </div>
                    </div>

                    {isAlreadyCopying ? (
                      <Badge className="w-full py-3 bg-success/10 text-success border border-success/20 text-sm font-bold">
                        Already Copying
                      </Badge>
                    ) : (
                      <div className="flex gap-2 w-full">
                        <Button
                          className="flex-1 h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base rounded-2xl shadow-[0_10px_20px_-5px_rgba(31,122,224,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                          onClick={() => openDrawer(trader.id, trader.name)}
                          disabled={subscribeMutation.isPending}
                          data-testid={`button-start-copying-${trader.id}`}
                        >
                          Start Copying
                        </Button>
                        <Link href={`/platform/copy-trading/${trader.id}`}>
                          <Button variant="outline" className="h-14 px-4 border-border/50 hover:bg-accent font-bold rounded-2xl">
                            Stats
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </section>

      {/* Subscribe Drawer — Apple-style bottom sheet */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Copy {selectedTraderName}</DrawerTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Allocate funds from your copy trading balance to mirror this trader's positions.
            </p>
          </DrawerHeader>
          <div className="px-4 pb-8 space-y-5">
            {copyBalance && (
              <div className="flex items-center justify-between bg-muted/40 rounded-2xl p-4">
                <span className="text-sm text-muted-foreground">Available balance</span>
                <span className="font-bold text-foreground">
                  ${parseFloat(copyBalance.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
            <div className="space-y-2">
              <Label>Amount (USD)</Label>
              <Input
                type="number"
                placeholder="e.g. 500"
                min="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-12 text-base rounded-2xl"
                data-testid="input-copy-amount"
              />
            </div>
            <Button
              className="w-full h-12 rounded-2xl font-semibold text-base"
              onClick={handleSubscribe}
              disabled={subscribeMutation.isPending || !amount}
              data-testid="button-confirm-copy"
            >
              {subscribeMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</> : "Start Copying"}
            </Button>
            <Button variant="outline" className="w-full h-12 rounded-2xl font-semibold" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

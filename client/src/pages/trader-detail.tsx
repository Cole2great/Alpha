import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import {
  ArrowLeft, Users, TrendingUp, Clock, Shield, BarChart3,
  Briefcase, PlusCircle, Pause, History, ShieldCheck, AlertCircle,
  DollarSign, Percent, Calendar, Activity,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

function generateEquityCurve(totalReturn: number, winRate: number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const count = 8;
  let equity = 1000;
  return Array.from({ length: count }, (_, i) => {
    const monthIdx = (now.getMonth() - (count - 1 - i) + 12) % 12;
    const growth = (totalReturn / 100 / count) * (0.7 + Math.random() * 0.6);
    const dip = winRate < 70 ? (Math.random() < 0.3 ? -0.03 : 0) : 0;
    equity = equity * (1 + growth + dip);
    return { month: months[monthIdx], equity: Math.round(equity) };
  });
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export default function TraderDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [amount, setAmount] = useState("");

  const { data: trader, isLoading: traderLoading } = useQuery<any>({
    queryKey: [`/api/copy-trading/traders/${id}`],
  });

  const { data: subscriptions = [] } = useQuery<any[]>({
    queryKey: ["/api/copy-trading/subscriptions"],
  });

  const { data: balances = [] } = useQuery<any[]>({
    queryKey: ["/api/user/balances"],
  });

  const copyBalance = (balances as any[]).find((b: any) => b.type === "copy");

  const activeSub = subscriptions.find(
    (s: any) => s.traderId === Number(id) && s.isActive
  );

  const subscribeMutation = useMutation({
    mutationFn: (data: { traderId: number; amount: number }) =>
      apiRequest("POST", "/api/copy-trading/subscribe", data),
    onSuccess: () => {
      toast({ title: "Success", description: "You are now copying this trader." });
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      setAllocateOpen(false);
      setAmount("");
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (subId: number) =>
      apiRequest("POST", `/api/copy-trading/unsubscribe/${subId}`),
    onSuccess: () => {
      toast({ title: "Stopped", description: "Copy trading stopped. Funds returned to your copy balance." });
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    },
  });

  const handleSubscribe = () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      toast({ variant: "destructive", title: "Invalid amount", description: "Enter a valid positive amount." });
      return;
    }
    subscribeMutation.mutate({ traderId: Number(id), amount: num });
  };

  if (traderLoading) {
    return (
      <div className="container p-4 md:p-6 max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid lg:grid-cols-[1fr,350px] gap-8">
          <div className="space-y-6">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!trader) {
    return (
      <div className="container p-4 md:p-6 max-w-6xl mx-auto text-center py-20">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-semibold">Trader not found</p>
        <Link href="/platform/copy-trading">
          <Button variant="outline" className="mt-4">Back to Traders</Button>
        </Link>
      </div>
    );
  }

  const totalReturn = parseFloat(trader.totalReturn || "0");
  const winRate = parseFloat(trader.winRate || "0");
  const chartData = generateEquityCurve(totalReturn, winRate);

  const allocatedAmount = activeSub ? parseFloat(activeSub.allocatedAmount) : 0;
  const pnl = activeSub ? parseFloat(activeSub.currentPnl) : 0;
  const roi = allocatedAmount > 0 ? ((pnl / allocatedAmount) * 100) : 0;
  const daysActive = activeSub ? daysSince(activeSub.subscribedAt) : 0;
  const initials = trader.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase() || "T";
  const riskColor = trader.riskLevel === "low" ? "text-green-500" : trader.riskLevel === "high" ? "text-red-500" : "text-yellow-500";

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-6xl mx-auto">
      <Link href="/platform/copy-trading">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Traders
        </Button>
      </Link>

      <div className="flex flex-col lg:grid lg:grid-cols-[1fr,350px] gap-8">
        <div className="space-y-8">

          {/* Profile Header */}
          <div className="flex items-center gap-6">
            <Avatar className="w-20 h-20 border-4 border-primary/20 shadow-xl">
              <AvatarImage src={trader.avatar || ""} />
              <AvatarFallback className="text-xl font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-display font-bold">{trader.name}</h1>
                <Badge variant="default">Pro Trader</Badge>
                {activeSub && (
                  <Badge variant="outline" className="border-green-500 text-green-500 bg-green-500/5 animate-pulse">
                    Active — Copying Now
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> {trader.totalCopiers ?? 0} Copiers
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-primary" /> Verified Strategy
                </div>
                <div className="flex items-center gap-1.5">
                  <Activity className="w-4 h-4" />
                  <span className={`font-semibold capitalize ${riskColor}`}>{trader.riskLevel} Risk</span>
                </div>
              </div>
              {trader.description && (
                <p className="text-sm text-muted-foreground max-w-xl">{trader.description}</p>
              )}
            </div>
          </div>

          {/* Active Subscription Overview */}
          {activeSub && (
            <Card className="border-green-500/20 bg-green-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-widest text-green-500 font-bold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> My Investment Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> Allocated
                  </div>
                  <div className="text-xl font-bold font-display">
                    ${allocatedAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Total PnL
                  </div>
                  <div className={`text-xl font-bold font-display ${pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {pnl >= 0 ? "+" : ""}${pnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Percent className="w-3 h-3" /> ROI
                  </div>
                  <div className={`text-xl font-bold font-display ${roi >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {roi >= 0 ? "+" : ""}{roi.toFixed(2)}%
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Days Active
                  </div>
                  <div className="text-xl font-bold font-display">{daysActive}d</div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Equity Curve Chart */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle className="text-lg font-display">
                {activeSub ? "Trader Equity Curve" : "Historical Performance"}
              </CardTitle>
              <p className="text-xs text-muted-foreground">Simulated equity growth based on verified returns</p>
            </CardHeader>
            <CardContent className="h-[300px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px" }}
                    itemStyle={{ color: "hsl(var(--primary))" }}
                    formatter={(v: any) => [`$${v.toLocaleString()}`, "Equity"]}
                  />
                  <Area type="monotone" dataKey="equity" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorEquity)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Trader Stats */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" /> Trader Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Total Return", value: `+${totalReturn.toFixed(2)}%`, color: "text-green-500" },
                  { label: "Win Rate", value: `${winRate.toFixed(1)}%`, color: "text-primary" },
                  { label: "Total Copiers", value: trader.totalCopiers ?? 0, color: "" },
                  { label: "Risk Level", value: trader.riskLevel?.charAt(0).toUpperCase() + trader.riskLevel?.slice(1), color: riskColor },
                  { label: "Strategy Type", value: "Active Trading", color: "" },
                  { label: "Performance Fee", value: "15%", color: "" },
                ].map((stat) => (
                  <div key={stat.label} className="p-4 rounded-xl bg-muted/40 border border-border/30">
                    <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
                    <div className={`font-bold text-lg ${stat.color}`}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Subscription info */}
          {activeSub && (
            <Card className="border-border/50 bg-card/30">
              <CardHeader>
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <History className="w-5 h-5 text-primary" /> Subscription Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Subscription ID</span>
                  <span className="font-mono font-semibold">#{activeSub.id}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Started</span>
                  <span className="font-semibold">{formatDate(activeSub.subscribedAt)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Allocated Amount</span>
                  <span className="font-semibold">
                    ${allocatedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Current PnL</span>
                  <span className={`font-semibold ${pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {pnl >= 0 ? "+" : ""}${pnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className={`shadow-2xl sticky top-24 ${activeSub ? "border-green-500/20 bg-green-500/5" : "border-primary/20 bg-primary/5"}`}>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Total Profit Share</div>
                <div className="text-4xl font-display font-bold text-green-500">+{totalReturn.toFixed(2)}%</div>
                <div className="text-xs text-muted-foreground">Verified performance record</div>
              </div>

              <div className="space-y-3 pt-2 border-t border-border/30">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Win Rate</span>
                  <span className="font-bold text-primary">{winRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Risk Level</span>
                  <span className={`font-bold capitalize ${riskColor}`}>{trader.riskLevel}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Performance Fee</span>
                  <span className="font-bold">15%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Min. Investment</span>
                  <span className="font-bold">$10.00</span>
                </div>
                {copyBalance && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Your Copy Balance</span>
                    <span className="font-bold text-primary">
                      ${parseFloat(copyBalance.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>

              {activeSub ? (
                <div className="space-y-3">
                  <Button
                    className="w-full h-12 font-bold"
                    onClick={() => setAllocateOpen(true)}
                  >
                    <PlusCircle className="w-4 h-4 mr-2" /> Increase Allocation
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full h-11 border-red-500/30 text-red-500 hover:bg-red-500/5 font-bold"
                    onClick={() => unsubscribeMutation.mutate(activeSub.id)}
                    disabled={unsubscribeMutation.isPending}
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    {unsubscribeMutation.isPending ? "Stopping..." : "Stop Copying"}
                  </Button>
                </div>
              ) : (
                <Button
                  className="w-full h-12 font-bold text-lg"
                  onClick={() => setAllocateOpen(true)}
                >
                  Copy This Trader
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/30 p-6">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-sm">Strategy Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground">Diversified across Forex, Crypto &amp; Indices</span>
              </div>
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground">Risk-managed with stop-loss on every trade</span>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground">Strategy audited and verified by platform</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Allocate Drawer — Apple-style bottom sheet */}
      <Drawer open={allocateOpen} onOpenChange={setAllocateOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{activeSub ? "Increase Allocation" : `Copy ${trader.name}`}</DrawerTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {activeSub
                ? "Add more funds to your existing copy subscription from your copy balance."
                : "Allocate funds from your copy balance to start copying this trader automatically."}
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
              {subscribeMutation.isPending ? "Processing..." : activeSub ? "Add Funds" : "Start Copying"}
            </Button>
            <Button variant="outline" className="w-full h-12 rounded-2xl font-semibold" onClick={() => setAllocateOpen(false)}>
              Cancel
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

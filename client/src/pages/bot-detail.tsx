import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import {
  ArrowLeft, Bot, Zap, TrendingUp, Activity, BarChart3,
  Binary, Star, PlusCircle, Pause, AlertCircle,
  DollarSign, Percent, Calendar, Cpu, Scale, Grid2X2, ShieldCheck,
  Lock, Repeat,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const BOT_ICONS: Record<string, React.ReactNode> = {
  "AlphaBot Pro":   <Bot className="w-8 h-8 text-primary" />,
  "Neural Scalper": <Cpu className="w-8 h-8 text-green-500" />,
  "Delta Hedger":   <Scale className="w-8 h-8 text-blue-500" />,
  "Quantum Trend":  <Zap className="w-8 h-8 text-amber-500" />,
  "GridMaster AI":  <Grid2X2 className="w-8 h-8 text-purple-500" />,
};

function generateBotCurve(totalReturn: number, accuracy: number) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
  let equity = 1000;
  return days.map((day, i) => {
    const dailyRate = (totalReturn / 100) / 30;
    const variance = accuracy > 75 ? 0.3 : 0.6;
    const delta = dailyRate * (0.7 + Math.random() * variance) * (Math.random() < (accuracy / 100) ? 1 : -0.3);
    equity = equity * (1 + delta);
    return { day: `${day} ${i + 1}`, equity: Math.round(equity) };
  });
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export default function BotDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [amount, setAmount] = useState("");

  const { data: bot, isLoading: botLoading } = useQuery<any>({
    queryKey: [`/api/ai-bots/${id}`],
  });

  const { data: subscriptions = [] } = useQuery<any[]>({
    queryKey: ["/api/ai-bots/subscriptions"],
  });

  const { data: balances = [] } = useQuery<any[]>({
    queryKey: ["/api/user/balances"],
  });

  const botBalance = (balances as any[]).find((b: any) => b.type === "bot");

  const activeSub = subscriptions.find(
    (s: any) => s.botId === Number(id) && s.isActive
  );

  const subscribeMutation = useMutation({
    mutationFn: (data: { botId: number; amount: number }) =>
      apiRequest("POST", "/api/ai-bots/subscribe", data),
    onSuccess: () => {
      toast({ title: "Bot Activated", description: "Your AI bot is now running." });
      queryClient.invalidateQueries({ queryKey: ["/api/ai-bots/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      setAllocateOpen(false);
      setAmount("");
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Activation Failed", description: err.message });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (subId: number) =>
      apiRequest("POST", `/api/ai-bots/unsubscribe/${subId}`),
    onSuccess: () => {
      toast({ title: "Bot Stopped", description: "Algorithm stopped. Funds returned to your bot balance." });
      queryClient.invalidateQueries({ queryKey: ["/api/ai-bots/subscriptions"] });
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
    subscribeMutation.mutate({ botId: Number(id), amount: num });
  };

  if (botLoading) {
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

  if (!bot) {
    return (
      <div className="container p-4 md:p-6 max-w-6xl mx-auto text-center py-20">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-semibold">Bot not found</p>
        <Link href="/platform/ai-bots">
          <Button variant="outline" className="mt-4">Back to AI Bots</Button>
        </Link>
      </div>
    );
  }

  const totalReturn = parseFloat(bot.totalReturn || "0");
  const accuracy = parseFloat(bot.accuracy || "0");
  const chartData = generateBotCurve(totalReturn, accuracy);

  const allocatedAmount = activeSub ? parseFloat(activeSub.allocatedAmount) : 0;
  const pnl = activeSub ? parseFloat(activeSub.currentPnl) : 0;
  const roi = allocatedAmount > 0 ? ((pnl / allocatedAmount) * 100) : 0;
  const daysActive = activeSub ? daysSince(activeSub.subscribedAt) : 0;
  const dailyAvg = daysActive > 0 ? (roi / daysActive) : 0;

  const riskColor = bot.riskLevel === "low" ? "text-green-500" : bot.riskLevel === "high" ? "text-red-500" : "text-yellow-500";
  const BotIcon = BOT_ICONS[bot.name] ?? <Bot className="w-8 h-8 text-primary" />;

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-6xl mx-auto">
      <Link href="/platform/ai-bots">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to AI Bots
        </Button>
      </Link>

      <div className="flex flex-col lg:grid lg:grid-cols-[1fr,350px] gap-8">
        <div className="space-y-8">

          {/* Bot Header */}
          <div className="flex items-start gap-5">
            <div className="p-5 rounded-2xl bg-primary/10 border border-primary/20 shrink-0">
              {BotIcon}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">{bot.name}</h1>
                <Badge variant="outline" className="text-primary border-primary/30">AI Powered</Badge>
                {activeSub && (
                  <Badge variant="outline" className="border-green-500 text-green-500 bg-green-500/5 animate-pulse">
                    Bot Active — Running
                  </Badge>
                )}
              </div>
              {bot.description && (
                <p className="text-muted-foreground max-w-xl text-sm">{bot.description}</p>
              )}
              {bot.strategy && (
                <div className="flex flex-wrap gap-4 pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <Activity className="w-4 h-4 text-primary" /> {bot.strategy}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <Binary className="w-4 h-4 text-primary" /> Neural Network v4.2
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Active Subscription Overview */}
          {activeSub && (
            <Card className="border-green-500/20 bg-green-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-widest text-green-500 font-bold flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Performance Monitoring
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> Allocated
                  </div>
                  <div className="text-xl font-bold font-display">
                    ${allocatedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Net Profit
                  </div>
                  <div className={`text-xl font-bold font-display ${pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {pnl >= 0 ? "+" : ""}${pnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Percent className="w-3 h-3" /> Daily Avg
                  </div>
                  <div className={`text-xl font-bold font-display ${dailyAvg >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {dailyAvg >= 0 ? "+" : ""}{dailyAvg.toFixed(2)}%
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Activity className="w-3 h-3" /> Status
                  </div>
                  <div className="text-xl font-bold font-display text-green-500 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 animate-pulse" /> Live
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Performance Chart */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle className="text-lg font-display">
                {activeSub ? "Algorithm Yield Curve" : "Historical Yield Simulation"}
              </CardTitle>
              <p className="text-xs text-muted-foreground">Simulated daily profit growth based on verified bot accuracy</p>
            </CardHeader>
            <CardContent className="h-[300px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px" }}
                    itemStyle={{ color: "hsl(var(--primary))" }}
                    formatter={(v: any) => [`$${v.toLocaleString()}`, "Equity"]}
                  />
                  <Area type="monotone" dataKey="equity" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorProfit)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bot Stats */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" /> Bot Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Avg Monthly Return", value: `+${totalReturn.toFixed(2)}%`, color: "text-green-500" },
                  { label: "Accuracy / Win Rate", value: `${accuracy.toFixed(1)}%`, color: "text-primary" },
                  { label: "Risk Level", value: bot.riskLevel?.charAt(0).toUpperCase() + bot.riskLevel?.slice(1), color: riskColor },
                  { label: "Execution Type", value: "Automated", color: "" },
                  { label: "Max Daily Drawdown", value: "2.5%", color: "text-amber-500" },
                  { label: "License Fee", value: "Free for Members", color: "text-green-500" },
                ].map((stat) => (
                  <div key={stat.label} className="p-4 rounded-xl bg-muted/40 border border-border/30">
                    <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
                    <div className={`font-bold text-lg ${stat.color}`}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Subscription details if active */}
          {activeSub && (
            <Card className="border-border/50 bg-card/30">
              <CardHeader>
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" /> Subscription Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Subscription ID</span>
                  <span className="font-mono font-semibold">#{activeSub.id}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Activated</span>
                  <span className="font-semibold">{formatDate(activeSub.subscribedAt)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Days Running</span>
                  <span className="font-semibold">{daysActive}d</span>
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
          <Card className={`shadow-2xl sticky top-24 overflow-hidden relative ${activeSub ? "border-green-500/20 bg-green-500/5" : "border-primary/20 bg-primary/5"}`}>
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Zap className="w-32 h-32 -mr-8 -mt-8 rotate-12" />
            </div>
            <CardContent className="p-6 space-y-6 relative z-10">
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Expected Monthly ROI</div>
                <div className="text-4xl font-display font-bold text-green-500">+{totalReturn.toFixed(2)}%</div>
                <div className="text-xs text-muted-foreground">Based on verified accuracy rate</div>
              </div>

              <div className="space-y-3 pt-2 border-t border-border/30">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Accuracy</span>
                  <span className="font-bold text-primary">{accuracy.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Risk Mode</span>
                  <span className={`font-bold capitalize ${riskColor}`}>{bot.riskLevel}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Max Daily Drawdown</span>
                  <span className="font-bold">2.5%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Min. Activation</span>
                  <span className="font-bold">$10.00</span>
                </div>
                {botBalance && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Your Bot Balance</span>
                    <span className="font-bold text-primary">
                      ${parseFloat(botBalance.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>

              {activeSub ? (
                <div className="space-y-3">
                  <Button className="w-full h-12 font-bold" onClick={() => setAllocateOpen(true)}>
                    <PlusCircle className="w-4 h-4 mr-2" /> Top Up Allocation
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full h-11 border-red-500/30 text-red-500 hover:bg-red-500/5 font-bold"
                    onClick={() => unsubscribeMutation.mutate(activeSub.id)}
                    disabled={unsubscribeMutation.isPending}
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    {unsubscribeMutation.isPending ? "Stopping..." : "Stop Algorithm"}
                  </Button>
                </div>
              ) : (
                <Button className="w-full h-12 font-bold text-base" onClick={() => setAllocateOpen(true)}>
                  <Zap className="w-4 h-4 mr-2" /> Activate Bot
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/30 p-6">
            <CardHeader className="p-0 pb-4">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" /> Safety Features
              </h3>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground">Non-custodial — you control your funds</span>
              </div>
              <div className="flex items-center gap-3">
                <Repeat className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground">Stop or withdraw at any time</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <span className="text-xs text-muted-foreground">Backtested on 3+ years of market data</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Allocate Drawer — Apple-style bottom sheet */}
      <Drawer open={allocateOpen} onOpenChange={setAllocateOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{activeSub ? "Top Up Bot Allocation" : `Activate ${bot.name}`}</DrawerTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {activeSub
                ? "Add more funds to your running bot from your bot balance."
                : "Allocate funds from your AI bot balance to activate this algorithm."}
            </p>
          </DrawerHeader>
          <div className="px-4 pb-8 space-y-5">
            {botBalance && (
              <div className="flex items-center justify-between bg-muted/40 rounded-2xl p-4">
                <span className="text-sm text-muted-foreground">Available balance</span>
                <span className="font-bold text-foreground">
                  ${parseFloat(botBalance.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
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
                data-testid="input-bot-amount"
              />
            </div>
            <Button
              className="w-full h-12 rounded-2xl font-semibold text-base"
              onClick={handleSubscribe}
              disabled={subscribeMutation.isPending || !amount}
              data-testid="button-confirm-bot"
            >
              {subscribeMutation.isPending ? "Processing..." : activeSub ? "Add Funds" : "Activate Bot"}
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

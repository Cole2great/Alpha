import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import {
  Bot, TrendingUp, ChevronRight, Activity, Pause,
  PlusCircle, History, Zap, Cpu, Scale, Grid2X2, Loader2,
} from "lucide-react";
import { Link } from "wouter";

const BOT_ICON: Record<string, React.ReactNode> = {
  "AlphaBot Pro":   <Bot className="w-6 h-6" />,
  "Neural Scalper": <Cpu className="w-6 h-6" />,
  "Delta Hedger":   <Scale className="w-6 h-6" />,
  "Quantum Trend":  <Zap className="w-6 h-6" />,
  "GridMaster AI":  <Grid2X2 className="w-6 h-6" />,
};

export default function AIBots() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [selectedBotName, setSelectedBotName] = useState("");
  const [amount, setAmount] = useState("");

  const { data: bots = [], isLoading: botsLoading } = useQuery<any[]>({ queryKey: ["/api/ai-bots"] });
  const { data: subscriptions = [], isLoading: subsLoading } = useQuery<any[]>({ queryKey: ["/api/ai-bots/subscriptions"] });
  const { data: balances = [] } = useQuery<any[]>({ queryKey: ["/api/user/balances"] });

  const botBalance = (balances as any[]).find((b: any) => b.type === "bot");

  const subscribeMutation = useMutation({
    mutationFn: (data: { botId: number; amount: number }) => apiRequest("POST", "/api/ai-bots/subscribe", data),
    onSuccess: () => {
      toast({ title: "Bot Activated", description: "AI bot is now trading for you." });
      queryClient.invalidateQueries({ queryKey: ["/api/ai-bots/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      setDrawerOpen(false);
      setAmount("");
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Activation Failed", description: err.message });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/ai-bots/unsubscribe/${id}`),
    onSuccess: () => {
      toast({ title: "Bot Stopped", description: "AI bot has been deactivated. Funds returned." });
      queryClient.invalidateQueries({ queryKey: ["/api/ai-bots/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Stop Failed", description: err.message });
    },
  });

  const openDrawer = (botId: number, botName: string) => {
    setSelectedBotId(botId);
    setSelectedBotName(botName);
    setAmount("");
    setDrawerOpen(true);
  };

  const handleActivate = () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      toast({ variant: "destructive", title: "Invalid amount", description: "Please enter a valid amount." });
      return;
    }
    if (selectedBotId !== null) subscribeMutation.mutate({ botId: selectedBotId, amount: num });
  };

  const activeSubscriptions = subscriptions.filter((s: any) => s.isActive);

  return (
    <div className="container p-4 md:p-6 space-y-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold">AI Trading Bots</h1>
          <p className="text-muted-foreground">High-performance algorithms trading for you 24/7</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
          <Activity className="w-4 h-4 text-primary animate-pulse" />
          <span className="text-xs font-semibold text-primary">Live Neural Network</span>
        </div>
      </div>

      {/* Active Bots */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Zap className="w-5 h-5 text-warning fill-warning" /> Active Algorithms
          </h2>
          <Badge variant="outline" className="border-success/20 bg-success/5 text-success">
            {activeSubscriptions.length} Bots Online
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {subsLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="border-success/20 bg-success/5 overflow-hidden">
                <CardContent className="p-6 space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-12 w-full" />
                </CardContent>
              </Card>
            ))
          ) : activeSubscriptions.length === 0 ? (
            <div className="md:col-span-2 text-center py-10 text-muted-foreground border border-dashed border-border/50 rounded-2xl">
              <Bot className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No active bot subscriptions — activate one below.</p>
            </div>
          ) : (
            activeSubscriptions.map((sub: any) => {
              const bot = bots.find((b: any) => b.id === sub.botId);
              const allocated = parseFloat(sub.allocatedAmount || "0");
              const pnl = parseFloat(sub.currentPnl || "0");
              const roi = allocated > 0 ? (pnl / allocated * 100) : 0;
              const BotIcon = BOT_ICON[bot?.name || ""] ?? <Bot className="w-8 h-8" />;
              return (
                <Card key={`active-${sub.id}`} className="border-success/20 bg-success/5 overflow-hidden" data-testid={`card-active-bot-${sub.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-success/10 text-success border-2 border-success/20 flex items-center justify-center flex-shrink-0">
                          {BotIcon}
                        </div>
                        <div>
                          <Link href={`/platform/ai-bots/${bot?.id || sub.botId}`}>
                            <h3 className="font-bold text-lg hover:text-primary cursor-pointer">{bot?.name || "Bot"}</h3>
                          </Link>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <History className="w-3 h-3" /> Since {new Date(sub.subscribedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-success text-white"><Activity className="w-3 h-3 mr-1 animate-pulse" /> Live</Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">Allocated</div>
                        <div className="text-lg font-bold font-display" data-testid={`text-bot-allocated-${sub.id}`}>${allocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">Profit</div>
                        <div className={`text-lg font-bold font-display ${pnl >= 0 ? "text-success" : "text-destructive"}`} data-testid={`text-bot-pnl-${sub.id}`}>
                          {pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase text-muted-foreground font-bold">ROI</div>
                        <div className={`text-lg font-bold font-display ${roi >= 0 ? "text-success" : "text-destructive"}`} data-testid={`text-bot-roi-${sub.id}`}>
                          {roi >= 0 ? "+" : ""}{roi.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        className="flex-1 bg-success hover:bg-success/90 text-white font-bold h-11"
                        size="sm"
                        onClick={() => openDrawer(bot?.id || sub.botId, bot?.name || "Bot")}
                        data-testid={`button-topup-bot-${sub.id}`}
                      >
                        <PlusCircle className="w-4 h-4 mr-2" /> Top Up
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/5 font-bold h-11"
                        size="sm"
                        onClick={() => unsubscribeMutation.mutate(sub.id)}
                        disabled={unsubscribeMutation.isPending}
                        data-testid={`button-stop-bot-${sub.id}`}
                      >
                        <Pause className="w-4 h-4 mr-2" /> Stop Bot
                      </Button>
                      <Link href={`/platform/ai-bots/${bot?.id || sub.botId}`} className="flex-none">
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

      {/* Bot Catalog */}
      <section className="space-y-6 pt-8">
        <h2 className="text-2xl font-display font-bold">Bot Catalog</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {botsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-border/50 bg-card/50">
                <CardContent className="p-6 space-y-4">
                  <Skeleton className="h-10 w-10 rounded-2xl" />
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))
          ) : (
            bots.map((bot: any) => {
              const totalReturn = parseFloat(bot.totalReturn || "0");
              const accuracy = parseFloat(bot.accuracy || "0");
              const risk = bot.riskLevel || "medium";
              const BotIcon = BOT_ICON[bot.name] ?? <Bot className="w-6 h-6" />;
              return (
                <motion.div
                  key={bot.id}
                  whileHover={{ y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Card className="border-border/50 bg-card/50 overflow-hidden group" data-testid={`card-bot-${bot.id}`}>
                    <div className="h-2 bg-primary/20 w-full">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${accuracy}%` }}
                        className="h-full bg-primary"
                      />
                    </div>
                    <CardContent className="p-6 space-y-6">
                      <div className="flex items-start justify-between">
                        <Link href={`/platform/ai-bots/${bot.id}`} className="p-3 rounded-2xl bg-primary/10 text-primary cursor-pointer hover:scale-110 transition-transform">
                          {BotIcon}
                        </Link>
                        <Badge variant="outline" className="uppercase tracking-widest text-[10px] capitalize">
                          {risk} Risk
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <Link href={`/platform/ai-bots/${bot.id}`}>
                          <h3 className="text-xl font-bold font-display cursor-pointer hover:text-primary transition-colors">{bot.name}</h3>
                        </Link>
                        <p className="text-sm text-muted-foreground line-clamp-2">{bot.description}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1 text-center bg-muted/30 p-3 rounded-xl">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">Monthly ROI</span>
                          <div className="text-lg font-bold text-success">+{totalReturn.toFixed(1)}%</div>
                        </div>
                        <div className="space-y-1 text-center bg-muted/30 p-3 rounded-xl">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">Accuracy</span>
                          <div className="text-lg font-bold">{accuracy.toFixed(1)}%</div>
                        </div>
                        <div className="space-y-1 text-center bg-muted/30 p-3 rounded-xl">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">Users</span>
                          <div className="text-lg font-bold" data-testid={`text-bot-subscribers-${bot.id}`}>{(bot.totalSubscribers ?? 0).toLocaleString()}</div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          className="flex-1 bg-primary hover:bg-primary/90 text-white transition-all h-12 font-bold shadow-lg shadow-primary/20"
                          onClick={() => openDrawer(bot.id, bot.name)}
                          disabled={subscribeMutation.isPending}
                          data-testid={`button-activate-bot-${bot.id}`}
                        >
                          Activate
                        </Button>
                        <Link href={`/platform/ai-bots/${bot.id}`} className="flex-1">
                          <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent font-bold">
                            View Stats
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>
      </section>

      {/* Activate Drawer — Apple-style bottom sheet */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Activate {selectedBotName}</DrawerTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Allocate funds from your AI Bot balance to start this algorithm trading for you.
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
              onClick={handleActivate}
              disabled={subscribeMutation.isPending || !amount}
              data-testid="button-confirm-activate"
            >
              {subscribeMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Activating...</> : "Activate Bot"}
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

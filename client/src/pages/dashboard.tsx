import { motion } from "framer-motion";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight, ArrowDownRight, Copy, Plus, TrendingUp, BarChart2, ArrowRight, Bot, Wallet, Activity, Zap, ShieldCheck, PieChart, RefreshCw, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";

const BALANCE_LABELS: Record<string, string> = {
  wallet: "Wallet Balance",
  live: "Live Trading",
  copy: "Copy Trading",
  bot: "AI Bot Balance",
};

const getBalanceIcon = (type: string) => {
  switch (type) {
    case 'wallet': return Wallet;
    case 'live': return TrendingUp;
    case 'copy': return Copy;
    case 'bot': return Bot;
    default: return Bot;
  }
};

export default function Dashboard() {
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: balances = [], isLoading: balancesLoading } = useQuery<any[]>({
    queryKey: ["/api/user/balances"],
  });

  const { data: trades = [], isLoading: tradesLoading } = useQuery<any[]>({
    queryKey: ["/api/trading/history"],
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<any[]>({
    queryKey: ["/api/finance/transactions"],
  });

  const { data: openPositions = [], isLoading: positionsLoading } = useQuery<any[]>({
    queryKey: ["/api/trading/positions"],
    refetchInterval: 5000,
  });

  useEffect(() => {
    if (user) {
      const shownKey = `welcome_shown_${user.id}`;
      const alreadyShown = sessionStorage.getItem(shownKey);
      if (!alreadyShown) {
        const timer = setTimeout(() => {
          toast({
            title: `Welcome back, ${user.firstName}`,
            description: "Successfully logged in to AlphaTradeFX.",
            duration: 3000,
          });
          sessionStorage.setItem(shownKey, "true");
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const mappedBalances = balances.map((b: any) => ({
    id: b.type,
    label: BALANCE_LABELS[b.type] || b.type,
    amount: parseFloat(b.amount) || 0,
    currency: b.currency || "USD",
  }));

  const totalPortfolio = mappedBalances.reduce((sum, b) => sum + b.amount, 0);

  const mappedPositions = (openPositions as any[]).map((p: any) => ({
    id: p.id,
    symbol: p.symbol,
    side: p.side,
    lotSize: parseFloat(p.lotSize) || 0,
    entryPrice: parseFloat(p.entryPrice) || 0,
    currentPrice: parseFloat(p.currentPrice ?? p.entryPrice) || 0,
    pnl: parseFloat(p.currentPnl ?? p.pnl ?? 0),
    openedAt: p.openedAt ? new Date(p.openedAt).toLocaleDateString() : "",
  }));

  const totalOpenPnl = mappedPositions.reduce((sum, p) => sum + p.pnl, 0);

  const mappedTrades = trades.map((t: any) => ({
    id: t.id,
    symbol: t.symbol,
    side: t.side ? t.side.charAt(0).toUpperCase() + t.side.slice(1) : '',
    lot: parseFloat(t.lotSize) || 0,
    pnl: parseFloat(t.pnl) || 0,
    date: t.closedAt ? new Date(t.closedAt).toLocaleDateString() : (t.openedAt ? new Date(t.openedAt).toLocaleDateString() : ''),
  }));

  const TX_TYPE_LABEL: Record<string, string> = {
    deposit: "Deposit",
    withdrawal: "Withdrawal",
    transfer_in: "Transfer In",
    transfer_out: "Transfer Out",
  };
  const mappedTransactions = transactions
    .filter((tx: any) => ["deposit","withdrawal","transfer_in","transfer_out"].includes(tx.type))
    .map((tx: any) => ({
      id: tx.id,
      rawType: tx.type,
      typeLabel: TX_TYPE_LABEL[tx.type] || tx.type,
      amount: Math.abs(parseFloat(tx.amount) || 0),
      isCredit: tx.type === "deposit" || tx.type === "transfer_in",
      status: tx.status ? tx.status.charAt(0).toUpperCase() + tx.status.slice(1) : '',
      date: tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : '',
    }));

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      {/* Balance Cards Carousel — Total Portfolio card is first */}
      <Carousel className="w-full">
        <CarouselContent className="-ml-4">
          {balancesLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <CarouselItem key={i} className="pl-4 basis-[85%] md:basis-1/3 lg:basis-1/5">
                <Card className="border-primary/20 bg-primary text-primary-foreground shadow-xl overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#1F7AE0] to-[#1565C0] opacity-100" />
                  <CardHeader className="pb-2 relative z-10">
                    <Skeleton className="h-4 w-24 bg-white/20" />
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <Skeleton className="h-8 w-32 bg-white/20" />
                    <Skeleton className="h-3 w-20 mt-2 bg-white/20" />
                  </CardContent>
                </Card>
              </CarouselItem>
            ))
          ) : (
            <>
              {/* Total Portfolio card */}
              <CarouselItem className="pl-4 basis-[85%] md:basis-1/3 lg:basis-1/5">
                <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="border-primary/20 bg-primary text-primary-foreground shadow-xl overflow-hidden relative group h-full" data-testid="total-portfolio-card">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1F7AE0] to-[#1565C0] opacity-100" />
                    <div className="absolute top-0 right-0 p-3 opacity-20 transition-opacity group-hover:opacity-30 text-white relative z-10">
                      <PieChart className="w-24 h-24 -mr-8 -mt-8 rotate-12" />
                    </div>
                    <CardHeader className="pb-2 relative z-10">
                      <CardTitle className="text-xs font-bold uppercase tracking-widest text-white/80 flex items-center gap-2">
                        <PieChart className="w-3.5 h-3.5 text-white" />
                        Total Portfolio
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10">
                      <div className="text-2xl font-display font-bold tracking-tight text-white" data-testid="total-portfolio-value">
                        ${totalPortfolio.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      {mappedPositions.length > 0 ? (
                        <div className={`text-xs mt-2 font-medium flex items-center gap-1 ${totalOpenPnl >= 0 ? "text-green-300" : "text-red-300"}`} data-testid="total-open-pnl">
                          {totalOpenPnl >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {totalOpenPnl >= 0 ? "+" : ""}{totalOpenPnl.toFixed(2)} unrealised
                        </div>
                      ) : (
                        <div className="text-xs mt-2 text-white/60 font-medium italic">All Accounts</div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </CarouselItem>

              {/* Individual balance cards */}
              {mappedBalances.map((balance) => {
                const Icon = getBalanceIcon(balance.id);
                return (
                  <CarouselItem key={balance.id} className="pl-4 basis-[85%] md:basis-1/3 lg:basis-1/5">
                    <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                      <Card className="border-primary/20 bg-primary text-primary-foreground shadow-xl overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#1F7AE0] to-[#1565C0] opacity-100" />
                        <div className="absolute top-0 right-0 p-3 opacity-20 transition-opacity group-hover:opacity-30 text-white relative z-10">
                          <Icon className="w-24 h-24 -mr-8 -mt-8 rotate-12" />
                        </div>
                        <CardHeader className="pb-2 relative z-10">
                          <CardTitle className="text-xs font-bold uppercase tracking-widest text-white/80 flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5 text-white" />
                            {balance.label}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="relative z-10">
                          <div className="text-2xl font-display font-bold tracking-tight text-white">
                            ${balance.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </div>
                          {balance.id !== 'wallet' ? (
                            <div className="text-xs mt-2 text-white/60 font-medium italic">Trading Account</div>
                          ) : (
                            <div className="text-xs mt-2 text-white/60 font-medium italic">Available Funds</div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  </CarouselItem>
                );
              })}
            </>
          )}
        </CarouselContent>
      </Carousel>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 shadow-sm" asChild>
          <Link href="/platform/trade/EURUSD">
            <BarChart2 className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Quick Trade</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 shadow-sm" asChild>
          <Link href="/platform/copy-trading">
            <Copy className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Copy Trading</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 shadow-sm" asChild>
          <Link href="/platform/ai-bots">
            <Bot className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">AI Bots</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-card hover:bg-accent text-foreground border border-border/50 shadow-sm" asChild>
          <Link href="/platform/wallet">
            <Plus className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Deposit</span>
          </Link>
        </Button>
      </div>

      {/* Open Positions */}
      {(positionsLoading || mappedPositions.length > 0) && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Open Positions
              {!positionsLoading && (
                <Badge className="bg-primary/10 text-primary border-primary/20 font-bold">{mappedPositions.length}</Badge>
              )}
            </h2>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 text-xs font-bold uppercase tracking-wider" asChild>
              <Link href="/platform/trade/EURUSD">Trade <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Link>
            </Button>
          </div>

          <Card className="border-border/40 bg-card/50" data-testid="open-positions-card">
            <CardContent className="p-0">
              {positionsLoading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className={`flex items-center justify-between p-4 ${i !== 1 ? "border-b border-border/40" : ""}`}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div><Skeleton className="h-4 w-16 mb-1" /><Skeleton className="h-3 w-28" /></div>
                    </div>
                    <div className="text-right"><Skeleton className="h-4 w-20 mb-1" /><Skeleton className="h-3 w-14" /></div>
                  </div>
                ))
              ) : (
                mappedPositions.map((pos, i) => (
                  <Link key={pos.id} href={`/platform/trade/${pos.symbol}`}>
                    <div
                      className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors cursor-pointer ${i !== mappedPositions.length - 1 ? "border-b border-border/40" : ""}`}
                      data-testid={`row-position-${pos.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs border ${
                          pos.side === "buy" ? "bg-success/10 text-success border-success/20" : "bg-destructive/10 text-destructive border-destructive/20"
                        }`}>
                          {pos.symbol.substring(0, 3)}
                        </div>
                        <div>
                          <div className="font-bold text-sm tracking-tight">{pos.symbol}</div>
                          <div className="text-[10px] text-muted-foreground uppercase font-semibold flex items-center gap-1.5">
                            <span className={pos.side === "buy" ? "text-success" : "text-destructive"}>{pos.side?.toUpperCase()}</span>
                            <span>• {pos.lotSize} lots</span>
                            <span>• Entry {pos.entryPrice.toFixed(5)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <div>
                          <div className={`font-bold text-sm ${pos.pnl >= 0 ? "text-success" : "text-destructive"}`}>
                            {pos.pnl >= 0 ? "+" : ""}{pos.pnl.toFixed(2)} USD
                          </div>
                          <div className="text-[10px] text-muted-foreground">{pos.openedAt}</div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Trading Activity */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display tracking-tight">Trading Activity</h2>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 text-xs font-bold uppercase tracking-wider" asChild>
              <Link href="/platform/trading-history">History <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Link>
            </Button>
          </div>

          <Card className="border-border/40 bg-card/50">
            <CardContent className="p-0">
              {tradesLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className={`flex items-center justify-between p-4 ${i !== 2 ? 'border-b border-border/40' : ''}`}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div>
                        <Skeleton className="h-4 w-16 mb-1" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-4 w-16 mb-1" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))
              ) : mappedTrades.length > 0 ? (
                mappedTrades.slice(0, 4).map((trade, i) => (
                  <div key={trade.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== mappedTrades.slice(0, 4).length - 1 ? 'border-b border-border/40' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                        trade.side === 'Buy' ? 'bg-success/10 text-success border border-success/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                      }`}>
                        {trade.symbol.substring(0, 2)}
                      </div>
                      <div>
                        <div className="font-bold text-sm tracking-tight">{trade.symbol}</div>
                        <div className="text-[10px] text-muted-foreground uppercase font-semibold">{trade.side} • {trade.lot} Lots</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold text-sm ${trade.pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)} USD
                      </div>
                      <div className="text-[10px] text-muted-foreground">{trade.date}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm">No recent trades found.</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Transaction History */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display tracking-tight">Transaction History</h2>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 text-xs font-bold uppercase tracking-wider" asChild>
              <Link href="/platform/wallet">Wallet <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Link>
            </Button>
          </div>

          <Card className="border-border/40 bg-card/50">
            <CardContent className="p-0">
              {transactionsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className={`flex items-center justify-between p-4 ${i !== 2 ? 'border-b border-border/40' : ''}`}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div>
                        <Skeleton className="h-4 w-16 mb-1" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-4 w-16 mb-1" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))
              ) : mappedTransactions.length > 0 ? (
                mappedTransactions.slice(0, 4).map((tx, i, arr) => {
                  const Icon = tx.rawType === "deposit" ? Plus
                    : tx.rawType === "withdrawal" ? ArrowUpRight
                    : tx.rawType === "transfer_in" ? ArrowDownRight
                    : ArrowUpRight;
                  return (
                    <div key={tx.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== arr.slice(0, 4).length - 1 ? 'border-b border-border/40' : ''}`} data-testid={`row-dashboard-tx-${tx.id}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-border/50 ${
                          tx.isCredit ? 'bg-success/5 text-success' : 'bg-destructive/5 text-destructive'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-sm tracking-tight">{tx.typeLabel}</div>
                          <div className="text-[10px] text-muted-foreground uppercase font-semibold">{tx.date}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold text-sm ${tx.isCredit ? 'text-success' : 'text-destructive'}`}>
                          {tx.isCredit ? '+' : '−'}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                        </div>
                        <div className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                          {tx.status}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm">No transactions found.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

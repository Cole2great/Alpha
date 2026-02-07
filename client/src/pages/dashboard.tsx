import { motion } from "framer-motion";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { BALANCES, RECENT_TRANSACTIONS, TRADING_HISTORY } from "@/lib/mock-data";
import { ArrowUpRight, Copy, Plus, TrendingUp, BarChart2, ArrowRight, Bot, Wallet, Activity, Zap, ShieldCheck, PieChart } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      toast({
        title: "Welcome back, Alex",
        description: "Successfully logged in to AlphaTradeFX.",
        duration: 3000,
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Map balance types to specific icons for dashboard
  const getBalanceIcon = (id: string) => {
    switch (id) {
      case 'wallet': return Wallet;
      case 'live': return TrendingUp;
      case 'copy': return Copy;
      case 'bot': return Bot;
      default: return Bot;
    }
  };

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      {/* Balance Cards Carousel */}
      <Carousel className="w-full">
        <CarouselContent className="-ml-4">
          {BALANCES.map((balance) => {
            const Icon = getBalanceIcon(balance.id);
            return (
              <CarouselItem key={balance.id} className="pl-4 basis-[85%] md:basis-1/3 lg:basis-1/4">
                <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="border-primary/20 bg-primary text-primary-foreground shadow-xl overflow-hidden relative group">
                    {/* Background Gradient for all modes */}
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
                        <div className={`text-xs mt-2 flex items-center font-medium ${balance.change >= 0 ? 'text-white' : 'text-red-200'}`}>
                          {balance.change >= 0 ? '+' : ''}{balance.change.toFixed(2)} USD
                          <span className="text-white/60 ml-1 font-normal italic">last 24h PNL</span>
                        </div>
                      ) : (
                        <div className="text-xs mt-2 text-white/60 font-medium italic">
                          Available Funds
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </CarouselItem>
            );
          })}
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
              {TRADING_HISTORY.slice(0, 4).map((trade, i) => (
                <div key={trade.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== TRADING_HISTORY.slice(0, 4).length - 1 ? 'border-b border-border/40' : ''}`}>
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
              ))}
              {TRADING_HISTORY.length === 0 && (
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
              {RECENT_TRANSACTIONS.map((tx, i) => (
                <div key={tx.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== RECENT_TRANSACTIONS.length - 1 ? 'border-b border-border/40' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-border/50 ${
                      tx.type === 'Deposit' ? 'bg-success/5 text-success' : 
                      tx.type === 'Withdrawal' ? 'bg-destructive/5 text-destructive' : 
                      'bg-primary/5 text-primary'
                    }`}>
                      {tx.type === 'Deposit' ? <Plus className="w-5 h-5" /> : 
                       tx.type === 'Withdrawal' ? <ArrowUpRight className="w-5 h-5 rotate-90" /> :
                       <TrendingUp className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-bold text-sm tracking-tight">{tx.type}</div>
                      <div className="text-[10px] text-muted-foreground uppercase font-semibold">{tx.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold text-sm ${tx.amount > 0 ? 'text-success' : 'text-foreground'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} USD
                    </div>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                      {tx.status}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

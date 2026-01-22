import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { BALANCES, RECENT_TRANSACTIONS, TRADING_HISTORY } from "@/lib/mock-data";
import { ArrowUpRight, Copy, Plus, TrendingUp, Zap, ArrowRight, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Welcome back to AlphaTradeFX, Alex</p>
      </div>

      {/* Balance Cards Carousel */}
      <Carousel className="w-full">
        <CarouselContent className="-ml-4">
          {BALANCES.map((balance) => (
            <CarouselItem key={balance.id} className="pl-4 basis-[85%] md:basis-1/3 lg:basis-1/4">
              <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="border-border/40 bg-card dark:bg-card shadow-xl overflow-hidden relative group light:bg-primary light:text-primary-foreground light:border-primary/20">
                  {/* We use CSS classes to handle the light mode color shift as requested */}
                  <div className="absolute inset-0 hidden light:block bg-gradient-to-br from-primary to-secondary opacity-100" />
                  
                  <div className={`absolute top-0 right-0 p-3 opacity-10 transition-opacity group-hover:opacity-20 dark:block ${balance.color} light:text-white light:opacity-20`}>
                    <balance.icon className="w-24 h-24 -mr-8 -mt-8 rotate-12" />
                  </div>
                  
                  <CardHeader className="pb-2 relative z-10">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground light:text-white/80 flex items-center gap-2">
                      <balance.icon className={`w-3.5 h-3.5 ${balance.color} light:text-white`} />
                      {balance.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-2xl font-display font-bold tracking-tight light:text-white">
                      ${balance.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                    <div className={`text-xs mt-2 flex items-center font-medium ${balance.change >= 0 ? 'text-success dark:text-success light:text-white' : 'text-destructive dark:text-destructive light:text-red-200'}`}>
                      {balance.change >= 0 ? '+' : ''}{balance.change}%
                      <span className="text-muted-foreground dark:text-muted-foreground ml-1 font-normal italic light:text-white/60">last 24h</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 shadow-sm" asChild>
          <Link href="/trade/EURUSD">
            <Zap className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Quick Trade</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 shadow-sm" asChild>
          <Link href="/copy-trading">
            <Copy className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Copy Trading</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 shadow-sm" asChild>
          <Link href="/ai-bots">
            <Shield className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">AI Bots</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-5 flex flex-col gap-2 bg-card hover:bg-accent text-foreground border border-border/50 shadow-sm" asChild>
          <Link href="/wallet">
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
              <Link href="/trading-history">History <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Link>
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
              <Link href="/wallet">Wallet <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Link>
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
                      {tx.type === 'Deposit' ? <ArrowUpRight className="w-5 h-5" /> : 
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
      
      <style dangerouslySetInnerHTML={{ __html: `
        .light .light\\:bg-primary {
          background-color: hsl(var(--primary)) !important;
          border-color: rgba(255, 255, 255, 0.1) !important;
        }
        .light .light\\:text-white {
          color: white !important;
        }
        .light .light\\:text-white\\/80 {
          color: rgba(255, 255, 255, 0.8) !important;
        }
        .light .light\\:text-white\\/60 {
          color: rgba(255, 255, 255, 0.6) !important;
        }
      `}} />
    </div>
  );
}

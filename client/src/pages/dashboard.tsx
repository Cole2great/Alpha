import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { BALANCES, RECENT_TRANSACTIONS } from "@/lib/mock-data";
import { ArrowUpRight, Copy, Plus, TrendingUp, Zap, ArrowRight, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-2xl font-display font-bold text-foreground">Overview</h1>
        <p className="text-muted-foreground text-sm">Welcome back, Alex</p>
      </div>

      {/* Balance Cards Carousel */}
      <Carousel className="w-full">
        <CarouselContent className="-ml-4">
          {BALANCES.map((balance) => (
            <CarouselItem key={balance.id} className="pl-4 basis-[85%] md:basis-1/3 lg:basis-1/4">
              <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="border-white/5 bg-gradient-to-br from-card to-card/50 shadow-xl overflow-hidden relative">
                  <div className={`absolute top-0 right-0 p-3 opacity-20 ${balance.color}`}>
                    <balance.icon className="w-24 h-24 -mr-8 -mt-8 rotate-12" />
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <balance.icon className={`w-4 h-4 ${balance.color}`} />
                      {balance.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-display font-bold tracking-tight">
                      ${balance.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                    <div className={`text-xs mt-1 flex items-center ${balance.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {balance.change >= 0 ? '+' : ''}{balance.change}%
                      <span className="text-muted-foreground ml-1">last 24h</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Button size="lg" className="h-auto py-4 flex flex-col gap-1 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20" asChild>
          <Link href="/trade/EURUSD">
            <Zap className="w-6 h-6 mb-1" />
            <span className="text-xs font-semibold">Quick Trade</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-4 flex flex-col gap-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20" asChild>
          <Link href="/copy-trading">
            <Copy className="w-6 h-6 mb-1" />
            <span className="text-xs font-semibold">Copy Trading</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-4 flex flex-col gap-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20" asChild>
          <Link href="/ai-bots">
            <Shield className="w-6 h-6 mb-1" />
            <span className="text-xs font-semibold">AI Bots</span>
          </Link>
        </Button>
        <Button size="lg" className="h-auto py-4 flex flex-col gap-1 bg-card hover:bg-accent text-foreground border border-white/5" asChild>
          <Link href="/wallet">
            <Plus className="w-6 h-6 mb-1" />
            <span className="text-xs font-semibold">Deposit</span>
          </Link>
        </Button>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold font-display">Recent Activity</h2>
          <Button variant="link" className="text-primary text-xs">View All <ArrowRight className="w-3 h-3 ml-1" /></Button>
        </div>

        <Card className="border-white/5 bg-card/50">
          <CardContent className="p-0">
            {RECENT_TRANSACTIONS.map((tx, i) => (
              <div key={tx.id} className={`flex items-center justify-between p-4 ${i !== RECENT_TRANSACTIONS.length - 1 ? 'border-b border-white/5' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === 'Deposit' ? 'bg-success/10 text-success' : 
                    tx.type === 'Withdrawal' ? 'bg-destructive/10 text-destructive' : 
                    'bg-primary/10 text-primary'
                  }`}>
                    {tx.type === 'Deposit' ? <ArrowUpRight className="w-5 h-5" /> : 
                     tx.type === 'Withdrawal' ? <ArrowUpRight className="w-5 h-5 rotate-45" /> :
                     <TrendingUp className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{tx.type}</div>
                    <div className="text-xs text-muted-foreground">{tx.date}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-medium text-sm ${tx.amount > 0 ? 'text-success' : 'text-foreground'}`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount} USD
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded-full inline-block">
                    {tx.status}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

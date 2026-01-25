import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AI_BOTS } from "@/lib/mock-data";
import { Bot, TrendingUp, ChevronRight, Activity, Play, Pause, PlusCircle, History, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function AIBots() {
  const activeBots = AI_BOTS.filter(b => [1].includes(b.id));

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

      {/* Active Bots Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Zap className="w-5 h-5 text-warning fill-warning" /> Active Algorithms
          </h2>
          <Badge variant="outline" className="border-success/20 bg-success/5 text-success">
            {activeBots.length} Bots Online
          </Badge>
        </div>

        <div className="grid gap-6">
          {activeBots.map((bot) => (
            <Card key={`active-${bot.id}`} className="border-success/20 bg-success/5 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <div className="flex-1 flex items-center gap-6">
                    <div className="p-4 rounded-2xl bg-success/10 text-success">
                      <Bot className="w-10 h-10" />
                    </div>
                    <div className="space-y-1">
                      <Link href={`/ai-bots/${bot.id}`}>
                        <h3 className="text-xl font-bold hover:text-primary cursor-pointer">{bot.name}</h3>
                      </Link>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase font-bold tracking-wider">
                        <span className="flex items-center gap-1"><History className="w-3 h-3" /> 4d 12h Uptime</span>
                        <span className="flex items-center gap-1 text-success"><Activity className="w-3 h-3" /> Live Execution</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-8 px-8 border-x border-success/10 hidden lg:flex">
                    <div className="text-center">
                      <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Allocated</div>
                      <div className="text-xl font-bold font-display">$5,000.00</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Net Profit</div>
                      <div className="text-xl font-bold font-display text-success">+$182.45</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Daily Avg</div>
                      <div className="text-xl font-bold font-display text-success">+0.85%</div>
                    </div>
                  </div>

                  <div className="flex gap-3 w-full md:w-auto">
                    <Button className="flex-1 bg-success hover:bg-success/90 text-white font-bold h-12" size="sm">
                      <PlusCircle className="w-4 h-4 mr-2" /> Top Up
                    </Button>
                    <Button variant="outline" className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/5 font-bold h-12" size="sm">
                      <Pause className="w-4 h-4 mr-2" /> Stop Bot
                    </Button>
                    <Link href={`/ai-bots/${bot.id}`} className="flex-none">
                      <Button variant="ghost" size="icon" className="h-12 w-12 border border-border/50 bg-background/50">
                        <ChevronRight className="w-5 h-5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Available Bots Section */}
      <section className="space-y-6 pt-8">
        <h2 className="text-2xl font-display font-bold">Bot Catalog</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {AI_BOTS.map((bot) => (
            <motion.div 
              key={bot.id}
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="border-border/50 bg-card/50 overflow-hidden group">
                <div className="h-2 bg-primary/20 w-full">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${bot.accuracy}%` }}
                    className="h-full bg-primary"
                  />
                </div>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start justify-between">
                    <Link href={`/ai-bots/${bot.id}`} className="p-3 rounded-2xl bg-primary/10 text-primary cursor-pointer hover:scale-110 transition-transform">
                      <Bot className="w-6 h-6" />
                    </Link>
                    <Badge variant="outline" className="uppercase tracking-widest text-[10px]">
                      {bot.risk} Risk
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <Link href={`/ai-bots/${bot.id}`}>
                      <h3 className="text-xl font-bold font-display cursor-pointer hover:text-primary transition-colors">{bot.name}</h3>
                    </Link>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {bot.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1 text-center bg-muted/30 p-3 rounded-xl">
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Monthly ROI</span>
                      <div className="text-lg font-bold text-success">
                        +{bot.return}%
                      </div>
                    </div>
                    <div className="space-y-1 text-center bg-muted/30 p-3 rounded-xl">
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Win Rate</span>
                      <div className="text-lg font-bold">
                        {bot.accuracy}%
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1 bg-primary hover:bg-primary/90 text-white transition-all h-12 font-bold shadow-lg shadow-primary/20">
                      Activate
                    </Button>
                    <Link href={`/ai-bots/${bot.id}`} className="flex-1">
                      <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent font-bold">
                        View Stats
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

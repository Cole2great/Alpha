import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AI_BOTS } from "@/lib/mock-data";
import { Bot, TrendingUp, ChevronRight, Activity, Binary } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function AIBots() {
  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold">AI Trading Bots</h1>
          <p className="text-muted-foreground">High-performance algorithms trading for you 24/7</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
          <Activity className="w-4 h-4 text-primary animate-pulse" />
          <span className="text-xs font-semibold text-primary">8 Live Strategies</span>
        </div>
      </div>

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
                  <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground uppercase">Monthly ROI</span>
                    <div className="text-lg font-bold text-success flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      {bot.return}%
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground uppercase">Win Rate</span>
                    <div className="text-lg font-bold text-foreground">
                      {bot.accuracy}%
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white transition-all h-12 shadow-[0_4px_12px_rgba(31,122,224,0.3)] font-bold">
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
    </div>
  );
}

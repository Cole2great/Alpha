import { COPY_TRADERS, USER_PORTFOLIO } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, TrendingUp, ChevronRight, Play, Pause, PlusCircle, History } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { Link } from "wouter";

const generateChartData = (trend: number) => {
  return Array.from({ length: 20 }, (_, i) => ({
    value: 100 + (i * trend) + (Math.random() * 20 - 10)
  }));
};

export default function CopyTrading() {
  const activeCopies = COPY_TRADERS.filter(t => [1, 2].includes(t.id));

  return (
    <div className="container p-4 md:p-6 space-y-12 max-w-7xl mx-auto">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold text-gradient-blue">
          Copy Trading
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Automatically mirror the world's best traders and earn passive income with precision execution.
        </p>
      </div>

      {/* Active Copy Trading Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Play className="w-5 h-5 text-success fill-success" /> Active Copies
          </h2>
          <Badge variant="outline" className="border-success/20 bg-success/5 text-success">
            {activeCopies.length} Strategies Running
          </Badge>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          {activeCopies.map((trader) => (
            <Card key={`active-${trader.id}`} className="border-primary/20 bg-primary/5 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-16 h-16 border-2 border-primary/20">
                      <AvatarImage src={trader.avatar} />
                      <AvatarFallback>{trader.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <Link href={`/copy-trading/${trader.id}`}>
                        <h3 className="font-bold text-lg hover:text-primary cursor-pointer">{trader.name}</h3>
                      </Link>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <History className="w-3 h-3" /> Active for 14 days
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-success text-white">Running</Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase text-muted-foreground font-bold">Invested</div>
                    <div className="text-lg font-bold font-display">$2,500.00</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase text-muted-foreground font-bold">Profit</div>
                    <div className="text-lg font-bold font-display text-success">+$342.10</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase text-muted-foreground font-bold">ROI</div>
                    <div className="text-lg font-bold font-display text-success">+13.6%</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button className="flex-1 bg-primary text-white font-bold h-11" size="sm">
                    <PlusCircle className="w-4 h-4 mr-2" /> Increase
                  </Button>
                  <Button variant="outline" className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/5 font-bold h-11" size="sm">
                    <Pause className="w-4 h-4 mr-2" /> Stop Copy
                  </Button>
                  <Link href={`/copy-trading/${trader.id}`} className="flex-none">
                    <Button variant="ghost" size="icon" className="h-11 w-11 border border-border/50">
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Available Traders Section */}
      <section className="space-y-6 pt-8">
        <h2 className="text-2xl font-display font-bold">Recommended Traders</h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {COPY_TRADERS.map((trader) => (
            <Card key={trader.id} className="relative overflow-hidden border-border/50 bg-card/40 hover:bg-card/60 transition-all duration-300 group">
              <div className="absolute inset-x-0 top-0 h-48 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={generateChartData(trader.return > 30 ? 5 : 2)}>
                    <Area type="monotone" dataKey="value" stroke="var(--color-primary)" fill="var(--color-primary)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="p-6 pt-12 flex flex-col items-center text-center relative z-10">
                <Link href={`/copy-trading/${trader.id}`} className="relative mb-6 cursor-pointer hover:scale-105 transition-transform">
                  <Avatar className="w-24 h-24 border-4 border-background shadow-2xl ring-2 ring-primary/20">
                    <AvatarImage src={trader.avatar} />
                    <AvatarFallback className="text-xl font-bold">{trader.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 bg-success text-white p-1.5 rounded-full shadow-lg">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </Link>

                <div className="space-y-1 mb-6">
                  <Link href={`/copy-trading/${trader.id}`}>
                    <h3 className="font-bold text-2xl font-display tracking-tight cursor-pointer hover:text-primary transition-colors">{trader.name}</h3>
                  </Link>
                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">
                    <Users className="w-3 h-3 text-primary" /> {trader.copiers} Global Copiers
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full mb-8">
                  <div className="bg-muted/40 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-inner text-center">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Return (30d)</div>
                    <div className="text-2xl font-display font-black text-success">+{trader.return}%</div>
                  </div>
                  <div className="bg-muted/40 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-inner text-center">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Risk Index</div>
                    <div className="text-2xl font-display font-black text-foreground">{trader.risk === 'High' ? '09' : trader.risk === 'Medium' ? '05' : '02'}</div>
                  </div>
                </div>

                <div className="flex gap-2 w-full">
                  <Button className="flex-1 h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-2xl shadow-[0_10px_20px_-5px_rgba(31,122,224,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]">
                    Start Copying
                  </Button>
                  <Link href={`/copy-trading/${trader.id}`}>
                    <Button variant="outline" className="h-14 px-4 border-border/50 hover:bg-accent font-bold rounded-2xl">
                      View Stats
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

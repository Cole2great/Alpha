import { COPY_TRADERS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, TrendingUp, Info, ChevronRight } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { Link } from "wouter";

// Fake data generator for the chart
const generateChartData = (trend: number) => {
  return Array.from({ length: 20 }, (_, i) => ({
    value: 100 + (i * trend) + (Math.random() * 20 - 10)
  }));
};

export default function CopyTrading() {
  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      <div className="text-center space-y-4 mb-12">
        <h1 className="text-4xl font-display font-bold text-gradient-blue">
          Copy Trading
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Connect with the world's best traders. Automatically mirror their portfolios and earn passive income with precision execution.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {COPY_TRADERS.map((trader) => (
          <Card key={trader.id} className="relative overflow-hidden border-border/50 bg-card/40 hover:bg-card/60 transition-all duration-300 group">
            {/* Background Chart Overlay */}
            <div className="absolute inset-x-0 top-0 h-48 opacity-10 group-hover:opacity-20 transition-opacity">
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
                <div className="bg-muted/40 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-inner">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Return (30d)</div>
                  <div className="text-2xl font-display font-black text-success">+{trader.return}%</div>
                </div>
                <div className="bg-muted/40 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-inner">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Risk Index</div>
                  <div className="text-2xl font-display font-black text-foreground">{trader.risk === 'High' ? '09' : trader.risk === 'Medium' ? '05' : '02'}</div>
                </div>
              </div>

              <div className="flex items-center justify-between w-full mb-8 px-2">
                <Badge variant="outline" className={`
                  px-3 py-1 text-[10px] uppercase font-bold tracking-tighter
                  ${trader.risk === 'High' ? 'text-destructive border-destructive/20 bg-destructive/5' : 
                    trader.risk === 'Medium' ? 'text-warning border-warning/20 bg-warning/5' : 
                    'text-success border-success/20 bg-success/5'}
                `}>
                  {trader.risk} VOLATILITY
                </Badge>
                <Link href={`/copy-trading/${trader.id}`} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer">
                  View Stats <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-2xl shadow-[0_10px_20px_-5px_rgba(31,122,224,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]">
                Start Copying
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { COPY_TRADERS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, Shield, TrendingUp } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

// Fake data generator for the chart
const generateChartData = (trend: number) => {
  return Array.from({ length: 20 }, (_, i) => ({
    value: 100 + (i * trend) + (Math.random() * 20 - 10)
  }));
};

export default function CopyTrading() {
  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
          Copy Trading
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Automatically copy the trades of top performing investors. 
          Passive income made simple.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {COPY_TRADERS.map((trader) => (
          <Card key={trader.id} className="overflow-hidden border-white/5 bg-card/50 hover:bg-card/80 transition-all hover:-translate-y-1 duration-300">
            <div className="h-24 bg-gradient-to-r from-purple-500/10 to-blue-500/10 relative">
               {/* Mini Chart Background */}
               <div className="absolute inset-0 opacity-20">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={generateChartData(trader.return > 30 ? 5 : 2)}>
                     <Area type="monotone" dataKey="value" stroke="currentColor" fill="currentColor" className="text-purple-500" />
                   </AreaChart>
                 </ResponsiveContainer>
               </div>
            </div>
            
            <div className="px-6 relative">
              <div className="absolute -top-10 left-6">
                <Avatar className="w-20 h-20 border-4 border-card shadow-lg">
                  <AvatarImage src={trader.avatar} />
                  <AvatarFallback>{trader.name[0]}</AvatarFallback>
                </Avatar>
              </div>
              
              <div className="mt-12 flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg">{trader.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="w-3 h-3" /> {trader.copiers} copiers
                  </div>
                </div>
                <Badge variant="outline" className={`
                  ${trader.risk === 'High' ? 'text-destructive border-destructive/20 bg-destructive/5' : 
                    trader.risk === 'Medium' ? 'text-warning border-warning/20 bg-warning/5' : 
                    'text-success border-success/20 bg-success/5'}
                `}>
                  {trader.risk} Risk
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-muted/30 p-3 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground mb-1">Return (30d)</div>
                  <div className="text-xl font-display font-bold text-success">+{trader.return}%</div>
                </div>
                <div className="bg-muted/30 p-3 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground mb-1">Win Rate</div>
                  <div className="text-xl font-display font-bold">68%</div>
                </div>
              </div>

              <Button className="w-full mb-6 bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-900/20">
                <Copy className="w-4 h-4 mr-2" />
                Copy {trader.name}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

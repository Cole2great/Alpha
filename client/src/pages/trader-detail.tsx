import { useParams, Link } from "wouter";
import { COPY_TRADERS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, TrendingUp, Clock, Shield, BarChart3, Briefcase, PlusCircle, Pause, History } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const performanceData = [
  { month: 'Jan', equity: 1000 },
  { month: 'Feb', equity: 1200 },
  { month: 'Mar', equity: 1100 },
  { month: 'Apr', equity: 1500 },
  { month: 'May', equity: 1800 },
  { month: 'Jun', equity: 1700 },
  { month: 'Jul', equity: 2100 },
];

const tradingHistory = [
  { id: 1, pair: "EURUSD", type: "Buy", profit: "+$124.50", time: "2h ago" },
  { id: 2, pair: "GBPUSD", type: "Sell", profit: "+$89.20", time: "5h ago" },
  { id: 3, pair: "BTCUSD", type: "Buy", profit: "-$45.10", time: "1d ago" },
  { id: 4, pair: "XAUUSD", type: "Buy", profit: "+$210.00", time: "2d ago" },
];

export default function TraderDetail() {
  const { id } = useParams();
  const trader = COPY_TRADERS.find(t => t.id === Number(id)) || COPY_TRADERS[0];
  const isActive = [1, 2].includes(trader.id);

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-6xl mx-auto">
      <Link href="/platform/copy-trading">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Traders
        </Button>
      </Link>

      <div className="flex flex-col lg:grid lg:grid-cols-[1fr,350px] gap-8">
        <div className="space-y-8">
          {/* Profile Header */}
          <div className="flex items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-primary/20 shadow-xl">
              <AvatarImage src={trader.avatar} />
              <AvatarFallback>{trader.name[0]}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-display font-bold">{trader.name}</h1>
                <Badge variant="default" className="bg-success text-white border-none">Pro Trader</Badge>
                {isActive && <Badge variant="outline" className="border-success text-success bg-success/5 animate-pulse">Active Investment</Badge>}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {trader.copiers} Copiers</div>
                <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> 2 Years Active</div>
                <div className="flex items-center gap-1.5"><Shield className="w-4 h-4" /> Verified Strategy</div>
              </div>
            </div>
          </div>

          {/* Active Investment Overview */}
          {isActive && (
            <Card className="border-primary/20 bg-primary/5 shadow-inner">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-widest text-primary font-bold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> My Investment Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Investment</div>
                  <div className="text-2xl font-bold font-display">$2,500.00</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Total Profit</div>
                  <div className="text-2xl font-bold font-display text-success">+$342.10</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">ROI (Total)</div>
                  <div className="text-2xl font-bold font-display text-success">+13.6%</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Days Active</div>
                  <div className="text-2xl font-bold font-display">14 Days</div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Chart */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-display">{isActive ? "My Investment Growth" : "Trader Equity Curve"}</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">1M</Button>
                <Button variant="outline" size="sm">3M</Button>
                <Button variant="default" size="sm">All Time</Button>
              </div>
            </CardHeader>
            <CardContent className="h-[350px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Area type="monotone" dataKey="equity" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorEquity)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Trading History */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <History className="w-5 h-5 text-primary" /> Recent Trading History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tradingHistory.map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-border/50">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg font-bold text-xs ${trade.type === 'Buy' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                        {trade.type}
                      </div>
                      <div>
                        <div className="font-bold">{trade.pair}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">{trade.time}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${trade.profit.startsWith('+') ? 'text-success' : 'text-destructive'}`}>
                        {trade.profit}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Realized</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <Card className={`border-primary/20 shadow-2xl sticky top-24 ${isActive ? 'bg-success/5' : 'bg-primary/5'}`}>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Total Profit Share</div>
                <div className="text-3xl font-display font-bold text-success">+{trader.return}%</div>
              </div>
              <div className="space-y-4 pt-4 border-t border-primary/10">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Risk Level</span>
                  <span className="font-bold">{trader.risk}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Performance Fee</span>
                  <span className="font-bold">15%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Min. Investment</span>
                  <span className="font-bold">$500.00</span>
                </div>
              </div>
              {isActive ? (
                <div className="space-y-3">
                  <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-xl shadow-lg shadow-primary/20">
                    <PlusCircle className="w-5 h-5 mr-2" /> Increase Allocation
                  </Button>
                  <Button variant="outline" className="w-full h-12 border-destructive/20 text-destructive hover:bg-destructive/5 font-bold rounded-xl">
                    <Pause className="w-5 h-5 mr-2" /> Stop Copying
                  </Button>
                </div>
              ) : (
                <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-xl shadow-lg shadow-primary/20">
                  Copy This Trader
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/30 p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-sm">Strategy Breakdown</CardTitle></CardHeader>
            <CardContent className="p-0 space-y-4">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4 text-primary" />
                <span className="text-xs text-muted-foreground">Mostly Forex (EURUSD, GBPUSD)</span>
              </div>
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-primary" />
                <span className="text-xs text-muted-foreground">Average hold time: 4.5 hours</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

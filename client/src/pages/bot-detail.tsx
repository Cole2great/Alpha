import { useParams, Link } from "wouter";
import { AI_BOTS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Bot, Zap, TrendingUp, Cpu, Lock, Activity, BarChart3, Binary, Star } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const botPerformance = [
  { day: 'Mon', profit: 45 },
  { day: 'Tue', profit: 52 },
  { day: 'Wed', profit: 48 },
  { day: 'Thu', profit: 61 },
  { day: 'Fri', profit: 55 },
  { day: 'Sat', profit: 67 },
  { day: 'Sun', profit: 72 },
];

export default function BotDetail() {
  const { id } = useParams();
  const bot = AI_BOTS.find(b => b.id === Number(id)) || AI_BOTS[0];

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-6xl mx-auto">
      <Link href="/ai-bots">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to AI Bots
        </Button>
      </Link>

      <div className="flex flex-col lg:grid lg:grid-cols-[1fr,350px] gap-8">
        <div className="space-y-8">
          {/* Bot Header */}
          <div className="flex items-start gap-6">
            <div className="p-6 rounded-3xl bg-primary/10 text-primary border border-primary/20 shadow-inner">
              <Bot className="w-12 h-12" />
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-display font-bold tracking-tight">{bot.name}</h1>
                <Badge variant="outline" className="text-primary border-primary/30">AI Powered</Badge>
              </div>
              <p className="text-muted-foreground max-w-xl">{bot.description}</p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <Activity className="w-4 h-4 text-primary" /> Low Latency Execution
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <Binary className="w-4 h-4 text-primary" /> Neural Network V4.2
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Performance Chart */}
          <Card className="border-border/50 bg-card/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-display">Algorithm Yield</CardTitle>
                <p className="text-xs text-muted-foreground">Daily realized profit (USD)</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-success">
                <TrendingUp className="w-4 h-4" /> Live Tracking
              </div>
            </CardHeader>
            <CardContent className="h-[350px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={botPerformance}>
                  <defs>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#21C7A8" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#21C7A8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }}
                    itemStyle={{ color: '#21C7A8' }}
                  />
                  <Area type="monotone" dataKey="profit" stroke="#21C7A8" fillOpacity={1} fill="url(#colorProfit)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Tech Specs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card/30 border-border/50 p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary"><Cpu className="w-6 h-6" /></div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Processing</div>
                <div className="text-lg font-bold">2.4ms Delay</div>
              </div>
            </Card>
            <Card className="bg-card/30 border-border/50 p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary"><Lock className="w-6 h-6" /></div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Risk Mgmt</div>
                <div className="text-lg font-bold">Hard Stop-Loss</div>
              </div>
            </Card>
            <Card className="bg-card/30 border-border/50 p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary"><BarChart3 className="w-6 h-6" /></div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Win Rate</div>
                <div className="text-lg font-bold">{bot.accuracy}%</div>
              </div>
            </Card>
          </div>
        </div>

        {/* Action Panel */}
        <div className="space-y-6">
          <Card className="border-success/20 bg-success/5 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-32 h-32 -mr-8 -mt-8 rotate-12" />
            </div>
            <CardContent className="p-6 space-y-6 relative z-10">
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Expected Monthly ROI</div>
                <div className="text-3xl font-display font-bold text-success">+{bot.return}%</div>
              </div>
              <div className="space-y-4 pt-4 border-t border-success/10">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Bot Risk Mode</span>
                  <span className="font-bold">{bot.risk}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Max. Daily Drawdown</span>
                  <span className="font-bold">2.5%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">License Fee</span>
                  <span className="font-bold">Free for Alpha Members</span>
                </div>
              </div>
              <Button className="w-full h-14 bg-[#21C7A8] hover:bg-[#1bb095] text-white font-bold text-lg rounded-xl shadow-lg shadow-success/20 transition-all hover:scale-[1.02]">
                Activate Algorithm
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/30 p-6">
            <CardHeader className="p-0 pb-4">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Star className="w-4 h-4 text-warning fill-warning" /> 
                Recent Reviews
              </h3>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-bold italic">"Consistency is key, this bot delivers."</div>
                <div className="text-[10px] text-muted-foreground">User #9421 • 3 days ago</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold italic">"Best HFT bot I've used on this platform."</div>
                <div className="text-[10px] text-muted-foreground">User #2210 • 1 week ago</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

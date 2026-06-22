import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import {
  CheckCircle2,
  Users,
  TrendingUp,
  ShieldCheck,
  Star,
  ChevronRight,
  Play,
  BarChart3,
  Repeat,
  Zap,
  DollarSign,
  Activity,
} from "lucide-react";
import copyTradingHero from "@assets/370527A5-BD04-4D7D-81B1-E9E2E41B7F51_1774297138719.png";

const riskColor = (risk: string) =>
  risk === "low" ? "bg-green-500/10 text-green-500" :
  risk === "high" ? "bg-red-500/10 text-red-500" :
  "bg-yellow-500/10 text-yellow-500";

export default function PublicCopyTradingPage() {
  const { data: rawTraders = [], isLoading: tradersLoading } = useQuery<any[]>({ queryKey: ["/api/copy-trading/traders"] });
  const traders = rawTraders.filter((t: any) => t.isActive).slice(0, 6);

  return (
    <div className="flex flex-col">

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-0 min-h-[85vh] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-blue-950/10 z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent z-0" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">

            {/* Left: Text */}
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold">
                <Users className="w-4 h-4" />
                Copy Trading Platform
              </div>
              <h1 className="text-4xl lg:text-6xl font-display font-bold tracking-tight leading-tight">
                Follow the Best.<br />
                <span className="text-primary">Copy Their Trades.</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Automatically replicate trades from verified professional traders in real time. No experience needed — just choose a trader and let your account grow.
              </p>

              <ul className="space-y-3">
                {[
                  "Easy Passive Income — earn while you sleep",
                  "Auto-Copy Top Traders — zero manual effort",
                  "Profitable Strategies — audited track records",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm font-medium">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link href="/signup">
                  <Button size="lg" className="h-12 px-8 text-base font-bold">
                    Start Copying Now <ChevronRight className="ml-1 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/markets">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base font-bold">
                    Explore Markets
                  </Button>
                </Link>
              </div>

              {/* Quick stats */}
              <div className="flex flex-wrap gap-6 pt-2">
                {[
                  { label: "Active Traders", value: "200+" },
                  { label: "Avg Monthly Return", value: "+28%" },
                  { label: "Subscribers", value: "15,000+" },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="text-xl font-bold text-primary">{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Image */}
            <div className="flex justify-center lg:justify-end">
              <img
                src={copyTradingHero}
                alt="Alpha Markets Copy Trading Platform"
                className="w-full max-w-md lg:max-w-full h-auto object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">How Copy Trading Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Get started in three simple steps and have your first copied trade running within minutes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-px bg-border" />
            {[
              { step: "01", icon: <Users className="w-6 h-6 text-primary" />, title: "Select a Trader", desc: "Browse our list of verified top-performing traders with full performance history and risk profiles." },
              { step: "02", icon: <DollarSign className="w-6 h-6 text-primary" />, title: "Allocate Capital", desc: "Choose how much of your balance to dedicate to this strategy. You stay in full control." },
              { step: "03", icon: <Repeat className="w-6 h-6 text-primary" />, title: "Auto-Copy Trades", desc: "Every trade the expert makes is instantly replicated in your account, proportionally." },
            ].map((item) => (
              <div key={item.step} className="relative flex flex-col items-center text-center p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/40 transition-colors">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                  {item.icon}
                </div>
                <div className="absolute top-5 right-5 text-4xl font-bold text-muted-foreground/15 font-display">{item.step}</div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Traders Showcase */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-bold mb-2">Top Performing Traders</h2>
              <p className="text-muted-foreground">All traders are verified with audited performance records and real money accounts.</p>
            </div>
            <Link href="/signup">
              <Button variant="outline" className="font-semibold shrink-0">
                View All Traders <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {tradersLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {traders.map((trader: any) => {
                const nameParts = (trader.name ?? "").split(" ");
                const initials = `${nameParts[0]?.[0] ?? ""}${nameParts[1]?.[0] ?? ""}`.toUpperCase() || "TR";
                const totalReturn = parseFloat(trader.totalReturn ?? 0);
                const winRate = parseFloat(trader.winRate ?? 0);
                const returnPct = `${totalReturn >= 0 ? "+" : ""}${totalReturn.toFixed(2)}%`;
                const winRatePct = `${winRate.toFixed(0)}%`;
                return (
                  <div key={trader.id} className="p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/40 hover:shadow-lg transition-all group">
                    <div className="flex items-start gap-3 mb-4">
                      <Avatar className="w-12 h-12 shrink-0">
                        {trader.avatar && <AvatarImage src={trader.avatar} alt={trader.name} />}
                        <AvatarFallback className="bg-primary/20 text-primary font-bold text-sm">{initials}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold truncate">{trader.name}</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                        </div>
                        <div className="text-xs text-muted-foreground line-clamp-1">{trader.description}</div>
                      </div>
                      {trader.riskLevel && (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 capitalize ${riskColor(trader.riskLevel)}`}>
                          {trader.riskLevel}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="p-3 rounded-xl bg-muted/50">
                        <div className="text-xs text-muted-foreground mb-0.5">Total Return</div>
                        <div className={`font-bold text-lg ${totalReturn >= 0 ? "text-green-500" : "text-red-500"}`}>{returnPct}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-muted/50">
                        <div className="text-xs text-muted-foreground mb-0.5">Win Rate</div>
                        <div className="font-bold text-lg text-green-500">{winRatePct}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {(trader.totalCopiers ?? 0).toLocaleString()} copiers
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {winRatePct} win rate
                      </span>
                    </div>

                    <Link href="/signup">
                      <Button className="w-full h-9 font-semibold text-sm group-hover:opacity-100 opacity-90 transition-opacity">
                        <Play className="w-3.5 h-3.5 mr-1" /> Copy Trader
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">Everything You Need to Copy Trade</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Professional-grade tools with the simplicity of a single tap.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Activity className="w-5 h-5 text-primary" />, title: "Real-Time Replication", desc: "Trades are copied within milliseconds of the expert executing. No delay, no slippage on your end." },
              { icon: <ShieldCheck className="w-5 h-5 text-primary" />, title: "Verified Track Records", desc: "Every trader listed has undergone performance auditing. No fake or backtested results." },
              { icon: <BarChart3 className="w-5 h-5 text-primary" />, title: "Full Transparency", desc: "View every trade history, win/loss ratio, drawdown, and profit timeline before you copy." },
              { icon: <Zap className="w-5 h-5 text-primary" />, title: "Instant Start & Stop", desc: "Begin or stop copying a trader at any time. Your funds are always accessible." },
              { icon: <TrendingUp className="w-5 h-5 text-primary" />, title: "Proportional Sizing", desc: "Trades are scaled to your allocated balance — so even with $50, you trade like a pro." },
              { icon: <DollarSign className="w-5 h-5 text-primary" />, title: "Zero Commission", desc: "No extra fees for copy trading. You only share a small performance fee on profits." },
            ].map((f) => (
              <div key={f.title} className="flex gap-4 p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/40 transition-colors">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
                  {f.icon}
                </div>
                <div>
                  <h4 className="font-bold mb-1">{f.title}</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Start Earning From Day One</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of traders already growing their portfolio on autopilot. Open a free account and start copying in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="h-14 px-10 text-lg font-bold">
                Open Free Account
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Bot,
  Zap,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  Lock,
  Repeat,
  Activity,
  BarChart3,
  ShieldCheck,
  Star,
  Clock,
  Cpu,
  Scale,
  Grid2X2,
  Sparkles,
} from "lucide-react";
import aiBotsHero from "@assets/85583645-8D01-4EFC-881E-D3622216F256_1774297363352.png";

const BOT_ICONS: Record<string, React.ReactNode> = {
  "AlphaBot Pro":   <Bot className="w-5 h-5 text-primary" />,
  "Neural Scalper": <Cpu className="w-5 h-5 text-green-500" />,
  "Delta Hedger":   <Scale className="w-5 h-5 text-blue-500" />,
  "Quantum Trend":  <Zap className="w-5 h-5 text-amber-500" />,
  "GridMaster AI":  <Grid2X2 className="w-5 h-5 text-purple-500" />,
};

const bots = [
  {
    name: "AlphaBot Pro",
    strategy: "Multi-Pair Trend Following",
    desc: "Scans dozens of Forex pairs simultaneously and enters on confirmed trend breakouts with adaptive take-profit and stop-loss.",
    monthlyReturn: "+34.2%",
    drawdown: "8.1%",
    winRate: "71%",
    badge: "Most Popular",
    badgeColor: "bg-primary/10 text-primary",
  },
  {
    name: "Neural Scalper",
    strategy: "High-Frequency Scalping",
    desc: "Operates on M1–M5 charts, extracting small consistent profits from micro price movements across major pairs.",
    monthlyReturn: "+21.8%",
    drawdown: "4.3%",
    winRate: "79%",
    badge: "Low Risk",
    badgeColor: "bg-green-500/10 text-green-500",
  },
  {
    name: "Delta Hedger",
    strategy: "Market-Neutral Hedging",
    desc: "Simultaneously holds opposing positions on correlated pairs, profiting from divergence while limiting directional exposure.",
    monthlyReturn: "+18.5%",
    drawdown: "3.6%",
    winRate: "83%",
    badge: "Stable",
    badgeColor: "bg-blue-500/10 text-blue-500",
  },
  {
    name: "Quantum Trend",
    strategy: "Momentum + Volume Confirmation",
    desc: "Combines momentum oscillators with volume analysis to enter high-conviction breakout trades on H1–H4 timeframes.",
    monthlyReturn: "+41.7%",
    drawdown: "12.4%",
    winRate: "66%",
    badge: "High Return",
    badgeColor: "bg-amber-500/10 text-amber-500",
  },
  {
    name: "GridMaster AI",
    strategy: "Adaptive Grid Trading",
    desc: "Places layered buy and sell orders across a price range, systematically capturing profit as the market oscillates.",
    monthlyReturn: "+27.3%",
    drawdown: "6.9%",
    winRate: "75%",
    badge: "Steady Income",
    badgeColor: "bg-purple-500/10 text-purple-500",
  },
];

export default function PublicAiBotsPage() {
  return (
    <div className="flex flex-col">

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-0 min-h-[85vh] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-purple-950/10 z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent z-0" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">

            {/* Left: Text */}
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 bg-purple-500/10 text-purple-400 px-4 py-1.5 rounded-full text-sm font-semibold">
                <Bot className="w-4 h-4" />
                AI Trading Bots
              </div>
              <h1 className="text-4xl lg:text-6xl font-display font-bold tracking-tight leading-tight">
                Effortlessly Trade with<br />
                <span className="text-primary">Advanced AI-Powered Bots</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Deploy intelligent algorithms that analyze global markets and execute trades around the clock — no experience or screen time required.
              </p>

              <ul className="space-y-3">
                {[
                  "Generate Profits 24/7 — even while you sleep",
                  "100% Automated Trading — zero manual effort",
                  "Tailored Strategies — from conservative to aggressive",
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
                    Activate a Bot <ChevronRight className="ml-1 w-5 h-5" />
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
                  { label: "Active Bots", value: "5+" },
                  { label: "Avg Monthly Return", value: "+28.7%" },
                  { label: "Min Activation", value: "$10" },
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
                src={aiBotsHero}
                alt="AlphaTradeFX AI Trading Bots"
                className="w-full max-w-md lg:max-w-full h-auto object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">How AI Bots Work</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">From activation to profit — get your bot running in under two minutes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "01", icon: <Bot className="w-6 h-6 text-primary" />, title: "Choose Your Bot", desc: "Browse our five battle-tested bots, each with a different strategy, risk profile, and expected return." },
              { step: "02", icon: <Lock className="w-6 h-6 text-primary" />, title: "Allocate Funds", desc: "Set how much balance from your bot account you want the algorithm to trade with. Start with as little as $10." },
              { step: "03", icon: <Activity className="w-6 h-6 text-primary" />, title: "Earn Automatically", desc: "The bot executes trades 24/7. Watch your PnL grow in real time from your dashboard." },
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

      {/* Bot Cards */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-bold mb-2">Our AI Trading Bots</h2>
              <p className="text-muted-foreground">Pick the strategy that fits your risk appetite and financial goals.</p>
            </div>
            <Link href="/signup">
              <Button variant="outline" className="font-semibold shrink-0">
                View All Bots <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots.map((bot) => (
              <div key={bot.name} className="p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/40 hover:shadow-lg transition-all group flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                      {BOT_ICONS[bot.name]}
                    </div>
                    <div>
                      <div className="font-bold text-base">{bot.name}</div>
                      <div className="text-xs text-muted-foreground">{bot.strategy}</div>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${bot.badgeColor}`}>
                    {bot.badge}
                  </span>
                </div>

                <p className="text-muted-foreground text-sm leading-relaxed mb-5 flex-1">{bot.desc}</p>

                <div className="grid grid-cols-3 gap-2 mb-5">
                  <div className="text-center p-2.5 rounded-xl bg-muted/50">
                    <div className="text-xs text-muted-foreground mb-0.5">Monthly</div>
                    <div className="font-bold text-green-500 text-sm">{bot.monthlyReturn}</div>
                  </div>
                  <div className="text-center p-2.5 rounded-xl bg-muted/50">
                    <div className="text-xs text-muted-foreground mb-0.5">Win Rate</div>
                    <div className="font-bold text-sm">{bot.winRate}</div>
                  </div>
                  <div className="text-center p-2.5 rounded-xl bg-muted/50">
                    <div className="text-xs text-muted-foreground mb-0.5">Max DD</div>
                    <div className="font-bold text-sm text-amber-500">{bot.drawdown}</div>
                  </div>
                </div>

                <Link href="/signup">
                  <Button className="w-full h-9 font-semibold text-sm group-hover:opacity-100 opacity-90 transition-opacity">
                    <Zap className="w-3.5 h-3.5 mr-1.5" /> Activate Bot
                  </Button>
                </Link>
              </div>
            ))}

            {/* Coming soon card */}
            <div className="p-6 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors flex flex-col items-center justify-center text-center gap-4 min-h-[260px]">
              <Sparkles className="w-10 h-10 text-primary" />
              <div>
                <div className="font-bold text-lg mb-1">More Bots Coming</div>
                <div className="text-sm text-muted-foreground">New strategies are added regularly. Sign up to get early access to new bots.</div>
              </div>
              <Link href="/signup">
                <Button size="sm" variant="outline" className="font-semibold">Get Early Access</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">Built for Serious Traders</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Every bot is engineered with institutional-grade risk management and full transparency.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Clock className="w-5 h-5 text-primary" />, title: "24/7 Operation", desc: "Bots run non-stop through weekends, holidays, and volatile market sessions — never missing an opportunity." },
              { icon: <ShieldCheck className="w-5 h-5 text-primary" />, title: "Built-In Risk Controls", desc: "Every bot has configurable stop-loss, drawdown limits, and position sizing to protect your capital." },
              { icon: <BarChart3 className="w-5 h-5 text-primary" />, title: "Live Performance Stats", desc: "Track every trade, PnL, win rate, and drawdown in real time directly from your dashboard." },
              { icon: <Lock className="w-5 h-5 text-primary" />, title: "Non-Custodial", desc: "Bots only trade your allocated balance. You can withdraw, pause, or stop at any time — no lock-ups." },
              { icon: <Repeat className="w-5 h-5 text-primary" />, title: "Adaptive Strategies", desc: "Algorithms self-adjust parameters based on current market volatility and trend conditions." },
              { icon: <Star className="w-5 h-5 text-primary" />, title: "Backtested & Audited", desc: "All bots are rigorously backtested on historical data and forward-tested before going live." },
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

      {/* Performance Comparison */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Bot Performance Overview</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Transparent, real results — no cherry-picked screenshots.</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border/50">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {["Bot", "Strategy", "Avg Monthly Return", "Win Rate", "Max Drawdown", "Risk Level"].map((h) => (
                    <th key={h} className="text-left px-5 py-4 font-semibold text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bots.map((bot, i) => (
                  <tr key={bot.name} className={`border-t border-border/50 hover:bg-muted/20 transition-colors ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                    <td className="px-5 py-4 font-semibold">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center shrink-0">
                          {BOT_ICONS[bot.name]}
                        </div>
                        {bot.name}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{bot.strategy}</td>
                    <td className="px-5 py-4 font-bold text-green-500">{bot.monthlyReturn}</td>
                    <td className="px-5 py-4 font-medium">{bot.winRate}</td>
                    <td className="px-5 py-4 text-amber-500 font-medium">{bot.drawdown}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${bot.badgeColor}`}>
                        {bot.badge}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Let AI Work For You</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Activate your first bot with as little as $10 and start earning from the global markets — 24 hours a day, 7 days a week.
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

import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  TrendingUp,
  ShieldCheck,
  Bot,
  Users,
  Zap,
  BarChart3,
  Lock,
  Repeat,
  Star,
  ChevronRight,
  DollarSign,
  Activity,
  Target,
  Cpu,
  Scale,
  Grid2X2,
} from "lucide-react";

import platformImg1 from "@assets/IMG_0468_1770455143957.png";
import platformImg2 from "@assets/AD7B634A-CB93-40A6-9121-5A4AC01CE1AB_1774296880014.jpeg";

const BOT_ICONS: Record<string, React.ReactNode> = {
  "AlphaBot Pro":   <Bot className="w-6 h-6 text-primary" />,
  "Neural Scalper": <Cpu className="w-6 h-6 text-green-500" />,
  "Delta Hedger":   <Scale className="w-6 h-6 text-blue-500" />,
  "Quantum Trend":  <Zap className="w-6 h-6 text-amber-500" />,
  "GridMaster AI":  <Grid2X2 className="w-6 h-6 text-purple-500" />,
};

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background z-0" />
        <div className="container relative z-10 px-4 mx-auto text-center lg:text-left">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold">
                <Activity className="w-4 h-4" />
                Live Trading — Real Market Prices
              </div>
              <h1 className="text-4xl lg:text-6xl font-display font-bold tracking-tight leading-tight">
                Trade Global Markets with <span className="text-primary">Confidence</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
                Access Forex, Crypto, Stocks, and Indices with ultra-low spreads, instant execution, and powerful trading tools — including AI Bots and Copy Trading.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/signup">
                  <Button size="lg" className="h-12 px-8 text-lg font-bold">
                    Start Trading Now <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/markets">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-lg font-bold">
                    Explore Markets
                  </Button>
                </Link>
              </div>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
                {["No deposit fees", "Instant execution", "24/7 support"].map((item) => (
                  <div key={item} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden border border-border/50 shadow-2xl">
                <img
                  src={platformImg1}
                  alt="AlphaTradeFX trading platform"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
              {/* Floating stat card */}
              <div className="absolute -bottom-4 -left-4 bg-card border border-border/80 shadow-xl rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Portfolio Growth</div>
                  <div className="font-bold text-green-500">+24.6% this month</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">0.0</div>
              <div className="text-sm text-muted-foreground">Pip Spreads</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">1:1000</div>
              <div className="text-sm text-muted-foreground">Max Leverage</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Instruments</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Live Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Preview Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">A Professional Trading Experience</h2>
            <p className="text-muted-foreground text-lg">
              Real-time charts, advanced order management, and a clean interface designed for traders of all levels.
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="flex gap-4 p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/40 transition-colors">
                <div className="w-12 h-12 shrink-0 bg-primary/10 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">TradingView Charts</h3>
                  <p className="text-muted-foreground text-sm">Professional-grade charts with 100+ indicators, multiple timeframes, and drawing tools built into every trading pair.</p>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/40 transition-colors">
                <div className="w-12 h-12 shrink-0 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Instant Order Execution</h3>
                  <p className="text-muted-foreground text-sm">Market and limit orders execute at verified live prices from global exchanges. Slippage is near-zero.</p>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/40 transition-colors">
                <div className="w-12 h-12 shrink-0 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Live PnL Tracking</h3>
                  <p className="text-muted-foreground text-sm">Your open positions update in real time via WebSocket. Monitor gains and losses as they happen.</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden border border-border/50 shadow-2xl">
              <img
                src={platformImg2}
                alt="AlphaTradeFX dashboard view"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 1:1000 Leverage Section */}
      <section className="py-20 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-500 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
                <Target className="w-4 h-4" />
                Maximum Leverage
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Trade up to <span className="text-primary">1:1000</span> Leverage
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Control significantly larger positions with a smaller capital outlay. Our tiered leverage system lets you choose the right risk level for your strategy.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {[
                  { label: "Forex Pairs", leverage: "1:1000" },
                  { label: "Crypto", leverage: "1:100" },
                  { label: "Stocks", leverage: "1:20" },
                  { label: "Indices", leverage: "1:200" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-card">
                    <span className="text-muted-foreground font-medium">{item.label}</span>
                    <span className="font-bold text-primary text-lg">{item.leverage}</span>
                  </div>
                ))}
              </div>
              <Link href="/accounts-leverage">
                <Button variant="outline" className="font-semibold">
                  View Account Types <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-card border border-border/50">
                <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  Leverage Example
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Your Deposit</span>
                    <span className="font-semibold">$100</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Leverage</span>
                    <span className="font-semibold text-primary">1:1000</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Buying Power</span>
                    <span className="font-semibold text-green-500">$100,000</span>
                  </div>
                  <p className="text-xs text-muted-foreground pt-2">
                    * Leverage amplifies both profits and losses. Trade responsibly and use stop-loss orders.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Min Deposit", value: "$10" },
                  { label: "Margin Call", value: "50%" },
                  { label: "Stop Out", value: "20%" },
                ].map((s) => (
                  <div key={s.label} className="p-4 rounded-xl bg-card border border-border/50 text-center">
                    <div className="font-bold text-primary text-xl">{s.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Copy Trading Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: "Alex Rivera", return: "+187%", risk: "Medium", followers: "2.4k", winRate: "73%" },
                  { name: "Sarah Chen", return: "+92%", risk: "Low", followers: "1.8k", winRate: "81%" },
                  { name: "Marcus Wolf", return: "+245%", risk: "High", followers: "3.1k", winRate: "68%" },
                  { name: "Priya Patel", return: "+134%", risk: "Low", followers: "987", winRate: "79%" },
                ].map((trader) => (
                  <div key={trader.name} className="p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/40 transition-colors">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                        {trader.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="font-semibold text-sm">{trader.name}</span>
                    </div>
                    <div className="text-2xl font-bold text-green-500 mb-2">{trader.return}</div>
                    <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                      <span>Win rate: <strong className="text-foreground">{trader.winRate}</strong></span>
                      <span>Followers: <strong className="text-foreground">{trader.followers}</strong></span>
                    </div>
                    <div className="mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        trader.risk === "Low" ? "bg-green-500/10 text-green-500" :
                        trader.risk === "Medium" ? "bg-yellow-500/10 text-yellow-500" :
                        "bg-red-500/10 text-red-500"
                      }`}>
                        {trader.risk} Risk
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-500 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
                <Users className="w-4 h-4" />
                Copy Trading
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Follow the Best. <span className="text-primary">Copy Their Trades.</span>
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Automatically replicate the trades of verified expert traders in real time. You choose who to follow — we handle the rest.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "Browse verified traders with audited performance history",
                  "Set custom allocation amounts per trader",
                  "Stop or pause copying at any time",
                  "Earn while you learn — study expert strategies",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/copy-trading">
                <Button className="font-semibold">
                  Explore Copy Traders <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Bots Section */}
      <section className="py-20 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 bg-purple-500/10 text-purple-500 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              <Bot className="w-4 h-4" />
              AI Trading Bots
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Let AI Trade <span className="text-primary">For You</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Deploy battle-tested algorithmic bots that analyze the markets and execute trades 24/7 — no screen time required.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {[
              {
                name: "AlphaBot Pro",
                strategy: "Multi-pair trend following with adaptive TP/SL",
                return: "+34.2%",
                badge: "Most Popular",
                badgeColor: "bg-primary/10 text-primary",
              },
              {
                name: "Neural Scalper",
                strategy: "High-frequency scalping on micro time frames",
                return: "+21.8%",
                badge: "Low Risk",
                badgeColor: "bg-green-500/10 text-green-500",
              },
              {
                name: "Delta Hedger",
                strategy: "Market-neutral hedging across correlated pairs",
                return: "+18.5%",
                badge: "Stable",
                badgeColor: "bg-blue-500/10 text-blue-500",
              },
              {
                name: "Quantum Trend",
                strategy: "Momentum-based entries with volume confirmation",
                return: "+41.7%",
                badge: "High Return",
                badgeColor: "bg-amber-500/10 text-amber-500",
              },
              {
                name: "GridMaster AI",
                strategy: "Grid trading strategy for ranging markets",
                return: "+27.3%",
                badge: "Steady Income",
                badgeColor: "bg-purple-500/10 text-purple-500",
              },
            ].map((bot) => (
              <div key={bot.name} className="p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/40 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                    {BOT_ICONS[bot.name]}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${bot.badgeColor}`}>
                    {bot.badge}
                  </span>
                </div>
                <h3 className="font-bold text-lg mb-1">{bot.name}</h3>
                <p className="text-muted-foreground text-sm mb-4">{bot.strategy}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Avg Monthly Return</div>
                    <div className="text-xl font-bold text-green-500">{bot.return}</div>
                  </div>
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                </div>
              </div>
            ))}
            {/* CTA card */}
            <div className="p-6 rounded-2xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center text-center gap-4 bg-primary/5 hover:bg-primary/10 transition-colors">
              <Bot className="w-10 h-10 text-primary" />
              <div>
                <div className="font-bold mb-1">Ready to automate?</div>
                <div className="text-sm text-muted-foreground">Activate a bot with as little as $10 and let it trade for you.</div>
              </div>
              <Link href="/ai-bots">
                <Button size="sm" className="font-semibold">
                  View All Bots
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Lock className="w-5 h-5 text-primary" />, title: "Non-custodial", desc: "You control your funds at all times. Bots only trade within your allocated balance." },
              { icon: <Repeat className="w-5 h-5 text-primary" />, title: "Always On", desc: "Bots run 24/7 — through weekends, holidays, and market volatility." },
              { icon: <Activity className="w-5 h-5 text-primary" />, title: "Live Stats", desc: "Track every bot trade, PnL, and drawdown in real time from your dashboard." },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-5 rounded-2xl bg-card border border-border/50">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
                  {item.icon}
                </div>
                <div>
                  <h4 className="font-bold mb-1">{item.title}</h4>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose AlphaTradeFX?</h2>
            <p className="text-muted-foreground">We provide the best trading conditions for both beginners and professional traders.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors">
              <Globe className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Global Access</h3>
              <p className="text-muted-foreground">Trade over 500 instruments across Forex, Stocks, Crypto, and Indices from a single account.</p>
            </div>
            <div className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors">
              <ShieldCheck className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Secure & Protected</h3>
              <p className="text-muted-foreground">Your funds are stored in segregated accounts with full KYC verification and two-layer authentication.</p>
            </div>
            <div className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors">
              <TrendingUp className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Advanced Tools</h3>
              <p className="text-muted-foreground">Use AI Bots and Copy Trading features to maximize your potential returns without needing to be an expert.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Open a free account in minutes and access global markets with the best conditions available.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="h-14 px-10 text-lg font-bold">
                Open Free Account
              </Button>
            </Link>
            <Link href="/copy-trading">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                Browse Copy Traders
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

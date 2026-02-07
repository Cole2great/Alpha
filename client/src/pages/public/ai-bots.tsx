import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Bot, Zap, TrendingUp } from "lucide-react";

export default function PublicAiBotsPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl font-bold font-display mb-4">AI-Powered Trading Bots</h1>
        <p className="text-xl text-muted-foreground">Leverage advanced algorithms to trade the markets 24/7 with precision.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="bg-card border border-border/50 rounded-2xl p-8 hover:border-primary/50 transition-colors">
          <Bot className="w-12 h-12 text-primary mb-6" />
          <h3 className="text-xl font-bold mb-4">Smart Algorithms</h3>
          <p className="text-muted-foreground mb-6">Our bots analyze millions of data points to identify profitable opportunities.</p>
        </div>
        <div className="bg-card border border-border/50 rounded-2xl p-8 hover:border-primary/50 transition-colors">
          <Zap className="w-12 h-12 text-primary mb-6" />
          <h3 className="text-xl font-bold mb-4">Instant Execution</h3>
          <p className="text-muted-foreground mb-6">Execute trades in milliseconds, faster than any human trader.</p>
        </div>
        <div className="bg-card border border-border/50 rounded-2xl p-8 hover:border-primary/50 transition-colors">
          <TrendingUp className="w-12 h-12 text-primary mb-6" />
          <h3 className="text-xl font-bold mb-4">Consistent Returns</h3>
          <p className="text-muted-foreground mb-6">Designed for long-term growth with strict risk management rules.</p>
        </div>
      </div>

      <div className="bg-primary/5 rounded-3xl p-8 lg:p-12 text-center border border-primary/10">
        <h2 className="text-3xl font-bold mb-6">Choose Your Strategy</h2>
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">From conservative scalping to aggressive trend following, we have bots for every risk appetite.</p>
        <Link href="/signup">
          <Button size="lg" className="px-10">Browse Bot Marketplace</Button>
        </Link>
      </div>
    </div>
  );
}

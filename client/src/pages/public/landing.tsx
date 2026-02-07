import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Globe, TrendingUp, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background z-0" />
        <div className="container relative z-10 px-4 mx-auto text-center lg:text-left">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl lg:text-6xl font-display font-bold tracking-tight leading-tight">
                Trade Global Markets with <span className="text-primary">Confidence</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
                Access Forex, Crypto, Stocks, and Indices with ultra-low spreads, instant execution, and powerful trading tools.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/signup">
                  <Button size="lg" className="h-12 px-8 text-lg font-bold">Start Trading Now</Button>
                </Link>
                <Link href="/markets">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-lg font-bold">Explore Markets</Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              {/* Mockup Image Placeholder - Ideally use generate_image_tool later */}
              <div className="rounded-2xl border border-border/50 shadow-2xl bg-card/50 p-4 aspect-video flex items-center justify-center">
                 <div className="text-muted-foreground">Platform Preview UI</div>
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
              <div className="text-3xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Support</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">Instant</div>
              <div className="text-sm text-muted-foreground">Execution</div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Prop */}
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
              <h3 className="text-xl font-bold mb-2">Secure & Regulated</h3>
              <p className="text-muted-foreground">Your funds are segregated and protected. We adhere to strict regulatory standards.</p>
            </div>
            <div className="p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors">
              <TrendingUp className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Advanced Tools</h3>
              <p className="text-muted-foreground">Use our AI Bots and Copy Trading features to maximize your potential returns.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">Open an account in minutes and access global markets with the best conditions.</p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" className="h-14 px-10 text-lg font-bold">Open Free Account</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

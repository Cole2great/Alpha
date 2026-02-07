import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function PublicCopyTradingPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20">
      <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <h1 className="text-4xl font-bold font-display mb-6">Copy Top Traders Automatically</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Don't have time to trade? Follow expert traders and copy their positions in real-time. 
            You keep full control of your funds.
          </p>
          <div className="flex gap-4">
             <Link href="/signup"><Button size="lg">Start Copying</Button></Link>
             <Link href="/markets"><Button variant="outline" size="lg">View Markets</Button></Link>
          </div>
        </div>
        <div className="bg-muted/30 rounded-2xl p-8 border border-border/50 aspect-square flex items-center justify-center">
          <span className="text-muted-foreground">Copy Trading UI Mockup</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-20">
        <div className="text-center p-6">
          <div className="text-4xl font-bold text-primary mb-2">1. Select</div>
          <p className="text-muted-foreground">Choose from our list of top-performing strategy providers.</p>
        </div>
        <div className="text-center p-6">
          <div className="text-4xl font-bold text-primary mb-2">2. Allocate</div>
          <p className="text-muted-foreground">Decide how much capital you want to invest in their strategy.</p>
        </div>
        <div className="text-center p-6">
          <div className="text-4xl font-bold text-primary mb-2">3. Copy</div>
          <p className="text-muted-foreground">Trades are replicated automatically in your account.</p>
        </div>
      </div>
    </div>
  );
}

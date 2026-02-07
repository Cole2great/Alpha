import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Check } from "lucide-react";

export default function AccountsPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl font-bold font-display mb-4">Account Types</h1>
        <p className="text-xl text-muted-foreground">Choose the account that fits your trading style. All accounts include negative balance protection.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* Standard Account */}
        <div className="border border-border/50 rounded-2xl p-8 bg-card flex flex-col">
          <h3 className="text-2xl font-bold mb-2">Standard</h3>
          <div className="text-3xl font-bold text-primary mb-6">$0<span className="text-sm font-normal text-muted-foreground"> min deposit</span></div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Leverage up to 1:1000</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Spreads from 1.2 pips</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> No Commission</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Swap-Free available</li>
          </ul>
          <Link href="/signup"><Button className="w-full">Open Standard</Button></Link>
        </div>

        {/* Pro Account */}
        <div className="border border-primary rounded-2xl p-8 bg-primary/5 flex flex-col relative transform md:-translate-y-4 shadow-xl">
          <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">POPULAR</div>
          <h3 className="text-2xl font-bold mb-2">Pro</h3>
          <div className="text-3xl font-bold text-primary mb-6">$100<span className="text-sm font-normal text-muted-foreground"> min deposit</span></div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Leverage up to 1:500</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Spreads from 0.0 pips</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> $3 Commission / lot</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Priority Support</li>
          </ul>
          <Link href="/signup"><Button className="w-full" variant="default">Open Pro</Button></Link>
        </div>

        {/* Raw Account */}
        <div className="border border-border/50 rounded-2xl p-8 bg-card flex flex-col">
          <h3 className="text-2xl font-bold mb-2">Raw Spread</h3>
          <div className="text-3xl font-bold text-primary mb-6">$500<span className="text-sm font-normal text-muted-foreground"> min deposit</span></div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Leverage up to 1:200</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Raw Market Spreads</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Institutional Liquidity</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Dedicated Manager</li>
          </ul>
          <Link href="/signup"><Button className="w-full" variant="outline">Open Raw</Button></Link>
        </div>
      </div>
      
      <div className="mt-16 max-w-3xl mx-auto bg-muted/30 p-8 rounded-xl border border-border/50">
         <h3 className="text-xl font-bold mb-4">Leverage & Margin Rules</h3>
         <p className="text-sm text-muted-foreground mb-4">
           Leverage allows you to trade larger positions with a smaller amount of capital. However, it also increases risk.
           Our margin call level is at 80% and stop out level is at 50%.
         </p>
         <div className="grid grid-cols-2 gap-4 text-sm">
           <div className="flex justify-between border-b border-border/50 py-2"><span>Forex Major</span> <span className="font-bold">1:1000</span></div>
           <div className="flex justify-between border-b border-border/50 py-2"><span>Gold</span> <span className="font-bold">1:500</span></div>
           <div className="flex justify-between border-b border-border/50 py-2"><span>Indices</span> <span className="font-bold">1:200</span></div>
           <div className="flex justify-between border-b border-border/50 py-2"><span>Crypto</span> <span className="font-bold">1:100</span></div>
         </div>
      </div>
    </div>
  );
}

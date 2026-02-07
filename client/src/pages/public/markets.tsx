import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PublicMarketsPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl font-bold font-display mb-4">Global Markets</h1>
        <p className="text-xl text-muted-foreground">Trade CFDs on Forex, Indices, Crypto, and Commodities.</p>
      </div>

      <Tabs defaultValue="forex" className="w-full max-w-4xl mx-auto">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="forex">Forex</TabsTrigger>
          <TabsTrigger value="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="stocks">Stocks</TabsTrigger>
          <TabsTrigger value="indices">Indices</TabsTrigger>
        </TabsList>
        <TabsContent value="forex" className="space-y-4">
          <div className="bg-card border border-border/50 rounded-xl p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Major Pairs</h3>
            <p className="mb-6 text-muted-foreground">Trade EUR/USD, GBP/USD, and more with 0.0 pip spreads.</p>
            {/* TradingView Widget Placeholder */}
            <div className="aspect-video bg-muted/20 rounded-lg flex items-center justify-center border border-border/30">
              <span className="text-muted-foreground">TradingView Chart Embed: EURUSD</span>
            </div>
          </div>
        </TabsContent>
        {/* Other tabs placeholders */}
        <TabsContent value="crypto">
          <div className="bg-card border border-border/50 rounded-xl p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Cryptocurrencies</h3>
            <p className="mb-6 text-muted-foreground">Trade BTC, ETH, SOL and more 24/7.</p>
            <div className="aspect-video bg-muted/20 rounded-lg flex items-center justify-center border border-border/30">
              <span className="text-muted-foreground">TradingView Chart Embed: BTCUSD</span>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="stocks">
          <div className="bg-card border border-border/50 rounded-xl p-8 text-center">
             <h3 className="text-2xl font-bold mb-4">Global Stocks</h3>
             <p className="mb-6 text-muted-foreground">Access US, EU, and Asian stock markets.</p>
          </div>
        </TabsContent>
        <TabsContent value="indices">
          <div className="bg-card border border-border/50 rounded-xl p-8 text-center">
             <h3 className="text-2xl font-bold mb-4">Major Indices</h3>
             <p className="mb-6 text-muted-foreground">Trade US30, NAS100, GER40 and more.</p>
          </div>
        </TabsContent>
      </Tabs>

      <div className="text-center mt-12">
        <Link href="/signup">
          <Button size="lg" className="px-8">Start Trading</Button>
        </Link>
      </div>
    </div>
  );
}

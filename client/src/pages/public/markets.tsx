import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TradingViewMiniWidget, TradingViewMarketOverview } from "@/components/tradingview-widget";
import { useTheme } from "next-themes";

export default function PublicMarketsPage() {
  const { theme } = useTheme();
  const tvTheme = theme === "dark" ? "dark" : "light";

  return (
    <div className="container mx-auto px-4 py-12 lg:py-20">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl font-bold font-display mb-4">Global Markets</h1>
        <p className="text-xl text-muted-foreground">Trade CFDs on Forex, Indices, Crypto, and Commodities.</p>
      </div>

      <div className="max-w-5xl mx-auto mb-12">
        <TradingViewMarketOverview theme={tvTheme} height={500} />
      </div>

      <Tabs defaultValue="forex" className="w-full max-w-4xl mx-auto">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="forex" data-testid="tab-forex">Forex</TabsTrigger>
          <TabsTrigger value="crypto" data-testid="tab-crypto">Crypto</TabsTrigger>
          <TabsTrigger value="stocks" data-testid="tab-stocks">Stocks</TabsTrigger>
          <TabsTrigger value="indices" data-testid="tab-indices">Indices</TabsTrigger>
        </TabsList>
        <TabsContent value="forex" className="space-y-4">
          <div className="bg-card border border-border/50 rounded-xl p-6">
            <h3 className="text-2xl font-bold mb-4">Major Pairs</h3>
            <p className="mb-6 text-muted-foreground">Trade EUR/USD, GBP/USD, and more with 0.0 pip spreads.</p>
            <TradingViewMiniWidget symbol="EURUSD" height={350} theme={tvTheme} />
          </div>
        </TabsContent>
        <TabsContent value="crypto">
          <div className="bg-card border border-border/50 rounded-xl p-6">
            <h3 className="text-2xl font-bold mb-4">Cryptocurrencies</h3>
            <p className="mb-6 text-muted-foreground">Trade BTC, ETH, SOL and more 24/7.</p>
            <TradingViewMiniWidget symbol="BTCUSD" height={350} theme={tvTheme} />
          </div>
        </TabsContent>
        <TabsContent value="stocks">
          <div className="bg-card border border-border/50 rounded-xl p-6">
            <h3 className="text-2xl font-bold mb-4">Global Stocks</h3>
            <p className="mb-6 text-muted-foreground">Access US, EU, and Asian stock markets.</p>
            <TradingViewMiniWidget symbol="AAPL" height={350} theme={tvTheme} />
          </div>
        </TabsContent>
        <TabsContent value="indices">
          <div className="bg-card border border-border/50 rounded-xl p-6">
            <h3 className="text-2xl font-bold mb-4">Major Indices</h3>
            <p className="mb-6 text-muted-foreground">Trade US30, NAS100, GER40 and more.</p>
            <TradingViewMiniWidget symbol="SPX500" height={350} theme={tvTheme} />
          </div>
        </TabsContent>
      </Tabs>

      <div className="text-center mt-12">
        <Link href="/signup">
          <Button size="lg" className="px-8" data-testid="btn-start-trading">Start Trading</Button>
        </Link>
      </div>
    </div>
  );
}

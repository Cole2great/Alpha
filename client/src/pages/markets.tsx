import { useState } from "react";
import { MARKETS } from "@/lib/mock-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { Link } from "wouter";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

export default function Markets() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const categories = ["All", "Forex", "Crypto", "Stocks", "Indices", "Commodity"];

  const filteredMarkets = MARKETS.filter(m => 
    (filter === "All" || m.type === filter) &&
    (m.name.toLowerCase().includes(search.toLowerCase()) || m.symbol.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-display font-bold">Markets</h1>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search symbol..." 
            className="pl-9 bg-card border-white/5 focus:border-primary/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar">
        {categories.map(cat => (
          <Button
            key={cat}
            variant={filter === cat ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(cat)}
            className="rounded-full min-w-[3rem]"
          >
            {cat}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        {filteredMarkets.map((market) => (
          <Link key={market.id} href={`/trade/${market.symbol}`}>
            <Card className="hover:bg-accent/5 transition-colors cursor-pointer border-white/5 bg-card/50">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-bold text-xs text-secondary-foreground">
                    {market.symbol.substring(0, 2)}
                  </div>
                  <div>
                    <div className="font-bold text-sm">{market.symbol}</div>
                    <div className="text-xs text-muted-foreground">{market.name}</div>
                  </div>
                </div>

                <div className="h-8 w-24 hidden md:block">
                   {/* Mini Sparkline */}
                   <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={market.data.map(d => ({ v: d }))}>
                      <defs>
                        <linearGradient id={`grad-${market.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={market.change >= 0 ? "var(--color-success)" : "var(--color-destructive)"} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={market.change >= 0 ? "var(--color-success)" : "var(--color-destructive)"} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area 
                        type="monotone" 
                        dataKey="v" 
                        stroke={market.change >= 0 ? "var(--color-success)" : "var(--color-destructive)"} 
                        fill={`url(#grad-${market.id})`} 
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="text-right">
                  <div className="font-display font-medium text-sm">${market.price.toLocaleString()}</div>
                  <div className={`text-xs flex items-center justify-end gap-1 ${market.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {market.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(market.change)}%
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

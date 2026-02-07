import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { Link } from "wouter";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const generateStaticChartData = (id: number) => {
  const seed = id * 7;
  return Array.from({ length: 7 }, (_, i) => ({ v: 10 + ((seed + i * 3) % 30) }));
};

export default function Markets() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const { data: instruments = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/instruments"] });

  const categories = ["All", "forex", "crypto", "stocks", "indices", "commodity"];

  const markets = instruments.map((inst: any) => ({
    id: inst.id,
    symbol: inst.symbol,
    name: inst.name,
    type: inst.type,
    change: 0,
    data: generateStaticChartData(inst.id),
  }));

  const filteredMarkets = markets.filter(m => 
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
            data-testid="input-search-markets"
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
            data-testid={`button-filter-${cat}`}
          >
            {cat === "All" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-white/5 bg-card/50">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <Skeleton className="h-8 w-24 hidden md:block" />
                <div className="text-right space-y-2">
                  <Skeleton className="h-4 w-16 ml-auto" />
                  <Skeleton className="h-3 w-12 ml-auto" />
                </div>
              </div>
            </Card>
          ))
        ) : filteredMarkets.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg font-medium">No instruments found</p>
            <p className="text-sm">Try adjusting your search or filter</p>
          </div>
        ) : (
          filteredMarkets.map((market) => (
            <Link key={market.id} href={`/platform/trade/${market.symbol}`}>
              <Card className="hover:bg-accent/5 transition-colors cursor-pointer border-white/5 bg-card/50" data-testid={`card-market-${market.symbol}`}>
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
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={market.data}>
                        <defs>
                          <linearGradient id={`grad-${market.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area 
                          type="monotone" 
                          dataKey="v" 
                          stroke="var(--color-success)" 
                          fill={`url(#grad-${market.id})`} 
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="text-right">
                    <div className="font-display font-medium text-sm text-muted-foreground">N/A</div>
                    <div className="text-xs flex items-center justify-end gap-1 text-muted-foreground">
                      <Badge variant="outline" className="text-[10px]">{market.type}</Badge>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

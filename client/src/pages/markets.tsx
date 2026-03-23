import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp, TrendingDown, ArrowLeftRight, Bitcoin, BarChart2, LineChart, Gem } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuthHeader } from "@/lib/auth";

const TYPE_ICON_COMPONENTS: Record<string, React.ReactNode> = {
  forex: <ArrowLeftRight className="w-4 h-4 text-blue-400" />,
  crypto: <Bitcoin className="w-4 h-4 text-amber-400" />,
  stocks: <LineChart className="w-4 h-4 text-green-400" />,
  indices: <BarChart2 className="w-4 h-4 text-purple-400" />,
  commodity: <Gem className="w-4 h-4 text-yellow-500" />,
};

function formatPrice(price: number, type: string, symbol: string): string {
  if (!price || price === 0) return "—";
  if (type === "forex") {
    if (symbol.includes("JPY")) return price.toFixed(3);
    return price.toFixed(5);
  }
  if (type === "crypto") {
    if (price > 1000) return price.toFixed(2);
    if (price > 1) return price.toFixed(4);
    return price.toFixed(6);
  }
  return price.toFixed(2);
}

export default function Markets() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const { data: instruments = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/instruments"] });

  const symbols = instruments.map((inst: any) => inst.symbol).join(",");

  const { data: prices = {} } = useQuery<Record<string, number>>({
    queryKey: ["/api/prices", symbols],
    queryFn: async () => {
      if (!symbols) return {};
      const res = await fetch(`/api/prices?symbols=${encodeURIComponent(symbols)}`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) return {};
      return res.json();
    },
    enabled: !!symbols,
    refetchInterval: 10000,
  });

  const categories = ["All", "forex", "crypto", "stocks", "indices", "commodity"];

  const filteredInstruments = instruments.filter((inst: any) =>
    (filter === "All" || inst.type === filter) &&
    (inst.name.toLowerCase().includes(search.toLowerCase()) || inst.symbol.toLowerCase().includes(search.toLowerCase()))
  );

  const groupedByType = categories.slice(1).reduce((acc, type) => {
    const items = filteredInstruments.filter((inst: any) => inst.type === type);
    if (items.length > 0) acc[type] = items;
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold" data-testid="text-markets-title">Markets</h1>
          <p className="text-sm text-muted-foreground">{instruments.length} instruments available</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search symbol or name..."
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

      {isLoading ? (
        <div className="grid gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="border-white/5 bg-card/50">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <Skeleton className="h-4 w-20 ml-auto" />
                  <Skeleton className="h-3 w-12 ml-auto" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : filteredInstruments.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg font-medium">No instruments found</p>
          <p className="text-sm">Try adjusting your search or filter</p>
        </div>
      ) : filter === "All" ? (
        <div className="space-y-6">
          {Object.entries(groupedByType).map(([type, items]) => (
            <div key={type}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center">{TYPE_ICON_COMPONENTS[type]}</div>
                <h2 className="text-lg font-display font-semibold capitalize">{type}</h2>
                <Badge variant="secondary" className="text-xs">{items.length}</Badge>
              </div>
              <div className="grid gap-2">
                {items.map((inst: any) => (
                  <MarketCard key={inst.id} instrument={inst} price={prices[inst.symbol]} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-2">
          {filteredInstruments.map((inst: any) => (
            <MarketCard key={inst.id} instrument={inst} price={prices[inst.symbol]} />
          ))}
        </div>
      )}
    </div>
  );
}

function MarketCard({ instrument, price }: { instrument: any; price?: number }) {
  const displayPrice = formatPrice(price || 0, instrument.type, instrument.symbol);
  const hasPrice = price && price > 0;

  return (
    <Link href={`/platform/trade/${instrument.symbol}`}>
      <Card className="hover:bg-accent/5 transition-all cursor-pointer border-white/5 bg-card/50 hover:border-primary/20" data-testid={`card-market-${instrument.symbol}`}>
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary/80 flex items-center justify-center font-bold text-xs text-secondary-foreground">
              {TYPE_ICON_COMPONENTS[instrument.type] ?? instrument.symbol.substring(0, 2)}
            </div>
            <div>
              <div className="font-bold text-sm" data-testid={`text-symbol-${instrument.symbol}`}>{instrument.symbol}</div>
              <div className="text-xs text-muted-foreground">{instrument.name}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-[10px] capitalize hidden sm:inline-flex">{instrument.type}</Badge>
            <div className="text-right min-w-[5rem]">
              <div className={`font-display font-semibold text-sm ${hasPrice ? "text-foreground" : "text-muted-foreground"}`} data-testid={`text-price-${instrument.symbol}`}>
                {displayPrice}
              </div>
              {hasPrice && (
                <div className="text-[10px] text-muted-foreground flex items-center justify-end gap-0.5">
                  <TrendingUp className="w-3 h-3 text-success" />
                  <span className="text-success">Live</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

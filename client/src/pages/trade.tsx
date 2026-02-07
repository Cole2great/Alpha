import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Drawer, DrawerContent, DrawerTrigger, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { TrendingUp, TrendingDown, ArrowLeft, Maximize2, X, Plus, Minus, Info, ChevronUp, History, Settings, Share2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Trade() {
  const { symbol } = useParams();
  const currentSymbol = symbol || "EURUSD";
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [lotSize, setLotSize] = useState(0.01);
  const [positionsOpen, setPositionsOpen] = useState(false);

  const { data: instrument } = useQuery<any>({ queryKey: ["/api/instruments/" + currentSymbol] });
  const { data: priceData } = useQuery<any>({ queryKey: ["/api/prices/" + currentSymbol], refetchInterval: 5000 });
  const { data: balances = [] } = useQuery<any[]>({ queryKey: ["/api/user/balances"] });
  const { data: positions = [] } = useQuery<any[]>({ queryKey: ["/api/trading/positions?status=open"] });

  const price = priceData?.price ? parseFloat(priceData.price) : 0;
  const isForex = instrument?.type === "forex";
  const decimals = isForex ? 5 : 2;
  const contractSize = instrument?.contractSize ? parseFloat(instrument.contractSize) : 100000;
  const liveBalance = balances.find((b: any) => b.type === "live");
  const liveBalanceAmount = liveBalance ? parseFloat(liveBalance.amount) : 0;
  const margin = price * lotSize * contractSize / 1000;

  const openTradeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/trading/open", { symbol: currentSymbol, side, lotSize, accountType: "live" }),
    onSuccess: () => {
      toast({ title: "Trade Opened", description: `${side.toUpperCase()} ${lotSize} lots of ${currentSymbol}` });
      queryClient.invalidateQueries({ queryKey: ["/api/trading/positions?status=open"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Trade Failed", description: err.message });
    },
  });

  const closePositionMutation = useMutation({
    mutationFn: (posId: number) => apiRequest("POST", `/api/trading/close/${posId}`),
    onSuccess: () => {
      toast({ title: "Position Closed" });
      queryClient.invalidateQueries({ queryKey: ["/api/trading/positions?status=open"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trading/history"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Close Failed", description: err.message });
    },
  });

  const toggleSide = (newSide: "buy" | "sell") => setSide(newSide);

  const OrderPanel = ({ className }: { className?: string }) => (
    <div className={`space-y-4 ${className}`}>
       <div className="flex gap-3 mb-2">
           <Button 
            className={`flex-1 h-14 text-lg font-bold transition-all duration-200 ${
              side === 'buy' 
                ? 'bg-success hover:bg-success/90 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)] scale-[1.02]' 
                : 'bg-muted/50 text-muted-foreground border border-transparent hover:border-white/10'
            }`}
            onClick={() => toggleSide('buy')}
            data-testid="button-buy"
          >
            <div className="flex flex-col items-center leading-none gap-1">
              <span>BUY</span>
              <span className="text-[10px] font-normal opacity-80">{price ? price.toFixed(decimals) : "..."}</span>
            </div>
          </Button>
          <Button 
            className={`flex-1 h-14 text-lg font-bold transition-all duration-200 ${
              side === 'sell' 
                ? 'bg-destructive hover:bg-destructive/90 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] scale-[1.02]' 
                : 'bg-muted/50 text-muted-foreground border border-transparent hover:border-white/10'
            }`}
            onClick={() => toggleSide('sell')}
            data-testid="button-sell"
          >
            <div className="flex flex-col items-center leading-none gap-1">
              <span>SELL</span>
              <span className="text-[10px] font-normal opacity-80">{price ? (price - 0.0003).toFixed(decimals) : "..."}</span>
            </div>
          </Button>
        </div>

        <div className="flex items-center justify-between bg-muted/30 rounded-xl p-2 border border-white/5">
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-background" onClick={() => setLotSize(Math.max(0.01, parseFloat((lotSize - 0.01).toFixed(2))))}>
             <Minus className="w-5 h-5" />
           </Button>
           <div className="text-center flex-1">
             <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">Lot Size</div>
             <input 
               type="number" 
               className="bg-transparent text-center font-display font-bold text-2xl w-full focus:outline-none text-foreground"
               value={lotSize}
               onChange={(e) => setLotSize(parseFloat(e.target.value))}
               step="0.01"
               data-testid="input-lot-size"
             />
           </div>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-background" onClick={() => setLotSize(parseFloat((lotSize + 0.01).toFixed(2)))}>
             <Plus className="w-5 h-5" />
           </Button>
        </div>

        <div className="flex justify-between text-xs text-muted-foreground px-2">
          <span>Margin: <span className="text-foreground font-medium" data-testid="text-margin">${margin.toFixed(2)}</span></span>
          <span>Balance: <span className="text-foreground font-medium" data-testid="text-balance">${liveBalanceAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></span>
        </div>

        <div className="pt-4 space-y-3 hidden md:block">
           <div className="flex justify-between items-center text-sm">
             <span className="text-muted-foreground">Take Profit</span>
             <Switch />
           </div>
           <div className="flex justify-between items-center text-sm">
             <span className="text-muted-foreground">Stop Loss</span>
             <Switch />
           </div>
           <Button 
             className="w-full mt-4 bg-primary text-primary-foreground font-bold h-12"
             onClick={() => openTradeMutation.mutate()}
             disabled={openTradeMutation.isPending || !price}
             data-testid="button-place-order"
           >
             {openTradeMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Placing...</> : `Place ${side === 'buy' ? 'Buy' : 'Sell'} Order`}
           </Button>
        </div>
    </div>
  );

  const PositionsList = () => (
    <div className="space-y-3">
      {positions.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">No open positions</p>
        </div>
      ) : (
        <>
          {positions.map((pos: any) => {
            const pnl = parseFloat(pos.pnl || "0");
            const entry = parseFloat(pos.entryPrice || "0");
            const current = parseFloat(pos.currentPrice || pos.entryPrice || "0");
            const posLots = parseFloat(pos.lotSize || "0");
            const posSide = pos.side?.charAt(0).toUpperCase() + pos.side?.slice(1);
            return (
              <div key={pos.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-card/50 hover:bg-card/80 transition-colors cursor-pointer group" data-testid={`card-position-${pos.id}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-1 h-10 rounded-full ${pos.side === 'buy' ? 'bg-success' : 'bg-destructive'}`} />
                  <div>
                    <div className="font-bold text-sm">{pos.symbol}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className={pos.side === 'buy' ? 'text-success' : 'text-destructive'}>{posSide}</span>
                      <span>{posLots} lots</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`font-bold text-sm ${pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)} USD
                    </div>
                    <div className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{entry.toFixed(decimals)} &rarr; {current.toFixed(decimals)}</div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={(e) => { e.stopPropagation(); closePositionMutation.mutate(pos.id); }}
                    disabled={closePositionMutation.isPending}
                    data-testid={`button-close-position-${pos.id}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
          <div className="flex items-center justify-between p-3 mt-4 border-t border-white/5 pt-4">
            <span className="text-sm font-medium text-muted-foreground">Total P&L</span>
            <span className={`text-lg font-bold ${positions.reduce((sum: number, p: any) => sum + parseFloat(p.pnl || "0"), 0) >= 0 ? 'text-success' : 'text-destructive'}`}>
              {positions.reduce((sum: number, p: any) => sum + parseFloat(p.pnl || "0"), 0) >= 0 ? '+' : ''}
              {positions.reduce((sum: number, p: any) => sum + parseFloat(p.pnl || "0"), 0).toFixed(2)} USD
            </span>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(100vh-64px)] relative overflow-hidden bg-background">
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4 pointer-events-none md:hidden">
        <Link href="/platform/markets">
          <Button size="icon" variant="secondary" className="pointer-events-auto h-9 w-9 rounded-full bg-background/60 backdrop-blur-md shadow-sm border border-white/5 hover:bg-background/80">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="pointer-events-auto bg-background/60 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/5 flex items-center gap-3 shadow-sm">
          <span className="font-bold text-sm tracking-tight">{currentSymbol}</span>
          <div className="h-4 w-[1px] bg-white/10" />
          <span className={`text-sm font-mono text-foreground`} data-testid="text-price-mobile">
            {price ? price.toFixed(decimals) : "..."}
          </span>
        </div>
        <Button size="icon" variant="ghost" className="pointer-events-auto text-white/80 hover:text-white bg-background/20 backdrop-blur-sm rounded-full">
          <Maximize2 className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex flex-col md:flex-row h-full">
        
        <div className="flex-1 bg-[#131722] relative flex items-center justify-center text-muted-foreground border-r border-white/5">
          <div className="hidden md:flex absolute top-0 left-0 right-0 z-20 h-14 bg-background border-b border-white/5 items-center justify-between px-4">
            <div className="flex items-center gap-4">
               <div className="font-bold text-lg">{currentSymbol}</div>
               <div className={`font-mono text-sm text-foreground`} data-testid="text-price-desktop">
                 {price ? price.toFixed(decimals) : "..."}
               </div>
               <Badge variant="outline" className="text-xs">1H</Badge>
            </div>
            <div className="flex items-center gap-2">
               <Button size="icon" variant="ghost" className="h-8 w-8"><Settings className="w-4 h-4" /></Button>
               <Button size="icon" variant="ghost" className="h-8 w-8"><Share2 className="w-4 h-4" /></Button>
               <Button size="icon" variant="ghost" className="h-8 w-8"><Maximize2 className="w-4 h-4" /></Button>
            </div>
          </div>

          <div className="absolute inset-0 bg-[url('https://s3.tradingview.com/userpics/2631024-Hh0y_orig.png')] bg-cover bg-center opacity-40 mix-blend-luminosity md:mt-14" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] md:mt-14" />
          
          <div className="z-10 text-center space-y-2 bg-background/80 p-6 rounded-2xl backdrop-blur-xl border border-white/10 shadow-2xl md:hidden">
            <p className="font-mono text-xs tracking-widest text-muted-foreground">LIVE MARKET DATA</p>
            <div className="flex items-center justify-center gap-4 text-4xl font-display font-bold text-white tracking-tighter">
              <span className="text-foreground">
                {price ? price.toFixed(decimals) : "..."}
              </span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex w-96 flex-col border-l border-white/5 bg-background">
          <Tabs defaultValue="trade" className="flex-1 flex flex-col">
            <div className="px-4 pt-4">
              <TabsList className="w-full">
                <TabsTrigger value="trade" className="flex-1">Trade</TabsTrigger>
                <TabsTrigger value="positions" className="flex-1">Positions ({positions.length})</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="trade" className="flex-1 p-4 space-y-6">
               <OrderPanel />
               
               <div className="mt-8 pt-8 border-t border-white/5">
                 <h3 className="text-sm font-medium mb-4">Market Info</h3>
                 <div className="space-y-2 text-sm">
                   <div className="flex justify-between"><span className="text-muted-foreground">Spread</span> <span>0.8</span></div>
                   <div className="flex justify-between"><span className="text-muted-foreground">Swap Long</span> <span className="text-destructive">-5.2</span></div>
                   <div className="flex justify-between"><span className="text-muted-foreground">Swap Short</span> <span className="text-success">+2.1</span></div>
                   <div className="flex justify-between"><span className="text-muted-foreground">Session</span> <span className="text-success">Open</span></div>
                 </div>
               </div>
            </TabsContent>
            
            <TabsContent value="positions" className="flex-1 p-4">
               <PositionsList />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <div className="md:hidden bg-card border-t border-white/5 p-4 pb-[env(safe-area-inset-bottom)] space-y-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-30 relative">
        <OrderPanel className="block" />
        
        <div className="md:hidden">
          <Button 
            className="w-full bg-primary text-primary-foreground font-bold h-12"
            onClick={() => openTradeMutation.mutate()}
            disabled={openTradeMutation.isPending || !price}
            data-testid="button-place-order-mobile"
          >
            {openTradeMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Placing...</> : `Place ${side === 'buy' ? 'Buy' : 'Sell'} Order`}
          </Button>
        </div>
        
        <Drawer>
          <DrawerTrigger asChild>
            <div className="w-full flex flex-col items-center justify-center pt-2 cursor-pointer active:opacity-70 group">
              <div className="w-12 h-1 bg-white/10 rounded-full mb-2 group-hover:bg-white/20 transition-colors" />
              <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <ChevronUp className="w-3 h-3" />
                Open Positions ({positions.length})
              </div>
            </div>
          </DrawerTrigger>
          <DrawerContent className="max-h-[80vh]">
            <DrawerHeader>
              <DrawerTitle>Open Positions</DrawerTitle>
              <DrawerDescription>Your active trades</DrawerDescription>
            </DrawerHeader>
            <div className="p-4 overflow-y-auto">
              <PositionsList />
            </div>
            <DrawerFooter>
              <Button variant="outline">Close All</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
}

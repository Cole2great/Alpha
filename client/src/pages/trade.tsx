import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { MARKETS } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Drawer, DrawerContent, DrawerTrigger, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { TrendingUp, TrendingDown, ArrowLeft, Maximize2, X, Plus, Minus, Info, ChevronUp, History, Settings, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Trade() {
  const { symbol } = useParams();
  const market = MARKETS.find(m => m.symbol === (symbol || "EURUSD")) || MARKETS[0];
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [lotSize, setLotSize] = useState(0.01);
  const [price, setPrice] = useState(market.price);
  const [positionsOpen, setPositionsOpen] = useState(false);
  
  // Fake real-time price update
  useEffect(() => {
    const interval = setInterval(() => {
      const move = (Math.random() - 0.5) * (market.price * 0.0005);
      setPrice(p => p + move);
    }, 1000);
    return () => clearInterval(interval);
  }, [market]);

  const toggleSide = (newSide: "buy" | "sell") => setSide(newSide);

  const OrderPanel = ({ className }: { className?: string }) => (
    <div className={`space-y-4 ${className}`}>
       {/* Quick Position Selector */}
       <div className="flex gap-3 mb-2">
           <Button 
            className={`flex-1 h-14 text-lg font-bold transition-all duration-200 ${
              side === 'buy' 
                ? 'bg-success hover:bg-success/90 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)] scale-[1.02]' 
                : 'bg-muted/50 text-muted-foreground border border-transparent hover:border-white/10'
            }`}
            onClick={() => toggleSide('buy')}
          >
            <div className="flex flex-col items-center leading-none gap-1">
              <span>BUY</span>
              <span className="text-[10px] font-normal opacity-80">{price.toFixed(market.type === 'Forex' ? 5 : 2)}</span>
            </div>
          </Button>
          <Button 
            className={`flex-1 h-14 text-lg font-bold transition-all duration-200 ${
              side === 'sell' 
                ? 'bg-destructive hover:bg-destructive/90 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] scale-[1.02]' 
                : 'bg-muted/50 text-muted-foreground border border-transparent hover:border-white/10'
            }`}
            onClick={() => toggleSide('sell')}
          >
            <div className="flex flex-col items-center leading-none gap-1">
              <span>SELL</span>
              <span className="text-[10px] font-normal opacity-80">{(price - 0.0003).toFixed(market.type === 'Forex' ? 5 : 2)}</span>
            </div>
          </Button>
        </div>

        {/* Lot Size Input with Stepper */}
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
             />
           </div>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-background" onClick={() => setLotSize(parseFloat((lotSize + 0.01).toFixed(2)))}>
             <Plus className="w-5 h-5" />
           </Button>
        </div>

        <div className="flex justify-between text-xs text-muted-foreground px-2">
          <span>Margin: <span className="text-foreground font-medium">${(price * lotSize * 10).toFixed(2)}</span></span>
          <span>Balance: <span className="text-foreground font-medium">$5,230.80</span></span>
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
           <Button className="w-full mt-4 bg-primary text-primary-foreground font-bold h-12">
             Place {side === 'buy' ? 'Buy' : 'Sell'} Order
           </Button>
        </div>
    </div>
  );

  const PositionsList = () => (
    <div className="space-y-3">
      {[1, 2].map((i) => (
        <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-card/50 hover:bg-card/80 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3">
            <div className={`w-1 h-10 rounded-full ${i === 1 ? 'bg-success' : 'bg-destructive'}`} />
            <div>
              <div className="font-bold text-sm">EURUSD</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <span className={i === 1 ? 'text-success' : 'text-destructive'}>{i === 1 ? 'Buy' : 'Sell'}</span>
                <span>0.10 lots</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className={`font-bold text-sm ${i === 1 ? 'text-success' : 'text-destructive'}`}>
              {i === 1 ? '+12.50' : '-4.20'} USD
            </div>
            <div className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">1.08450 &rarr; 1.08500</div>
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between p-3 mt-4 border-t border-white/5 pt-4">
        <span className="text-sm font-medium text-muted-foreground">Total P&L</span>
        <span className="text-lg font-bold text-success">+8.30 USD</span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(100vh-64px)] relative overflow-hidden bg-background">
      {/* Mobile Top Bar (Overlay) - Hidden on Desktop */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4 pointer-events-none md:hidden">
        <Link href="/platform/markets">
          <Button size="icon" variant="secondary" className="pointer-events-auto h-9 w-9 rounded-full bg-background/60 backdrop-blur-md shadow-sm border border-white/5 hover:bg-background/80">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="pointer-events-auto bg-background/60 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/5 flex items-center gap-3 shadow-sm">
          <span className="font-bold text-sm tracking-tight">{market.symbol}</span>
          <div className="h-4 w-[1px] bg-white/10" />
          <span className={`text-sm font-mono ${price >= market.price ? 'text-success' : 'text-destructive'}`}>
            {price.toFixed(market.type === 'Forex' ? 5 : 2)}
          </span>
        </div>
        <Button size="icon" variant="ghost" className="pointer-events-auto text-white/80 hover:text-white bg-background/20 backdrop-blur-sm rounded-full">
          <Maximize2 className="w-5 h-5" />
        </Button>
      </div>

      {/* Main Layout Grid */}
      <div className="flex flex-col md:flex-row h-full">
        
        {/* Left: Chart (Takes full space on mobile, major space on desktop) */}
        <div className="flex-1 bg-[#131722] relative flex items-center justify-center text-muted-foreground border-r border-white/5">
          {/* Desktop Header for Chart */}
          <div className="hidden md:flex absolute top-0 left-0 right-0 z-20 h-14 bg-background border-b border-white/5 items-center justify-between px-4">
            <div className="flex items-center gap-4">
               <div className="font-bold text-lg">{market.symbol}</div>
               <div className={`font-mono text-sm ${price >= market.price ? 'text-success' : 'text-destructive'}`}>
                 {price.toFixed(market.type === 'Forex' ? 5 : 2)}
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
              <span className={price > market.price ? "text-success" : "text-destructive"}>
                {price.toFixed(market.type === 'Forex' ? 5 : 2)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Order Panel & Positions (Desktop Only Sidebar) */}
        <div className="hidden md:flex w-96 flex-col border-l border-white/5 bg-background">
          <Tabs defaultValue="trade" className="flex-1 flex flex-col">
            <div className="px-4 pt-4">
              <TabsList className="w-full">
                <TabsTrigger value="trade" className="flex-1">Trade</TabsTrigger>
                <TabsTrigger value="positions" className="flex-1">Positions (2)</TabsTrigger>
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

      {/* Mobile Bottom Sheet (Visible only on Mobile) */}
      <div className="md:hidden bg-card border-t border-white/5 p-4 pb-[env(safe-area-inset-bottom)] space-y-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-30 relative">
        <OrderPanel className="block" />
        
        {/* Positions Drawer Trigger */}
        <Drawer>
          <DrawerTrigger asChild>
            <div className="w-full flex flex-col items-center justify-center pt-2 cursor-pointer active:opacity-70 group">
              <div className="w-12 h-1 bg-white/10 rounded-full mb-2 group-hover:bg-white/20 transition-colors" />
              <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <ChevronUp className="w-3 h-3" />
                Open Positions (2)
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

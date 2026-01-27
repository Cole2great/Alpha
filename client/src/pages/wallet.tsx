import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  CreditCard, 
  Building2, 
  Bitcoin,
  ChevronRight,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { BALANCES, RECENT_TRANSACTIONS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const CRYPTO_TOKENS = [
  { symbol: "BTC", name: "Bitcoin", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png" },
  { symbol: "ETH", name: "Ethereum", icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png" },
  { symbol: "USDT", name: "Tether", icon: "https://cryptologos.cc/logos/tether-usdt-logo.png" },
  { symbol: "BNB", name: "BNB", icon: "https://cryptologos.cc/logos/bnb-bnb-logo.png" },
  { symbol: "SOL", name: "Solana", icon: "https://cryptologos.cc/logos/solana-sol-logo.png" },
];

export default function WalletPage() {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleCardPayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      toast({
        variant: "destructive",
        title: "Payment Declined",
        description: "Your card issuer declined this transaction. Please try another method.",
      });
    }, 2000);
  };

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold tracking-tight">Finance & Wallet</h1>
          <p className="text-muted-foreground">Manage your funds and account balances</p>
        </div>
      </div>

      {/* Account Balances Section - Priority #1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {BALANCES.map((balance) => (
          <Card key={balance.id} className="border-border/50 bg-card/50 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <balance.icon className="w-16 h-16 -mr-4 -mt-4 rotate-12 text-primary" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <balance.icon className="w-3.5 h-3.5 text-primary" />
                {balance.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-display font-bold tracking-tight">
                ${balance.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Operations Center - Priority #2 */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-xl font-display font-bold">Financial Operations</CardTitle>
              <CardDescription>Deposit, withdraw, or transfer funds between your accounts</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="deposit" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted/50 p-1 rounded-xl">
                  <TabsTrigger value="deposit" className="rounded-lg gap-2">
                    <ArrowDownLeft className="w-4 h-4" /> Deposit
                  </TabsTrigger>
                  <TabsTrigger value="withdraw" className="rounded-lg gap-2">
                    <ArrowUpRight className="w-4 h-4" /> Withdraw
                  </TabsTrigger>
                  <TabsTrigger value="transfer" className="rounded-lg gap-2">
                    <RefreshCw className="w-4 h-4" /> Transfer
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="deposit" className="space-y-6">
                  {!selectedMethod ? (
                    <div className="grid gap-4">
                      <Button 
                        variant="outline" 
                        className="h-20 justify-between px-6 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                        onClick={() => setSelectedMethod('crypto')}
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                            <Bitcoin className="w-6 h-6" />
                          </div>
                          <div className="text-left">
                            <div className="font-bold">Cryptocurrency</div>
                            <div className="text-xs text-muted-foreground">BTC, ETH, USDT, SOL</div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </Button>

                      <Button 
                        variant="outline" 
                        className="h-20 justify-between px-6 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                        onClick={() => setSelectedMethod('card')}
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                            <CreditCard className="w-6 h-6" />
                          </div>
                          <div className="text-left">
                            <div className="font-bold">Card Payment</div>
                            <div className="text-xs text-muted-foreground">Visa, Mastercard, AMEX</div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </Button>

                      <Button 
                        variant="outline" 
                        disabled
                        className="h-20 justify-between px-6 border-border/50 bg-muted/20 opacity-60 cursor-not-allowed"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-muted text-muted-foreground">
                            <Building2 className="w-6 h-6" />
                          </div>
                          <div className="text-left">
                            <div className="font-bold">Bank Transfer</div>
                            <div className="text-xs text-muted-foreground italic">Currently Unavailable</div>
                          </div>
                        </div>
                        <Badge variant="secondary" className="text-[10px]">SOON</Badge>
                      </Button>
                    </div>
                  ) : selectedMethod === 'crypto' ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedMethod(null)}>← Back</Button>
                        <h3 className="font-bold">Select Crypto Asset</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {CRYPTO_TOKENS.map((token) => (
                          <div key={token.symbol} className="p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/50 cursor-pointer transition-all text-center group">
                            <img src={token.icon} alt={token.name} className="w-10 h-10 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                            <div className="font-bold">{token.symbol}</div>
                            <div className="text-[10px] text-muted-foreground uppercase">{token.name}</div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-6 border-t border-border/50">
                        <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 flex flex-col md:flex-row items-center justify-between gap-4">
                          <div className="space-y-1 text-center md:text-left">
                            <div className="font-bold">No Crypto? No Problem.</div>
                            <div className="text-sm text-muted-foreground">Buy crypto directly using Uphold and deposit instantly.</div>
                          </div>
                          <Button 
                            className="w-full md:w-auto bg-[#002BFF] hover:bg-[#0024D1] text-white font-bold h-12 px-6 rounded-xl shadow-lg"
                            onClick={() => window.open('https://uphold.com', '_blank')}
                          >
                            Buy Crypto on Uphold <ExternalLink className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedMethod(null)}>← Back</Button>
                        <h3 className="font-bold">Card Payment</h3>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Card Number</Label>
                          <Input placeholder="0000 0000 0000 0000" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Expiry Date</Label>
                            <Input placeholder="MM/YY" />
                          </div>
                          <div className="space-y-2">
                            <Label>CVV</Label>
                            <Input placeholder="123" />
                          </div>
                        </div>
                        <Button 
                          className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg mt-4"
                          disabled={isProcessing}
                          onClick={handleCardPayment}
                        >
                          {isProcessing ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</> : "Complete Deposit"}
                        </Button>
                        <p className="text-[10px] text-center text-muted-foreground">
                          Secure payment processed via AlphaPay Gateway.
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="withdraw" className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Withdraw From</Label>
                      <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                        <option>Main Wallet ($24,500.00)</option>
                        <option>Live Trading Account ($5,200.00)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Amount (USD)</Label>
                      <Input type="number" placeholder="0.00" />
                    </div>
                    <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-xl flex gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
                      <p className="text-xs text-yellow-600 dark:text-yellow-400">Withdrawals are processed within 24 hours after verification.</p>
                    </div>
                    <Button className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg">Request Withdrawal</Button>
                  </div>
                </TabsContent>

                <TabsContent value="transfer" className="space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center">
                      <div className="space-y-2">
                        <Label>From</Label>
                        <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                          <option>Main Wallet</option>
                        </select>
                      </div>
                      <div className="pt-6">
                        <RefreshCw className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="space-y-2">
                        <Label>To</Label>
                        <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                          <option>Live Trading</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Amount (USD)</Label>
                      <Input type="number" placeholder="0.00" />
                    </div>
                    <Button className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg">Instant Transfer</Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* History Section - Priority #3 */}
        <div className="space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs text-primary font-bold">View All</Button>
            </CardHeader>
            <CardContent className="p-0">
              {RECENT_TRANSACTIONS.map((tx, i) => (
                <div key={tx.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== RECENT_TRANSACTIONS.length - 1 ? 'border-b border-border/40' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg border border-border/50 ${
                      tx.type === 'Deposit' ? 'bg-success/5 text-success' : 
                      tx.type === 'Withdrawal' ? 'bg-destructive/5 text-destructive' : 
                      'bg-primary/5 text-primary'
                    }`}>
                      {tx.type === 'Deposit' ? <ArrowDownLeft className="w-4 h-4" /> : 
                       tx.type === 'Withdrawal' ? <ArrowUpRight className="w-4 h-4" /> :
                       <RefreshCw className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-bold text-sm tracking-tight">{tx.type}</div>
                      <div className="text-[10px] text-muted-foreground uppercase font-semibold">{tx.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold text-sm ${tx.amount > 0 ? 'text-success' : 'text-foreground'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} USD
                    </div>
                    <div className={`text-[10px] uppercase tracking-widest font-bold ${
                      tx.status === 'Completed' ? 'text-success' : 'text-muted-foreground'
                    }`}>
                      {tx.status}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5 p-6 space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <CheckCircle2 className="w-5 h-5" />
              <h4 className="font-bold text-sm">Alpha Security Promise</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your funds are held in segregated accounts with Tier-1 banks. All transactions are encrypted with 256-bit SSL protocols.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

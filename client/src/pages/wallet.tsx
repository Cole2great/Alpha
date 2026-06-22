import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  CreditCard, 
  Building2, 
  Bitcoin,
  ChevronRight,
  AlertCircle,
  ExternalLink,
  Loader2,
  QrCode,
  Copy,
  Globe,
  Upload,
  Wallet as WalletIcon,
  BarChart2,
  Bot,
  CheckCircle2,
  Plus,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

type DepositWalletItem = {
  id: number;
  symbol: string;
  name: string;
  network?: string | null;
  address: string;
  iconUrl?: string | null;
  qrCodeImageUrl?: string | null;
};

const FALLBACK_ICON = "https://cryptologos.cc/logos/bitcoin-btc-logo.png";

const WITHDRAW_METHODS = [
  { id: 'crypto', name: 'Cryptocurrency', icon: Bitcoin, color: 'text-orange-500' },
  { id: 'paypal', name: 'PayPal.com', icon: Globe, color: 'text-blue-600' },
  { id: 'bank', name: 'Online Bank', icon: Building2, color: 'text-primary' },
  { id: 'wise', name: 'Wise.com', icon: RefreshCw, color: 'text-green-500' },
  { id: 'skrill', name: 'Skrill.com', icon: WalletIcon, color: 'text-purple-600' },
];

const BALANCE_LABELS: Record<string, string> = {
  wallet: "Wallet Balance",
  live: "Live Trading",
  copy: "Copy Trading",
  bot: "AI Bot Balance",
};

export default function WalletPage() {
  const [selectedDepositMethod, setSelectedDepositMethod] = useState<string | null>(null);
  const [selectedCrypto, setSelectedCrypto] = useState<DepositWalletItem | null>(null);
  const [selectedWithdrawMethod, setSelectedWithdrawMethod] = useState<string | null>(null);
  const [selectedWithdrawCrypto, setSelectedWithdrawCrypto] = useState<DepositWalletItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transferFrom, setTransferFrom] = useState("wallet");
  const [transferTo, setTransferTo] = useState("live");
  const [transferAmount, setTransferAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [depositTxHash, setDepositTxHash] = useState("");
  const [depositProofUrl, setDepositProofUrl] = useState<string | null>(null);
  const [depositProofName, setDepositProofName] = useState<string | null>(null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [withdrawWalletAddress, setWithdrawWalletAddress] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: balances = [], isLoading: balancesLoading } = useQuery<any[]>({ queryKey: ["/api/user/balances"] });
  const { data: transactions = [], isLoading: txLoading } = useQuery<any[]>({ queryKey: ["/api/finance/transactions"] });
  const { data: depositWallets = [], isLoading: walletsLoading } = useQuery<DepositWalletItem[]>({ queryKey: ["/api/deposit-wallets"] });

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = localStorage.getItem("accessToken");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setDepositProofUrl(data.url);
      setDepositProofName(file.name);
      toast({ title: "Proof Uploaded", description: "Payment screenshot uploaded successfully." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsUploadingProof(false);
    }
  };

  const depositMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/finance/deposit", {
      amount: parseFloat(depositAmount),
      method: selectedCrypto ? `crypto-${selectedCrypto.symbol}` : "crypto",
      proofImageUrl: depositProofUrl,
      transactionHash: depositTxHash || null,
      walletAddress: selectedCrypto?.address || null,
    }),
    onSuccess: () => {
      toast({ title: "Deposit Submitted", description: "We've received your deposit and it's being reviewed. You'll be notified once it's confirmed." });
      setDepositAmount("");
      setDepositTxHash("");
      setDepositProofUrl(null);
      setDepositProofName(null);
      setSelectedCrypto(null);
      setSelectedDepositMethod(null);
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/transactions"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Deposit Failed", description: err.message });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/finance/withdraw", {
      amount: parseFloat(withdrawAmount),
      method: selectedWithdrawMethod === 'crypto' && selectedWithdrawCrypto
        ? `crypto-${selectedWithdrawCrypto.symbol}` : selectedWithdrawMethod,
      walletAddress: withdrawWalletAddress || null,
    }),
    onSuccess: () => {
      toast({ title: "Withdrawal Submitted", description: "Your withdrawal request has been received and is being processed. You'll be notified shortly." });
      setSelectedWithdrawMethod(null);
      setSelectedWithdrawCrypto(null);
      setWithdrawAmount("");
      setWithdrawWalletAddress("");
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/transactions"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Withdrawal Failed", description: err.message });
    },
  });

  const transferMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/finance/transfer", { from: transferFrom, to: transferTo, amount: parseFloat(transferAmount) }),
    onSuccess: () => {
      toast({ title: "Transfer Complete", description: `Transferred $${transferAmount} successfully.` });
      setTransferAmount("");
      queryClient.invalidateQueries({ queryKey: ["/api/user/balances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/transactions"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Transfer Failed", description: err.message });
    },
  });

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

  const getBalanceIcon = (id: string) => {
    switch (id) {
      case 'wallet': return WalletIcon;
      case 'live': return BarChart2;
      case 'copy': return Copy;
      case 'bot': return Bot;
      default: return Bot;
    }
  };

  const getBalanceAmount = (type: string) => {
    const b = balances.find((bal: any) => bal.type === type);
    return b ? parseFloat(b.amount) : 0;
  };

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold tracking-tight">Finance & Wallet</h1>
          <p className="text-muted-foreground">Manage your funds and account balances</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {balancesLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-border/50 bg-card/50 overflow-hidden relative">
              <CardHeader className="pb-2"><Skeleton className="h-4 w-24" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-32" /></CardContent>
            </Card>
          ))
        ) : (
          balances.map((balance: any) => {
            const Icon = getBalanceIcon(balance.type);
            const amount = parseFloat(balance.amount || "0");
            return (
              <Card key={balance.id} className="border-border/50 bg-card/50 overflow-hidden relative group" data-testid={`card-balance-${balance.type}`}>
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Icon className="w-16 h-16 -mr-4 -mt-4 rotate-12 text-primary" />
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-primary" />
                    {BALANCE_LABELS[balance.type] || balance.type}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-display font-bold tracking-tight">
                    ${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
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
                  {!selectedDepositMethod ? (
                    <div className="grid gap-4">
                      <Button 
                        variant="outline" 
                        className="h-20 justify-between px-6 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                        onClick={() => setSelectedDepositMethod('crypto')}
                        data-testid="button-deposit-crypto"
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
                        onClick={() => setSelectedDepositMethod('card')}
                        data-testid="button-deposit-card"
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
                  ) : selectedDepositMethod === 'crypto' ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedDepositMethod(null); setSelectedCrypto(null); }}>← Back</Button>
                        <h3 className="font-bold">{selectedCrypto ? `Deposit ${selectedCrypto.symbol}` : 'Select Crypto Asset'}</h3>
                      </div>
                      
                      {!selectedCrypto ? (
                        walletsLoading ? (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {Array.from({ length: 6 }).map((_, i) => (
                              <Skeleton key={i} className="h-28 rounded-2xl" />
                            ))}
                          </div>
                        ) : depositWallets.length === 0 ? (
                          <div className="text-center py-10 text-sm text-muted-foreground">
                            No crypto deposit options are currently available. Please contact support.
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {depositWallets.map((token) => (
                              <div
                                key={token.id}
                                className="p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/50 cursor-pointer transition-all text-center group"
                                onClick={() => setSelectedCrypto(token)}
                                data-testid={`button-select-crypto-${token.symbol}`}
                              >
                                <img
                                  src={token.iconUrl || FALLBACK_ICON}
                                  alt={token.name}
                                  className="w-10 h-10 mx-auto mb-3 group-hover:scale-110 transition-transform object-contain"
                                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_ICON; }}
                                />
                                <div className="font-bold">{token.symbol}</div>
                                <div className="text-[10px] text-muted-foreground uppercase">{token.network || token.name}</div>
                              </div>
                            ))}
                          </div>
                        )
                      ) : (
                        <div className="space-y-6">
                          <div className="bg-muted/30 p-6 rounded-2xl border border-border/40 flex flex-col items-center justify-center space-y-6 text-center">
                            <div className="bg-white p-3 rounded-2xl shadow-xl">
                              {selectedCrypto.qrCodeImageUrl ? (
                                <img
                                  src={selectedCrypto.qrCodeImageUrl}
                                  alt={`${selectedCrypto.name} wallet QR code`}
                                  className="w-40 h-40 object-contain"
                                  data-testid={`img-qr-${selectedCrypto.symbol}`}
                                />
                              ) : (
                                <QrCode className="w-32 h-32 text-black" />
                              )}
                            </div>
                            <div className="space-y-3 w-full max-sm:w-full max-w-sm">
                              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                {selectedCrypto.name}{selectedCrypto.network ? ` (${selectedCrypto.network})` : ''} Address
                              </Label>
                              <div className="flex gap-2">
                                <Input value={selectedCrypto.address} readOnly className="font-mono text-sm h-12 bg-background border-border/40 text-center" />
                                <Button size="icon" variant="outline" className="h-12 w-12 border-border/40 hover:bg-primary hover:text-primary-foreground transition-colors" onClick={() => {
                                  navigator.clipboard.writeText(selectedCrypto.address);
                                  toast({ title: "Address Copied" });
                                }}>
                                  <Copy className="w-5 h-5" />
                                </Button>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>Deposit Amount (USD)</Label>
                              <Input
                                type="number"
                                placeholder="Enter amount in USD"
                                value={depositAmount}
                                onChange={(e) => setDepositAmount(e.target.value)}
                                className="h-12 border-border/40"
                                data-testid="input-deposit-amount"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>Transaction Hash (TXID)</Label>
                              <Input
                                placeholder="Paste your transaction ID here"
                                value={depositTxHash}
                                onChange={(e) => setDepositTxHash(e.target.value)}
                                className="h-12 border-border/40 font-mono"
                                data-testid="input-deposit-txhash"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>Payment Proof (Screenshot)</Label>
                              <div className="flex gap-2 items-center">
                                <label className="flex-1 cursor-pointer">
                                  <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    className="hidden"
                                    onChange={handleProofUpload}
                                    data-testid="input-deposit-proof"
                                  />
                                  <div className="flex items-center justify-center gap-2 h-12 rounded-md border border-border/40 bg-background hover:bg-accent/10 transition-colors px-4">
                                    {isUploadingProof ? (
                                      <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                                    ) : depositProofName ? (
                                      <><CheckCircle2 className="w-4 h-4 text-success" /> {depositProofName}</>
                                    ) : (
                                      <><Upload className="w-4 h-4" /> Choose file</>
                                    )}
                                  </div>
                                </label>
                                {depositProofUrl && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive text-xs h-8"
                                    onClick={() => { setDepositProofUrl(null); setDepositProofName(null); }}
                                  >
                                    Remove
                                  </Button>
                                )}
                              </div>
                              <p className="text-[10px] text-muted-foreground italic">Upload a screenshot of your payment for faster verification.</p>
                            </div>

                            <Button 
                              className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg" 
                              onClick={() => depositMutation.mutate()} 
                              disabled={depositMutation.isPending || !depositAmount || parseFloat(depositAmount) <= 0}
                              data-testid="button-confirm-deposit"
                            >
                              {depositMutation.isPending ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</> : `Confirm Deposit — $${depositAmount || '0.00'}`}
                            </Button>
                          </div>
                        </div>
                      )}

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
                        <Button variant="ghost" size="sm" onClick={() => setSelectedDepositMethod(null)}>← Back</Button>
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
                  {!selectedWithdrawMethod ? (
                    <div className="grid gap-3">
                      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Select Withdrawal Method</h3>
                      {WITHDRAW_METHODS.map((method) => (
                        <Button 
                          key={method.id}
                          variant="outline"
                          className="h-16 justify-between px-6 border-border/40 hover:border-primary/50 group"
                          onClick={() => setSelectedWithdrawMethod(method.id)}
                          data-testid={`button-withdraw-${method.id}`}
                        >
                          <div className="flex items-center gap-4">
                            <method.icon className={`w-5 h-5 ${method.color}`} />
                            <span className="font-bold">{method.name}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex items-center justify-between">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedWithdrawMethod(null); setSelectedWithdrawCrypto(null); }}>← Back</Button>
                        <h3 className="font-bold">
                          {WITHDRAW_METHODS.find(m => m.id === selectedWithdrawMethod)?.name} Withdrawal
                        </h3>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Withdraw From</Label>
                          <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none ring-offset-background" data-testid="select-withdraw-from">
                            <option>Main Wallet (${getBalanceAmount("wallet").toLocaleString(undefined, { minimumFractionDigits: 2 })})</option>
                            <option>Live Trading (${getBalanceAmount("live").toLocaleString(undefined, { minimumFractionDigits: 2 })})</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <Label>Amount (USD)</Label>
                          <Input type="number" placeholder="0.00" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} data-testid="input-withdraw-amount" />
                        </div>

                        <div className="space-y-4">
                          {selectedWithdrawMethod === 'crypto' && (
                            <div className="space-y-6">
                              {!selectedWithdrawCrypto ? (
                                walletsLoading ? (
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {Array.from({ length: 6 }).map((_, i) => (
                                      <Skeleton key={i} className="h-24 rounded-2xl" />
                                    ))}
                                  </div>
                                ) : depositWallets.length === 0 ? (
                                  <div className="text-center py-6 text-sm text-muted-foreground">
                                    No crypto withdrawal options are currently available.
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {depositWallets.map((token) => (
                                      <div
                                        key={token.id}
                                        className="p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/50 cursor-pointer transition-all text-center group"
                                        onClick={() => setSelectedWithdrawCrypto(token)}
                                        data-testid={`button-select-withdraw-crypto-${token.symbol}`}
                                      >
                                        <img
                                          src={token.iconUrl || FALLBACK_ICON}
                                          alt={token.name}
                                          className="w-10 h-10 mx-auto mb-2 group-hover:scale-110 transition-transform object-contain"
                                          onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_ICON; }}
                                        />
                                        <div className="font-bold text-sm">{token.symbol}</div>
                                        <div className="text-[10px] text-muted-foreground uppercase">{token.network || token.name}</div>
                                      </div>
                                    ))}
                                  </div>
                                )
                              ) : (
                                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                                  <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
                                    <img
                                      src={selectedWithdrawCrypto.iconUrl || FALLBACK_ICON}
                                      alt=""
                                      className="w-6 h-6 object-contain"
                                      onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_ICON; }}
                                    />
                                    <div>
                                      <div className="text-xs font-bold">{selectedWithdrawCrypto.name}</div>
                                      <div className="text-[10px] text-muted-foreground">Network: {selectedWithdrawCrypto.network || 'Mainnet'}</div>
                                    </div>
                                    <Button variant="ghost" size="sm" className="ml-auto text-[10px] h-7" onClick={() => setSelectedWithdrawCrypto(null)}>Change</Button>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>{selectedWithdrawCrypto.symbol} Wallet Address</Label>
                                    <Input
                                      placeholder={`Enter your ${selectedWithdrawCrypto.symbol} address`}
                                      value={withdrawWalletAddress}
                                      onChange={(e) => setWithdrawWalletAddress(e.target.value)}
                                      data-testid="input-withdraw-wallet"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {(selectedWithdrawMethod === 'paypal' || selectedWithdrawMethod === 'wise' || selectedWithdrawMethod === 'skrill') && (
                            <div className="space-y-2">
                              <Label>Email Address</Label>
                              <Input type="email" placeholder={`Enter your ${selectedWithdrawMethod} email`} />
                            </div>
                          )}

                          {selectedWithdrawMethod === 'bank' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Account Name</Label>
                                <Input placeholder="Full name on account" />
                              </div>
                              <div className="space-y-2">
                                <Label>Account Number</Label>
                                <Input placeholder="Bank account number" />
                              </div>
                              <div className="space-y-2">
                                <Label>SWIFT / BIC</Label>
                                <Input placeholder="SWIFT code" />
                              </div>
                              <div className="space-y-2">
                                <Label>Routing / IBAN</Label>
                                <Input placeholder="Routing number or IBAN" />
                              </div>
                              <div className="space-y-2">
                                <Label>Email Address</Label>
                                <Input type="email" placeholder="Contact email" />
                              </div>
                              <div className="space-y-2 md:col-span-2">
                                <Label>Account Address</Label>
                                <Input placeholder="Full residential or business address" />
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-xl flex gap-3">
                          <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
                          <p className="text-xs text-yellow-600 dark:text-yellow-400">Withdrawals are processed within 24 hours after verification.</p>
                        </div>
                        <Button 
                          className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg" 
                          onClick={() => withdrawMutation.mutate()}
                          disabled={(selectedWithdrawMethod === 'crypto' && !selectedWithdrawCrypto) || withdrawMutation.isPending || !withdrawAmount}
                          data-testid="button-confirm-withdraw"
                        >
                          {withdrawMutation.isPending ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</> : "Confirm Withdrawal"}
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="transfer" className="space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center">
                      <div className="space-y-2">
                        <Label>From</Label>
                        <select 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          value={transferFrom}
                          onChange={(e) => setTransferFrom(e.target.value)}
                          data-testid="select-transfer-from"
                        >
                          {balances.map((b: any) => (
                            <option key={b.type} value={b.type}>{BALANCE_LABELS[b.type] || b.type}</option>
                          ))}
                        </select>
                      </div>
                      <div className="pt-6">
                        <RefreshCw className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="space-y-2">
                        <Label>To</Label>
                        <select 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          value={transferTo}
                          onChange={(e) => setTransferTo(e.target.value)}
                          data-testid="select-transfer-to"
                        >
                          {balances.map((b: any) => (
                            <option key={b.type} value={b.type}>{BALANCE_LABELS[b.type] || b.type}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Amount (USD)</Label>
                      <Input type="number" placeholder="0.00" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} data-testid="input-transfer-amount" />
                    </div>
                    <Button 
                      className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg"
                      onClick={() => transferMutation.mutate()}
                      disabled={transferMutation.isPending || !transferAmount}
                      data-testid="button-instant-transfer"
                    >
                      {transferMutation.isPending ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Transferring...</> : "Instant Transfer"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
              <Link href="/platform/transaction-history" className="text-xs text-primary font-bold hover:underline" data-testid="btn-view-all-tx">View All</Link>
            </CardHeader>
            <CardContent className="p-0">
              {txLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border-b border-border/40">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))
              ) : transactions.filter((tx: any) => ["deposit","withdrawal","transfer_in","transfer_out"].includes(tx.type)).length === 0 ? (
                <div className="p-6 text-center text-muted-foreground text-sm">No recent activity</div>
              ) : (
                transactions
                  .filter((tx: any) => ["deposit","withdrawal","transfer_in","transfer_out"].includes(tx.type))
                  .slice(0, 5)
                  .map((tx: any, i: number, arr: any[]) => {
                    const amount = Math.abs(parseFloat(tx.amount || "0"));
                    const isDebit = tx.type === "withdrawal" || tx.type === "transfer_out";
                    const isCredit = tx.type === "deposit" || tx.type === "transfer_in";
                    const typeLabel: Record<string, string> = {
                      deposit: "Deposit",
                      withdrawal: "Withdrawal",
                      transfer_in: "Transfer In",
                      transfer_out: "Transfer Out",
                    };
                    const statusDisplay = tx.status?.charAt(0).toUpperCase() + tx.status?.slice(1);
                    const date = tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "N/A";
                    const Icon = tx.type === "deposit" ? Plus
                      : tx.type === "withdrawal" ? ArrowUpRight
                      : tx.type === "transfer_in" ? ArrowDownRight
                      : ArrowUpRight;
                    return (
                      <div key={tx.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== arr.length - 1 ? 'border-b border-border/40' : ''}`} data-testid={`row-activity-${tx.id}`}>
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg border border-border/50 ${
                            isCredit ? 'bg-success/5 text-success' : 'bg-destructive/5 text-destructive'
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-sm tracking-tight">{typeLabel[tx.type]}</div>
                            <div className="text-[10px] text-muted-foreground uppercase font-semibold">{date}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold text-sm ${isCredit ? 'text-success' : 'text-destructive'}`}>
                            {isCredit ? '+' : '−'}{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                          </div>
                          <div className={`text-[10px] uppercase tracking-widest font-bold ${
                            statusDisplay === 'Completed' ? 'text-success' : 'text-muted-foreground'
                          }`}>
                            {statusDisplay}
                          </div>
                        </div>
                      </div>
                    );
                  })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

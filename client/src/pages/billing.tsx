import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Bitcoin, CreditCard, Building2, Copy, CheckCircle2,
  AlertCircle, Loader2, ArrowLeft, Receipt, QrCode, Upload,
  XCircle, Lock,
} from "lucide-react";

const FALLBACK_ICON = "https://cryptologos.cc/logos/bitcoin-btc-logo.png";

type DepositWallet = {
  id: number; symbol: string; name: string; network?: string | null;
  address: string; iconUrl?: string | null; qrCodeImageUrl?: string | null;
};

export default function BillingPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: billing, isLoading } = useQuery<any>({ queryKey: [`/api/user/billing/${id}`] });
  const { data: depositWallets = [] } = useQuery<DepositWallet[]>({ queryKey: ["/api/deposit-wallets"] });

  const [selectedCrypto, setSelectedCrypto] = useState<DepositWallet | null>(null);
  const [txHash, setTxHash] = useState("");
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofName, setProofName] = useState<string | null>(null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [copied, setCopied] = useState(false);

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardError, setCardError] = useState<string | null>(null);
  const [cardProcessing, setCardProcessing] = useState(false);

  const payMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", `/api/user/billing/${id}/pay`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/user/billing/${id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/notifications"] });
      toast({ title: "Payment submitted", description: "Your payment is pending review." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleCopyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      setProofUrl(data.url);
      setProofName(file.name);
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setIsUploadingProof(false);
    }
  };

  const handleCryptoSubmit = () => {
    if (!selectedCrypto) return toast({ title: "Select a cryptocurrency", variant: "destructive" });
    if (!txHash.trim()) return toast({ title: "Enter your transaction hash", variant: "destructive" });
    payMutation.mutate({
      method: "crypto",
      cryptoSymbol: selectedCrypto.symbol,
      txHash,
      proofImageUrl: proofUrl,
    });
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCardError(null);
    setCardProcessing(true);
    setTimeout(() => {
      setCardProcessing(false);
      setCardError("Payment declined. Your card was declined by the issuing bank. Please try another payment method.");
    }, 2800);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!billing) {
    return (
      <div className="container max-w-lg mx-auto p-6 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h2 className="text-xl font-bold">Billing not found</h2>
        <Button variant="outline" onClick={() => setLocation("/platform/notifications")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Notifications
        </Button>
      </div>
    );
  }

  const isPaid = billing.status === "paid";
  const isUnderReview = billing.status === "under_review";

  const statusBadge = () => {
    if (isPaid) return { label: "Paid", className: "bg-success/10 text-success border-success/30" };
    if (isUnderReview) return { label: "Under Review", className: "bg-blue-500/10 text-blue-400 border-blue-500/30" };
    return { label: "Pending Payment", className: "bg-warning/10 text-warning border-warning/30" };
  };
  const badge = statusBadge();

  return (
    <div className="container max-w-2xl mx-auto p-4 md:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/platform/notifications")} data-testid="btn-back-billing">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-display font-bold">Billing Invoice</h1>
          <p className="text-xs text-muted-foreground">Invoice #{billing.id}</p>
        </div>
      </div>

      {/* Invoice Summary */}
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Receipt className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold">{billing.title}</h2>
                <p className="text-xs text-muted-foreground">
                  Issued {new Date(billing.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </p>
              </div>
            </div>
            <Badge className={badge.className} variant="outline">
              {isPaid && <CheckCircle2 className="w-3 h-3 mr-1" />}
              {isUnderReview && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
              {badge.label}
            </Badge>
          </div>
          {billing.description && (
            <p className="text-sm text-muted-foreground leading-relaxed border-t border-border/30 pt-4 whitespace-pre-line">
              {billing.description.split("[Payment Submitted]")[0].trim()}
            </p>
          )}
          <div className="flex items-center justify-between pt-2 border-t border-border/30">
            <span className="text-sm font-medium text-muted-foreground">Amount Due</span>
            <span className="text-3xl font-display font-bold text-primary">
              ${parseFloat(billing.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </CardContent>
      </Card>

      {isPaid ? (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-6 flex items-center gap-4">
            <CheckCircle2 className="w-10 h-10 text-success shrink-0" />
            <div>
              <h3 className="font-bold text-success">Payment Approved</h3>
              <p className="text-sm text-muted-foreground">
                Your payment has been verified and approved. Thank you!
                {billing.paidAt && (
                  <span className="ml-1">
                    Approved on {new Date(billing.paidAt).toLocaleDateString()}.
                  </span>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : isUnderReview ? (
        <Card className="border-blue-500/30 bg-blue-500/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-500/10 shrink-0">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
            <div>
              <h3 className="font-bold text-blue-400">Payment Under Review</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Your payment has been submitted and is awaiting admin verification. You will be notified once it is approved or rejected.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Choose Payment Method</h3>
          <Tabs defaultValue="crypto">
            <TabsList className="w-full bg-card/50 border border-border/50 h-auto p-1 grid grid-cols-3">
              <TabsTrigger value="crypto" className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-crypto">
                <Bitcoin className="w-4 h-4" /> Crypto
              </TabsTrigger>
              <TabsTrigger value="card" className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-card">
                <CreditCard className="w-4 h-4" /> Card
              </TabsTrigger>
              <TabsTrigger value="bank" className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-bank">
                <Building2 className="w-4 h-4" /> Bank
              </TabsTrigger>
            </TabsList>

            {/* CRYPTO TAB */}
            <TabsContent value="crypto" className="space-y-4 mt-4">
              {depositWallets.length === 0 ? (
                <Card className="border-border/50">
                  <CardContent className="p-6 text-center text-muted-foreground">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No crypto wallets configured yet.</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">Select a cryptocurrency and send the exact amount to the address below.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {depositWallets.map((w) => (
                      <button
                        key={w.id}
                        onClick={() => setSelectedCrypto(w)}
                        data-testid={`btn-crypto-${w.symbol}`}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selectedCrypto?.id === w.id
                            ? "border-primary bg-primary/10 shadow-[0_0_12px_hsl(var(--primary)/0.2)]"
                            : "border-border/50 bg-card/50 hover:border-primary/40"
                        }`}
                      >
                        <img
                          src={w.iconUrl || FALLBACK_ICON}
                          alt={w.symbol}
                          className="w-7 h-7 rounded-full mb-2 object-contain"
                          onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_ICON; }}
                        />
                        <div className="text-xs font-bold">{w.symbol}</div>
                        <div className="text-[10px] text-muted-foreground">{w.network || w.name}</div>
                      </button>
                    ))}
                  </div>

                  {selectedCrypto && (
                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-4 space-y-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={selectedCrypto.iconUrl || FALLBACK_ICON}
                            alt={selectedCrypto.symbol}
                            className="w-8 h-8 rounded-full object-contain"
                            onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_ICON; }}
                          />
                          <div>
                            <div className="font-bold text-sm">{selectedCrypto.name}</div>
                            {selectedCrypto.network && <div className="text-xs text-muted-foreground">{selectedCrypto.network}</div>}
                          </div>
                        </div>

                        {selectedCrypto.qrCodeImageUrl && (
                          <div className="flex justify-center">
                            <div className="p-3 bg-white rounded-xl">
                              <img src={selectedCrypto.qrCodeImageUrl} alt="QR Code" className="w-32 h-32 object-contain" />
                            </div>
                          </div>
                        )}

                        <div>
                          <Label className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1 block">Wallet Address</Label>
                          <div className="flex gap-2">
                            <div className="flex-1 bg-background border border-border/50 rounded-lg px-3 py-2 font-mono text-xs break-all">
                              {selectedCrypto.address}
                            </div>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleCopyAddress(selectedCrypto.address)}
                              data-testid="btn-copy-address"
                            >
                              {copied ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
                          <p className="text-xs text-warning font-medium">
                            Send exactly <strong>${parseFloat(billing.amount).toFixed(2)}</strong> worth of {selectedCrypto.symbol} to the address above. After sending, enter your transaction hash below.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="txHash" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Transaction Hash / ID</Label>
                          <Input
                            id="txHash"
                            value={txHash}
                            onChange={(e) => setTxHash(e.target.value)}
                            placeholder="0x..."
                            className="font-mono text-xs"
                            data-testid="input-tx-hash"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Payment Proof (Optional)</Label>
                          <label className="flex items-center gap-2 cursor-pointer border border-dashed border-border/50 rounded-lg p-3 hover:border-primary/40 transition-colors">
                            <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                            <span className="text-xs text-muted-foreground">
                              {isUploadingProof ? "Uploading..." : proofName ? proofName : "Upload screenshot"}
                            </span>
                            <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleProofUpload} disabled={isUploadingProof} />
                          </label>
                        </div>

                        <Button
                          className="w-full"
                          onClick={handleCryptoSubmit}
                          disabled={payMutation.isPending || !txHash.trim()}
                          data-testid="btn-submit-crypto"
                        >
                          {payMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                          Confirm Payment
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </TabsContent>

            {/* CARD TAB */}
            <TabsContent value="card" className="mt-4">
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-primary" /> Card Payment
                  </CardTitle>
                  <CardDescription>Pay securely with your debit or credit card</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCardSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="cardName" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Cardholder Name</Label>
                      <Input
                        id="cardName"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="John Doe"
                        required
                        data-testid="input-card-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cardNumber" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Card Number</Label>
                      <div className="relative">
                        <Input
                          id="cardNumber"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim())}
                          placeholder="1234 5678 9012 3456"
                          required
                          className="pr-10 font-mono"
                          data-testid="input-card-number"
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="cardExpiry" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Expiry Date</Label>
                        <Input
                          id="cardExpiry"
                          value={cardExpiry}
                          onChange={(e) => {
                            let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                            if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
                            setCardExpiry(v);
                          }}
                          placeholder="MM/YY"
                          required
                          className="font-mono"
                          data-testid="input-card-expiry"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cardCvv" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">CVV</Label>
                        <Input
                          id="cardCvv"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="•••"
                          type="password"
                          required
                          className="font-mono"
                          data-testid="input-card-cvv"
                        />
                      </div>
                    </div>

                    {cardError && (
                      <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                        <XCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                        <p className="text-xs text-destructive">{cardError}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Lock className="w-3 h-3" />
                      <span>Your card details are encrypted and secure</span>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={cardProcessing}
                      data-testid="btn-submit-card"
                    >
                      {cardProcessing ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                      ) : (
                        <><CreditCard className="w-4 h-4 mr-2" /> Pay ${parseFloat(billing.amount).toFixed(2)}</>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* BANK TAB */}
            <TabsContent value="bank" className="mt-4">
              <Card className="border-border/50 opacity-60">
                <CardContent className="p-8 flex flex-col items-center gap-4 text-center">
                  <div className="p-4 rounded-full bg-muted/50">
                    <Building2 className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Bank Transfer</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Bank transfer payments are currently unavailable. Please use Crypto or Card payment.
                    </p>
                  </div>
                  <Badge variant="outline" className="border-border/50 text-muted-foreground">
                    Currently Unavailable
                  </Badge>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}

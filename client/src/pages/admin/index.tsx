import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Users, DollarSign, TrendingUp, Bot, Shield, Activity,
  CheckCircle2, XCircle, Clock, Send, MessageSquare, Plus,
  BarChart3, Settings, Eye, Ban, Loader2, ExternalLink,
  Wallet as WalletIcon, Upload, QrCode, Trash2, Image as ImageIcon,
  Receipt, CreditCard, Bell,
} from "lucide-react";
import { useWsEvent } from "@/hooks/use-websocket";

function StatCard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: any; color: string }) {
  return (
    <Card className="border-border/50 bg-card/50">
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">{title}</p>
          <p className="text-2xl font-display font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function UsersTab() {
  const { data: users = [], isLoading } = useQuery({ queryKey: ["/api/admin/users"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [kycUser, setKycUser] = useState<any | null>(null);

  const updateUser = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/users/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User updated" });
      setKycUser(null);
    },
  });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <Card className="border-border/50 bg-card/50">
      <CardHeader>
        <CardTitle className="text-lg">All Users ({(users as any[]).length})</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>KYC</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(users as any[]).map((u: any) => (
                <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                  <TableCell className="font-bold">{u.firstName} {u.lastName}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.role === "admin" ? "default" : "secondary"} className="text-[10px] uppercase">
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-[10px] uppercase ${
                        u.kycStatus === "approved" ? "border-success/30 text-success bg-success/10" :
                        u.kycStatus === "pending" ? "border-warning/30 text-warning bg-warning/10" :
                        "border-border/50"
                      }`}
                    >
                      {u.kycStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {u.isActive ? (
                      <span className="text-success text-xs font-bold flex items-center gap-1"><Activity className="w-3 h-3" /> Active</span>
                    ) : (
                      <span className="text-destructive text-xs font-bold flex items-center gap-1"><Ban className="w-3 h-3" /> Disabled</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => setKycUser(u)}
                      data-testid={`btn-view-kyc-${u.id}`}
                    >
                      <Eye className="w-3 h-3 mr-1" /> View KYC
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => updateUser.mutate({ id: u.id, data: { isActive: !u.isActive } })}
                      data-testid={`btn-toggle-user-${u.id}`}
                    >
                      {u.isActive ? <Ban className="w-3 h-3 mr-1" /> : <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {u.isActive ? "Disable" : "Enable"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={!!kycUser} onOpenChange={(o) => { if (!o) setKycUser(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> KYC Details — {kycUser?.firstName} {kycUser?.lastName}
            </DialogTitle>
          </DialogHeader>
          {kycUser && (
            <div className="space-y-5">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border/40 bg-muted/30">
                <div className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Status</div>
                <Badge
                  variant="outline"
                  className={`text-xs uppercase ${
                    kycUser.kycStatus === "approved" ? "border-success/30 text-success bg-success/10" :
                    kycUser.kycStatus === "pending" ? "border-warning/30 text-warning bg-warning/10" :
                    kycUser.kycStatus === "declined" ? "border-destructive/30 text-destructive bg-destructive/10" :
                    "border-border/50"
                  }`}
                  data-testid="text-kyc-status"
                >
                  {kycUser.kycStatus}
                </Badge>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Personal Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Full Name</div>
                    <div className="text-sm font-medium mt-1" data-testid="text-kyc-name">{kycUser.firstName} {kycUser.lastName}</div>
                  </div>
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Email</div>
                    <div className="text-sm font-medium mt-1 break-all" data-testid="text-kyc-email">{kycUser.email}</div>
                  </div>
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Phone</div>
                    <div className="text-sm font-medium mt-1" data-testid="text-kyc-phone">{kycUser.phone || "—"}</div>
                  </div>
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Country</div>
                    <div className="text-sm font-medium mt-1" data-testid="text-kyc-country">{kycUser.country || "—"}</div>
                  </div>
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50 sm:col-span-2">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Address</div>
                    <div className="text-sm font-medium mt-1" data-testid="text-kyc-address">{kycUser.address || "—"}</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Financial Profile</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Employment Status</div>
                    <div className="text-sm font-medium mt-1" data-testid="text-kyc-employment">{kycUser.employmentStatus || "—"}</div>
                  </div>
                  <div className="p-3 rounded-lg border border-border/40 bg-background/50">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Monthly Income</div>
                    <div className="text-sm font-medium mt-1" data-testid="text-kyc-income">{kycUser.monthlyIncome || "—"}</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">ID Document</h4>
                {kycUser.kycDocumentUrl ? (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-border/40 bg-background/50 p-3 overflow-hidden">
                      {/\.(pdf)$/i.test(kycUser.kycDocumentUrl) ? (
                        <div className="flex items-center justify-between">
                          <div className="text-sm">PDF Document Submitted</div>
                          <a href={kycUser.kycDocumentUrl} target="_blank" rel="noreferrer">
                            <Button size="sm" variant="outline" data-testid="btn-open-kyc-doc">
                              <ExternalLink className="w-3 h-3 mr-1" /> Open PDF
                            </Button>
                          </a>
                        </div>
                      ) : (
                        <a href={kycUser.kycDocumentUrl} target="_blank" rel="noreferrer" className="block">
                          <img
                            src={kycUser.kycDocumentUrl}
                            alt="KYC document"
                            className="max-h-80 w-full object-contain rounded border border-border/30 bg-white"
                            data-testid="img-kyc-document"
                          />
                          <div className="text-xs text-muted-foreground text-center mt-2">Click to open in new tab</div>
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg border border-dashed border-border/50 text-center text-sm text-muted-foreground">
                    No KYC document submitted by this user yet.
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-2">
            {kycUser?.kycStatus !== "approved" && (
              <Button
                variant="outline"
                className="border-success/30 text-success hover:bg-success/10"
                onClick={() => updateUser.mutate({ id: kycUser.id, data: { kycStatus: "approved" } })}
                disabled={updateUser.isPending}
                data-testid="btn-dialog-approve-kyc"
              >
                <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
              </Button>
            )}
            {kycUser?.kycStatus !== "declined" && (
              <Button
                variant="outline"
                className="border-destructive/30 text-destructive hover:bg-destructive/10"
                onClick={() => updateUser.mutate({ id: kycUser.id, data: { kycStatus: "declined" } })}
                disabled={updateUser.isPending}
                data-testid="btn-dialog-decline-kyc"
              >
                <XCircle className="w-4 h-4 mr-1" /> Decline
              </Button>
            )}
            <Button variant="ghost" onClick={() => setKycUser(null)} data-testid="btn-dialog-close-kyc">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function TransactionsTab() {
  const { data: transactions = [], isLoading } = useQuery({ queryKey: ["/api/admin/transactions"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateTx = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await apiRequest("PATCH", `/api/admin/transactions/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/transactions"] });
      toast({ title: "Transaction updated" });
    },
  });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  const pending = (transactions as any[]).filter((t: any) => t.status === "pending");
  const completed = (transactions as any[]).filter((t: any) => t.status !== "pending");

  return (
    <div className="space-y-6">
      {pending.length > 0 && (
        <Card className="border-warning/20 bg-warning/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-warning" /> Pending Approvals ({pending.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pending.map((tx: any) => (
                    <TableRow key={tx.id} data-testid={`row-tx-${tx.id}`}>
                      <TableCell className="font-mono text-xs">#{tx.id}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{typeof tx.userId === 'string' ? tx.userId.slice(0, 8) + '...' : tx.userId}</TableCell>
                      <TableCell>
                        <Badge variant={tx.type === "deposit" ? "default" : "destructive"} className="text-[10px] uppercase">
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-bold">${parseFloat(tx.amount).toLocaleString()}</TableCell>
                      <TableCell className="text-xs uppercase text-muted-foreground">{tx.method || tx.balanceType}</TableCell>
                      <TableCell className="max-w-[200px]">
                        <div className="space-y-1">
                          {tx.transactionHash && (
                            <div className="text-[10px] text-muted-foreground font-mono truncate" title={tx.transactionHash}>
                              TXID: {tx.transactionHash.slice(0, 16)}...
                            </div>
                          )}
                          {tx.walletAddress && (
                            <div className="text-[10px] text-muted-foreground font-mono truncate" title={tx.walletAddress}>
                              Addr: {tx.walletAddress.slice(0, 16)}...
                            </div>
                          )}
                          {tx.proofImageUrl && (
                            <a
                              href={tx.proofImageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-primary hover:underline flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> View Proof
                            </a>
                          )}
                          {!tx.transactionHash && !tx.walletAddress && !tx.proofImageUrl && (
                            <span className="text-[10px] text-muted-foreground italic">No details</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleString()}</TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-success hover:bg-success/90 text-white"
                          onClick={() => updateTx.mutate({ id: tx.id, status: "approved" })}
                          data-testid={`btn-approve-tx-${tx.id}`}
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
                          onClick={() => updateTx.mutate({ id: tx.id, status: "rejected" })}
                          data-testid={`btn-reject-tx-${tx.id}`}
                        >
                          <XCircle className="w-3 h-3 mr-1" /> Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg">All Transactions ({(transactions as any[]).length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(transactions as any[]).map((tx: any) => (
                  <TableRow key={tx.id}>
                    <TableCell className="font-mono text-xs">#{tx.id}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{tx.userId.slice(0, 8)}...</TableCell>
                    <TableCell>
                      <Badge variant={tx.type === "deposit" ? "default" : "destructive"} className="text-[10px] uppercase">
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-bold">${parseFloat(tx.amount).toLocaleString()}</TableCell>
                    <TableCell className="text-xs uppercase text-muted-foreground">{tx.balanceType}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] uppercase ${
                          tx.status === "approved" ? "border-success/30 text-success bg-success/10" :
                          tx.status === "rejected" ? "border-destructive/30 text-destructive bg-destructive/10" :
                          "border-warning/30 text-warning bg-warning/10"
                        }`}
                      >
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
                {(transactions as any[]).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">No transactions yet</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PositionsTab() {
  const { data: positions = [], isLoading } = useQuery({ queryKey: ["/api/admin/positions"] });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <Card className="border-border/50 bg-card/50">
      <CardHeader>
        <CardTitle className="text-lg">Open Positions ({(positions as any[]).length})</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>User ID</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Side</TableHead>
                <TableHead>Lots</TableHead>
                <TableHead>Entry</TableHead>
                <TableHead>Current</TableHead>
                <TableHead>PnL</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Opened</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(positions as any[]).map((p: any) => {
                const pnl = parseFloat(p.pnl || "0");
                return (
                  <TableRow key={p.id} data-testid={`row-pos-${p.id}`}>
                    <TableCell className="font-mono text-xs">#{p.id}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{p.userId.slice(0, 8)}...</TableCell>
                    <TableCell className="font-bold">{p.symbol}</TableCell>
                    <TableCell>
                      <Badge variant={p.side === "buy" ? "default" : "destructive"} className="text-[10px] uppercase">
                        {p.side}
                      </Badge>
                    </TableCell>
                    <TableCell>{parseFloat(p.lotSize)}</TableCell>
                    <TableCell className="font-mono text-xs">{parseFloat(p.entryPrice).toFixed(5)}</TableCell>
                    <TableCell className="font-mono text-xs">{parseFloat(p.currentPrice).toFixed(5)}</TableCell>
                    <TableCell className={`font-bold ${pnl >= 0 ? "text-success" : "text-destructive"}`}>
                      {pnl >= 0 ? "+" : ""}{pnl.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-xs uppercase text-muted-foreground">{p.accountType}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(p.openedAt).toLocaleString()}</TableCell>
                  </TableRow>
                );
              })}
              {(positions as any[]).length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-muted-foreground py-8">No open positions</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function CopyTradersTab() {
  const { data: traders = [], isLoading } = useQuery({ queryKey: ["/api/copy-trading/traders"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [tradeDialog, setTradeDialog] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", description: "", riskLevel: "medium", totalReturn: "0", winRate: "0", avatar: "" });
  const [tradeForm, setTradeForm] = useState({ symbol: "EURUSD", side: "buy", pnlType: "profit", pnlAmount: "" });
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  // Inline copier-count editor state: { [traderId]: inputValue }
  const [copierInputs, setCopierInputs] = useState<Record<number, string>>({});

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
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
      setForm((f) => ({ ...f, avatar: data.url }));
      toast({ title: "Avatar Uploaded" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const createTrader = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/copy-traders", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/traders"] });
      toast({ title: "Trader created" });
      setShowCreate(false);
      setForm({ name: "", description: "", riskLevel: "medium", totalReturn: "0", winRate: "0", avatar: "" });
    },
  });

  const executeTrade = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/copy-trading/trade", data);
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ title: "Copy trades executed", description: data.message });
      setTradeDialog(null);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateTrader = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/copy-traders/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/copy-trading/traders"] });
      toast({ title: "Trader updated" });
    },
  });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button data-testid="btn-add-trader"><Plus className="w-4 h-4 mr-2" /> Add Trader</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Copy Trader</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Profile Picture (optional)</label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-border/40 bg-muted/30 flex items-center justify-center flex-shrink-0">
                    {form.avatar ? (
                      <img src={form.avatar} alt="avatar" className="w-full h-full object-cover" data-testid="img-trader-avatar-preview" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <label className="flex-1 cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} data-testid="input-trader-avatar-upload" />
                    <div className="flex items-center justify-center gap-2 h-10 rounded-md border border-border/40 bg-background hover:bg-accent/10 transition-colors px-4 text-xs">
                      {isUploadingAvatar ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                      ) : form.avatar ? (
                        <><CheckCircle2 className="w-4 h-4 text-success" /> Replace photo</>
                      ) : (
                        <><Upload className="w-4 h-4" /> Upload photo</>
                      )}
                    </div>
                  </label>
                </div>
                <Input placeholder="Or paste an image URL" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} className="text-xs mt-1" data-testid="input-trader-avatar-url" />
              </div>
              <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="input-trader-name" />
              <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="input-trader-desc" />
              <Select value={form.riskLevel} onValueChange={(v) => setForm({ ...form, riskLevel: v })}>
                <SelectTrigger data-testid="select-trader-risk"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Total Return %" value={form.totalReturn} onChange={(e) => setForm({ ...form, totalReturn: e.target.value })} data-testid="input-trader-return" />
                <Input type="number" placeholder="Win Rate %" value={form.winRate} onChange={(e) => setForm({ ...form, winRate: e.target.value })} data-testid="input-trader-winrate" />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={() => createTrader.mutate({ ...form, avatar: form.avatar.trim() || null })}
                disabled={!form.name || createTrader.isPending}
                data-testid="btn-save-trader"
              >
                {createTrader.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Return</TableHead>
                  <TableHead>Win Rate</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Copiers</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(traders as any[]).map((t: any) => (
                  <TableRow key={t.id} data-testid={`row-trader-${t.id}`}>
                    <TableCell className="font-mono text-xs">#{t.id}</TableCell>
                    <TableCell className="font-bold">{t.name}</TableCell>
                    <TableCell className="text-success font-bold">+{parseFloat(t.totalReturn || "0").toFixed(1)}%</TableCell>
                    <TableCell>{parseFloat(t.winRate || "0").toFixed(1)}%</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase">{t.riskLevel}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 min-w-[130px]">
                        <Input
                          type="number"
                          min={0}
                          className="h-7 w-20 text-xs px-2"
                          value={copierInputs[t.id] ?? String(t.totalCopiers)}
                          onChange={(e) => setCopierInputs((prev) => ({ ...prev, [t.id]: e.target.value }))}
                          data-testid={`input-copiers-${t.id}`}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs px-2"
                          onClick={() => {
                            const val = parseInt(copierInputs[t.id] ?? String(t.totalCopiers), 10);
                            if (!isNaN(val) && val >= 0) {
                              updateTrader.mutate({ id: t.id, data: { totalCopiers: val } });
                            }
                          }}
                          data-testid={`btn-set-copiers-${t.id}`}
                        >
                          Set
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      {t.isActive ? (
                        <Badge className="bg-success/20 text-success border-success/30 text-[10px]">Active</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Disabled</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Dialog open={tradeDialog === t.id} onOpenChange={(open) => setTradeDialog(open ? t.id : null)}>
                        <DialogTrigger asChild>
                          <Button size="sm" className="h-7 text-xs" data-testid={`btn-trade-trader-${t.id}`}>
                            <TrendingUp className="w-3 h-3 mr-1" /> Execute Trade
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Trade for {t.name}</DialogTitle>
                            <p className="text-sm text-muted-foreground pt-1">PnL will be distributed proportionally to all users copying this trader and their balances updated instantly.</p>
                          </DialogHeader>
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <label className="text-xs font-bold uppercase text-muted-foreground">Market Pair</label>
                              <Input placeholder="e.g. EURUSD, BTCUSD" value={tradeForm.symbol} onChange={(e) => setTradeForm({ ...tradeForm, symbol: e.target.value.toUpperCase() })} data-testid="input-copy-symbol" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-muted-foreground">Direction</label>
                                <Select value={tradeForm.side} onValueChange={(v) => setTradeForm({ ...tradeForm, side: v })}>
                                  <SelectTrigger data-testid="select-copy-side"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="buy">Buy</SelectItem>
                                    <SelectItem value="sell">Sell</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-muted-foreground">Result</label>
                                <Select value={tradeForm.pnlType} onValueChange={(v) => setTradeForm({ ...tradeForm, pnlType: v })}>
                                  <SelectTrigger data-testid="select-copy-pnltype"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="profit">Profit</SelectItem>
                                    <SelectItem value="loss">Loss</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold uppercase text-muted-foreground">Total PnL Amount (USD)</label>
                              <Input type="number" step="0.01" min="0.01" placeholder="e.g. 250.00" value={tradeForm.pnlAmount} onChange={(e) => setTradeForm({ ...tradeForm, pnlAmount: e.target.value })} data-testid="input-copy-pnl" />
                              <p className="text-xs text-muted-foreground">This amount is split proportionally across all active subscribers.</p>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setTradeDialog(null)}>Cancel</Button>
                            <Button
                              onClick={() => executeTrade.mutate({ traderId: t.id, ...tradeForm, pnlAmount: parseFloat(tradeForm.pnlAmount) })}
                              disabled={executeTrade.isPending || !tradeForm.symbol || !tradeForm.pnlAmount}
                              data-testid="btn-exec-copy-trade"
                            >
                              {executeTrade.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Apply Trade
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => updateTrader.mutate({ id: t.id, data: { isActive: !t.isActive } })}
                        data-testid={`btn-toggle-trader-${t.id}`}
                      >
                        {t.isActive ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AiBotsTab() {
  const { data: bots = [], isLoading } = useQuery({ queryKey: ["/api/ai-bots"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [tradeDialog, setTradeDialog] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", description: "", strategy: "", riskLevel: "medium", totalReturn: "0", accuracy: "0" });
  const [tradeForm, setTradeForm] = useState({ symbol: "EURUSD", side: "buy", pnlType: "profit", pnlAmount: "" });
  // Inline subscriber-count editor state: { [botId]: inputValue }
  const [subscriberInputs, setSubscriberInputs] = useState<Record<number, string>>({});

  const createBot = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/ai-bots", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-bots"] });
      toast({ title: "Bot created" });
      setShowCreate(false);
      setForm({ name: "", description: "", strategy: "", riskLevel: "medium", totalReturn: "0", accuracy: "0" });
    },
  });

  const executeTrade = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/ai-bots/trade", data);
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ title: "Bot trades executed", description: data.message });
      setTradeDialog(null);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateBot = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/ai-bots/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-bots"] });
      toast({ title: "Bot updated" });
    },
  });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button data-testid="btn-add-bot"><Plus className="w-4 h-4 mr-2" /> Add Bot</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create AI Bot</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="input-bot-name" />
              <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="input-bot-desc" />
              <Input placeholder="Strategy" value={form.strategy} onChange={(e) => setForm({ ...form, strategy: e.target.value })} data-testid="input-bot-strategy" />
              <Select value={form.riskLevel} onValueChange={(v) => setForm({ ...form, riskLevel: v })}>
                <SelectTrigger data-testid="select-bot-risk"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Total Return %" value={form.totalReturn} onChange={(e) => setForm({ ...form, totalReturn: e.target.value })} data-testid="input-bot-return" />
                <Input type="number" placeholder="Accuracy %" value={form.accuracy} onChange={(e) => setForm({ ...form, accuracy: e.target.value })} data-testid="input-bot-accuracy" />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => createBot.mutate(form)} disabled={!form.name || createBot.isPending} data-testid="btn-save-bot">
                {createBot.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Return</TableHead>
                  <TableHead>Accuracy</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Subscribers</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(bots as any[]).map((b: any) => (
                  <TableRow key={b.id} data-testid={`row-bot-${b.id}`}>
                    <TableCell className="font-mono text-xs">#{b.id}</TableCell>
                    <TableCell className="font-bold">{b.name}</TableCell>
                    <TableCell className="text-success font-bold">+{parseFloat(b.totalReturn || "0").toFixed(1)}%</TableCell>
                    <TableCell>{parseFloat(b.accuracy || "0").toFixed(1)}%</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase">{b.riskLevel}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 min-w-[130px]">
                        <Input
                          type="number"
                          min={0}
                          className="h-7 w-20 text-xs px-2"
                          value={subscriberInputs[b.id] ?? String(b.totalSubscribers ?? 0)}
                          onChange={(e) => setSubscriberInputs((prev) => ({ ...prev, [b.id]: e.target.value }))}
                          data-testid={`input-subscribers-${b.id}`}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs px-2"
                          onClick={() => {
                            const val = parseInt(subscriberInputs[b.id] ?? String(b.totalSubscribers ?? 0), 10);
                            if (!isNaN(val) && val >= 0) {
                              updateBot.mutate({ id: b.id, data: { totalSubscribers: val } });
                            }
                          }}
                          data-testid={`btn-set-subscribers-${b.id}`}
                        >
                          Set
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      {b.isActive ? (
                        <Badge className="bg-success/20 text-success border-success/30 text-[10px]">Active</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Disabled</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Dialog open={tradeDialog === b.id} onOpenChange={(open) => setTradeDialog(open ? b.id : null)}>
                        <DialogTrigger asChild>
                          <Button size="sm" className="h-7 text-xs" data-testid={`btn-trade-bot-${b.id}`}>
                            <Bot className="w-3 h-3 mr-1" /> Execute Trade
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Trade for {b.name}</DialogTitle>
                            <p className="text-sm text-muted-foreground pt-1">PnL will be distributed proportionally to all users running this bot and their balances updated instantly.</p>
                          </DialogHeader>
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <label className="text-xs font-bold uppercase text-muted-foreground">Market Pair</label>
                              <Input placeholder="e.g. EURUSD, BTCUSD" value={tradeForm.symbol} onChange={(e) => setTradeForm({ ...tradeForm, symbol: e.target.value.toUpperCase() })} data-testid="input-bot-trade-symbol" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-muted-foreground">Direction</label>
                                <Select value={tradeForm.side} onValueChange={(v) => setTradeForm({ ...tradeForm, side: v })}>
                                  <SelectTrigger data-testid="select-bot-trade-side"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="buy">Buy</SelectItem>
                                    <SelectItem value="sell">Sell</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-muted-foreground">Result</label>
                                <Select value={tradeForm.pnlType} onValueChange={(v) => setTradeForm({ ...tradeForm, pnlType: v })}>
                                  <SelectTrigger data-testid="select-bot-trade-pnltype"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="profit">Profit</SelectItem>
                                    <SelectItem value="loss">Loss</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold uppercase text-muted-foreground">Total PnL Amount (USD)</label>
                              <Input type="number" step="0.01" min="0.01" placeholder="e.g. 250.00" value={tradeForm.pnlAmount} onChange={(e) => setTradeForm({ ...tradeForm, pnlAmount: e.target.value })} data-testid="input-bot-trade-pnl" />
                              <p className="text-xs text-muted-foreground">This amount is split proportionally across all active subscribers.</p>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setTradeDialog(null)}>Cancel</Button>
                            <Button
                              onClick={() => executeTrade.mutate({ botId: b.id, ...tradeForm, pnlAmount: parseFloat(tradeForm.pnlAmount) })}
                              disabled={executeTrade.isPending || !tradeForm.symbol || !tradeForm.pnlAmount}
                              data-testid="btn-exec-bot-trade"
                            >
                              {executeTrade.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Apply Trade
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => updateBot.mutate({ id: b.id, data: { isActive: !b.isActive } })}
                        data-testid={`btn-toggle-bot-${b.id}`}
                      >
                        {b.isActive ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function InstrumentsTab() {
  const { data: instruments = [], isLoading } = useQuery({ queryKey: ["/api/instruments"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ symbol: "", name: "", type: "forex", contractSize: "100000", pipSize: "0.0001", minLot: "0.01", maxLot: "100" });

  const createInstrument = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/instruments", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instruments"] });
      toast({ title: "Instrument created" });
      setShowCreate(false);
      setForm({ symbol: "", name: "", type: "forex", contractSize: "100000", pipSize: "0.0001", minLot: "0.01", maxLot: "100" });
    },
  });

  const updateInstrument = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/instruments/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instruments"] });
      toast({ title: "Instrument updated" });
    },
  });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button data-testid="btn-add-instrument"><Plus className="w-4 h-4 mr-2" /> Add Instrument</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Instrument</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Symbol (e.g. EURUSD)" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} data-testid="input-inst-symbol" />
              <Input placeholder="Name (e.g. EUR/USD)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="input-inst-name" />
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger data-testid="select-inst-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="forex">Forex</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="stocks">Stocks</SelectItem>
                  <SelectItem value="indices">Indices</SelectItem>
                  <SelectItem value="commodity">Commodity</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Contract Size" value={form.contractSize} onChange={(e) => setForm({ ...form, contractSize: e.target.value })} data-testid="input-inst-contract" />
                <Input placeholder="Pip Size" value={form.pipSize} onChange={(e) => setForm({ ...form, pipSize: e.target.value })} data-testid="input-inst-pip" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Min Lot" value={form.minLot} onChange={(e) => setForm({ ...form, minLot: e.target.value })} data-testid="input-inst-minlot" />
                <Input placeholder="Max Lot" value={form.maxLot} onChange={(e) => setForm({ ...form, maxLot: e.target.value })} data-testid="input-inst-maxlot" />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => createInstrument.mutate(form)} disabled={!form.symbol || !form.name || createInstrument.isPending} data-testid="btn-save-inst">
                {createInstrument.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Contract</TableHead>
                  <TableHead>Pip Size</TableHead>
                  <TableHead>Lot Range</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(instruments as any[]).map((inst: any) => (
                  <TableRow key={inst.id} data-testid={`row-inst-${inst.id}`}>
                    <TableCell className="font-mono text-xs">#{inst.id}</TableCell>
                    <TableCell className="font-bold">{inst.symbol}</TableCell>
                    <TableCell>{inst.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase">{inst.type}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{parseFloat(inst.contractSize || "0").toLocaleString()}</TableCell>
                    <TableCell className="font-mono text-xs">{inst.pipSize}</TableCell>
                    <TableCell className="text-xs">{inst.minLot} - {inst.maxLot}</TableCell>
                    <TableCell>
                      {inst.isActive ? (
                        <Badge className="bg-success/20 text-success border-success/30 text-[10px]">Active</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Disabled</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => updateInstrument.mutate({ id: inst.id, data: { isActive: !inst.isActive } })}
                        data-testid={`btn-toggle-inst-${inst.id}`}
                      >
                        {inst.isActive ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationsTab() {
  const { data: users = [] } = useQuery({ queryKey: ["/api/admin/users"] });
  const { data: notifications = [], isLoading } = useQuery({ queryKey: ["/api/admin/notifications"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState({ userId: "", title: "", message: "", type: "info" });

  const sendNotif = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await apiRequest("POST", "/api/admin/notifications", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      setForm({ userId: "", title: "", message: "", type: "info" });
      toast({ title: "Notification sent!" });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    },
  });

  return (
    <div className="grid md:grid-cols-[380px,1fr] gap-6">
      <Card className="border-border/50 bg-card/50 self-start">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" /> Send Notification
          </CardTitle>
          <CardDescription>Push a notification directly to a user in real-time.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-muted-foreground">User</label>
            <Select value={form.userId} onValueChange={(v) => setForm(f => ({ ...f, userId: v }))}>
              <SelectTrigger data-testid="select-notif-user"><SelectValue placeholder="Select user..." /></SelectTrigger>
              <SelectContent>
                {(users as any[]).filter((u: any) => u.role !== "admin").map((u: any) => (
                  <SelectItem key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-muted-foreground">Type</label>
            <Select value={form.type} onValueChange={(v) => setForm(f => ({ ...f, type: v }))}>
              <SelectTrigger data-testid="select-notif-type"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["info", "success", "warning", "billing", "trade", "bot"].map(t => (
                  <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-muted-foreground">Title</label>
            <Input
              placeholder="Notification title"
              value={form.title}
              onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
              data-testid="input-notif-title"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-muted-foreground">Message</label>
            <Textarea
              placeholder="Enter notification message..."
              rows={4}
              value={form.message}
              onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
              data-testid="input-notif-message"
            />
          </div>
          <Button
            className="w-full"
            onClick={() => sendNotif.mutate(form)}
            disabled={sendNotif.isPending || !form.userId || !form.title || !form.message}
            data-testid="button-send-notification"
          >
            {sendNotif.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
            Send Notification
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg">Recent Notifications ({(notifications as any[]).length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : (notifications as any[]).length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No notifications sent yet</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Read</TableHead>
                    <TableHead>Sent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(notifications as any[]).map((n: any) => (
                    <TableRow key={n.id} data-testid={`notif-row-${n.id}`}>
                      <TableCell className="text-xs font-mono">{n.userId.slice(0, 8)}...</TableCell>
                      <TableCell className="text-sm font-medium max-w-[180px] truncate">{n.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase">{n.type}</Badge>
                      </TableCell>
                      <TableCell>
                        {n.isRead
                          ? <CheckCircle2 className="w-4 h-4 text-success" />
                          : <Clock className="w-4 h-4 text-muted-foreground" />}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(n.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SupportTab() {
  const { data: tickets = [], isLoading } = useQuery({ queryKey: ["/api/admin/support/tickets"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedTicket, setSelectedTicket] = useState<number | null>(null);
  const [replyMsg, setReplyMsg] = useState("");

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/support/tickets/" + selectedTicket + "/messages"],
    enabled: !!selectedTicket,
  });

  const selectedTicketRef = useRef<number | null>(null);
  selectedTicketRef.current = selectedTicket;

  // Real-time: append incoming user messages
  useWsEvent("support_message_to_admin", (data) => {
    const key = "/api/support/tickets/" + data.ticketId + "/messages";
    queryClient.setQueryData(key, (old: any[]) =>
      old ? [...old, data.message] : [data.message]
    );
    queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
    if (selectedTicketRef.current !== data.ticketId) {
      toast({ title: `New message on Ticket #${data.ticketId}` });
    }
  });

  const sendReply = useMutation({
    mutationFn: async ({ ticketId, message }: { ticketId: number; message: string }) => {
      const res = await apiRequest("POST", `/api/admin/support/tickets/${ticketId}/messages`, { message });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets/" + selectedTicket + "/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
      setReplyMsg("");
      toast({ title: "Reply sent" });
    },
  });

  const updateTicket = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/support/tickets/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support/tickets"] });
      toast({ title: "Ticket updated" });
    },
  });

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="grid md:grid-cols-[1fr,1fr] gap-6">
      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg">Support Tickets ({(tickets as any[]).length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 max-h-[600px] overflow-y-auto">
          {(tickets as any[]).map((t: any) => (
            <div
              key={t.id}
              className={`p-4 border-b border-border/30 cursor-pointer hover:bg-accent/5 transition-colors ${selectedTicket === t.id ? "bg-primary/5 border-l-2 border-l-primary" : ""}`}
              onClick={() => setSelectedTicket(t.id)}
              data-testid={`ticket-${t.id}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm">#{t.id} - {t.subject}</span>
                <Badge
                  variant="outline"
                  className={`text-[10px] uppercase ${
                    t.status === "open" ? "border-warning/30 text-warning bg-warning/10" :
                    t.status === "in_progress" ? "border-primary/30 text-primary bg-primary/10" :
                    "border-success/30 text-success bg-success/10"
                  }`}
                >
                  {t.status}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">
                User: {t.userId.slice(0, 8)}... | {new Date(t.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
          {(tickets as any[]).length === 0 && (
            <div className="p-8 text-center text-muted-foreground">No support tickets</div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card/50 flex flex-col">
        {selectedTicket ? (
          <>
            <CardHeader className="border-b border-border/30 py-3 flex-row items-center justify-between">
              <CardTitle className="text-sm">Ticket #{selectedTicket}</CardTitle>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs border-success/30 text-success"
                  onClick={() => updateTicket.mutate({ id: selectedTicket, data: { status: "resolved" } })}
                  data-testid="btn-resolve-ticket"
                >
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Resolve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs border-destructive/30 text-destructive"
                  onClick={() => updateTicket.mutate({ id: selectedTicket, data: { status: "closed" } })}
                  data-testid="btn-close-ticket"
                >
                  <XCircle className="w-3 h-3 mr-1" /> Close
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[400px]">
              {(messages as any[]).map((m: any) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-2xl text-sm max-w-[85%] ${
                    m.isAdmin
                      ? "bg-primary text-primary-foreground ml-auto rounded-tr-none"
                      : "bg-muted/50 rounded-tl-none"
                  }`}
                >
                  <p>{m.message}</p>
                  <p className="text-[10px] opacity-60 mt-1">{new Date(m.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </CardContent>
            <div className="p-4 border-t border-border/30 flex gap-2">
              <Input
                placeholder="Type admin reply..."
                value={replyMsg}
                onChange={(e) => setReplyMsg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && replyMsg.trim()) {
                    sendReply.mutate({ ticketId: selectedTicket, message: replyMsg.trim() });
                  }
                }}
                data-testid="input-admin-reply"
              />
              <Button
                size="icon"
                onClick={() => {
                  if (replyMsg.trim()) sendReply.mutate({ ticketId: selectedTicket, message: replyMsg.trim() });
                }}
                disabled={!replyMsg.trim() || sendReply.isPending}
                data-testid="btn-send-reply"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          <CardContent className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center space-y-2">
              <MessageSquare className="w-10 h-10 mx-auto opacity-30" />
              <p>Select a ticket to view conversation</p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

function WalletsTab() {
  const { data: wallets = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/admin/deposit-wallets"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({
    symbol: "", name: "", network: "", address: "",
    iconUrl: "", qrCodeImageUrl: "", sortOrder: 0, isActive: true,
  });
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [isUploadingIcon, setIsUploadingIcon] = useState(false);

  const resetForm = () => setForm({
    symbol: "", name: "", network: "", address: "",
    iconUrl: "", qrCodeImageUrl: "", sortOrder: 0, isActive: true,
  });

  const openCreate = () => { setEditing(null); resetForm(); setShowCreate(true); };
  const openEdit = (w: any) => {
    setEditing(w);
    setForm({
      symbol: w.symbol || "",
      name: w.name || "",
      network: w.network || "",
      address: w.address || "",
      iconUrl: w.iconUrl || "",
      qrCodeImageUrl: w.qrCodeImageUrl || "",
      sortOrder: w.sortOrder ?? 0,
      isActive: !!w.isActive,
    });
    setShowCreate(true);
  };

  const uploadFile = async (file: File): Promise<string> => {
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
    return data.url as string;
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingQr(true);
    try {
      const url = await uploadFile(file);
      setForm((f: any) => ({ ...f, qrCodeImageUrl: url }));
      toast({ title: "QR Code Uploaded" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsUploadingQr(false);
    }
  };

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingIcon(true);
    try {
      const url = await uploadFile(file);
      setForm((f: any) => ({ ...f, iconUrl: url }));
      toast({ title: "Icon Uploaded" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsUploadingIcon(false);
    }
  };

  const createWallet = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/deposit-wallets", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/deposit-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deposit-wallets"] });
      toast({ title: "Wallet created" });
      setShowCreate(false);
      resetForm();
    },
    onError: (err: any) => toast({ variant: "destructive", title: "Failed", description: err.message }),
  });

  const updateWallet = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/deposit-wallets/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/deposit-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deposit-wallets"] });
      toast({ title: "Wallet updated" });
      setShowCreate(false);
      setEditing(null);
      resetForm();
    },
    onError: (err: any) => toast({ variant: "destructive", title: "Failed", description: err.message }),
  });

  const deleteWallet = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/deposit-wallets/${id}`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/deposit-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deposit-wallets"] });
      toast({ title: "Wallet deleted" });
    },
    onError: (err: any) => toast({ variant: "destructive", title: "Failed", description: err.message }),
  });

  const submit = () => {
    const payload = {
      symbol: form.symbol.trim().toUpperCase(),
      name: form.name.trim(),
      network: form.network.trim() || null,
      address: form.address.trim(),
      iconUrl: form.iconUrl.trim() || null,
      qrCodeImageUrl: form.qrCodeImageUrl.trim() || null,
      sortOrder: parseInt(form.sortOrder?.toString() || "0", 10) || 0,
      isActive: !!form.isActive,
    };
    if (editing) {
      updateWallet.mutate({ id: editing.id, data: payload });
    } else {
      createWallet.mutate(payload);
    }
  };

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg">Deposit Wallets</h3>
          <p className="text-xs text-muted-foreground">Crypto addresses & QR codes shown to users on the deposit page.</p>
        </div>
        <Dialog open={showCreate} onOpenChange={(o) => { setShowCreate(o); if (!o) { setEditing(null); resetForm(); } }}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} data-testid="btn-add-wallet"><Plus className="w-4 h-4 mr-2" /> Add Wallet</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Wallet" : "Create Wallet"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Symbol</label>
                  <Input placeholder="BTC" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} data-testid="input-wallet-symbol" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                  <Input placeholder="Bitcoin" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="input-wallet-name" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Network (optional)</label>
                <Input placeholder="TRC20, ERC20, BEP20, Mainnet..." value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })} data-testid="input-wallet-network" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Wallet Address</label>
                <Input placeholder="bc1q..." value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="font-mono text-xs" data-testid="input-wallet-address" />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Icon Image (optional)</label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleIconUpload} data-testid="input-wallet-icon-upload" />
                    <div className="flex items-center justify-center gap-2 h-10 rounded-md border border-border/40 bg-background hover:bg-accent/10 transition-colors px-4 text-xs">
                      {isUploadingIcon ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                      ) : form.iconUrl ? (
                        <><CheckCircle2 className="w-4 h-4 text-success" /> Replace icon</>
                      ) : (
                        <><Upload className="w-4 h-4" /> Upload icon</>
                      )}
                    </div>
                  </label>
                  {form.iconUrl && (
                    <div className="w-10 h-10 rounded-md bg-white border border-border/40 flex items-center justify-center overflow-hidden">
                      <img src={form.iconUrl} alt="icon" className="w-8 h-8 object-contain" />
                    </div>
                  )}
                </div>
                <Input placeholder="Or paste an image URL" value={form.iconUrl} onChange={(e) => setForm({ ...form, iconUrl: e.target.value })} className="text-xs mt-1" data-testid="input-wallet-icon-url" />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <QrCode className="w-3.5 h-3.5" /> Wallet QR Code
                </label>
                <p className="text-[10px] text-muted-foreground">Upload an image of the QR code that users will scan to deposit.</p>
                <div className="flex items-start gap-3 mt-2">
                  <label className="flex-1 cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleQrUpload} data-testid="input-wallet-qr-upload" />
                    <div className="flex items-center justify-center gap-2 h-10 rounded-md border border-border/40 bg-background hover:bg-accent/10 transition-colors px-4 text-xs">
                      {isUploadingQr ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                      ) : form.qrCodeImageUrl ? (
                        <><CheckCircle2 className="w-4 h-4 text-success" /> Replace QR code</>
                      ) : (
                        <><Upload className="w-4 h-4" /> Upload QR code image</>
                      )}
                    </div>
                  </label>
                  {form.qrCodeImageUrl && (
                    <div className="w-20 h-20 rounded-md bg-white border border-border/40 flex items-center justify-center overflow-hidden">
                      <img src={form.qrCodeImageUrl} alt="QR" className="w-full h-full object-contain" data-testid="img-wallet-qr-preview" />
                    </div>
                  )}
                </div>
                {form.qrCodeImageUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive text-[10px] h-7 mt-1"
                    onClick={() => setForm({ ...form, qrCodeImageUrl: "" })}
                    data-testid="btn-remove-qr"
                  >
                    Remove QR code
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Sort Order</label>
                  <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} data-testid="input-wallet-sort" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</label>
                  <Select value={form.isActive ? "true" : "false"} onValueChange={(v) => setForm({ ...form, isActive: v === "true" })}>
                    <SelectTrigger data-testid="select-wallet-status"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Disabled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={submit}
                disabled={!form.symbol || !form.name || !form.address || createWallet.isPending || updateWallet.isPending}
                data-testid="btn-save-wallet"
              >
                {(createWallet.isPending || updateWallet.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {editing ? "Save Changes" : "Create Wallet"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Network</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>QR</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wallets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      No deposit wallets yet. Click "Add Wallet" to create one.
                    </TableCell>
                  </TableRow>
                ) : wallets.map((w: any) => (
                  <TableRow key={w.id} data-testid={`row-wallet-${w.id}`}>
                    <TableCell className="font-bold">
                      <div className="flex items-center gap-2">
                        {w.iconUrl ? (
                          <img src={w.iconUrl} alt={w.symbol} className="w-6 h-6 object-contain" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-muted-foreground" />
                        )}
                        {w.symbol}
                      </div>
                    </TableCell>
                    <TableCell>{w.name}</TableCell>
                    <TableCell>
                      {w.network ? <Badge variant="outline" className="text-[10px]">{w.network}</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className="font-mono text-[10px] max-w-[200px] truncate" title={w.address}>{w.address}</TableCell>
                    <TableCell>
                      {w.qrCodeImageUrl ? (
                        <a href={w.qrCodeImageUrl} target="_blank" rel="noreferrer" className="inline-block">
                          <img src={w.qrCodeImageUrl} alt="QR" className="w-10 h-10 object-contain rounded border border-border/40 bg-white" data-testid={`img-row-qr-${w.id}`} />
                        </a>
                      ) : (
                        <span className="text-[10px] text-muted-foreground italic">No QR</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {w.isActive ? (
                        <Badge className="bg-success/20 text-success border-success/30 text-[10px]">Active</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Disabled</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => openEdit(w)} data-testid={`btn-edit-wallet-${w.id}`}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => updateWallet.mutate({ id: w.id, data: { isActive: !w.isActive } })}
                        data-testid={`btn-toggle-wallet-${w.id}`}
                      >
                        {w.isActive ? "Disable" : "Enable"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          if (confirm(`Delete ${w.symbol} wallet? This cannot be undone.`)) {
                            deleteWallet.mutate(w.id);
                          }
                        }}
                        data-testid={`btn-delete-wallet-${w.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function BillingTab() {
  const { data: users = [] } = useQuery<any[]>({ queryKey: ["/api/admin/users"] });
  const { data: billings = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/admin/billing"] });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [selectedUserId, setSelectedUserId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [rejectTarget, setRejectTarget] = useState<number | null>(null);

  const sendBillingMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/billing", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing"] });
      toast({ title: "Billing sent", description: "Invoice sent to user's notifications." });
      setSelectedUserId(""); setTitle(""); setDescription(""); setAmount("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const approveMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/admin/billing/${id}/approve`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing"] });
      toast({ title: "Payment approved", description: "User has been notified." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const res = await apiRequest("POST", `/api/admin/billing/${id}/reject`, { reason });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing"] });
      toast({ title: "Payment rejected", description: "User has been notified to resubmit." });
      setRejectTarget(null); setRejectReason("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleSend = () => {
    if (!selectedUserId) return toast({ title: "Select a user", variant: "destructive" });
    if (!title.trim()) return toast({ title: "Enter a billing title", variant: "destructive" });
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return toast({ title: "Enter a valid amount", variant: "destructive" });
    }
    sendBillingMutation.mutate({ userId: selectedUserId, title: title.trim(), description: description.trim() || undefined, amount });
  };

  const nonAdminUsers = (users as any[]).filter((u) => u.role !== "admin");

  return (
    <div className="space-y-6">
      {/* Create Billing */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary" /> Send Billing to User
          </CardTitle>
          <CardDescription>Create and send a custom invoice to any user. It will appear in their notifications with a payment button.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select User</label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger data-testid="select-billing-user">
                <SelectValue placeholder="Choose a user..." />
              </SelectTrigger>
              <SelectContent>
                {nonAdminUsers.map((u: any) => (
                  <SelectItem key={u.id} value={u.id} data-testid={`option-user-${u.id}`}>
                    {u.firstName} {u.lastName} — {u.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Billing Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tax Invoice, Platform Fee..."
                data-testid="input-billing-title"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-bold">$</span>
                <Input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="pl-7 font-mono"
                  data-testid="input-billing-amount"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description / Notes (optional)</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the reason for this billing, any relevant details..."
              className="min-h-[80px] resize-none"
              data-testid="input-billing-description"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={sendBillingMutation.isPending}
            className="w-full sm:w-auto"
            data-testid="btn-send-billing"
          >
            {sendBillingMutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</>
            ) : (
              <><Send className="w-4 h-4 mr-2" /> Send Billing</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span>Billing History ({(billings as any[]).length})</span>
            {(billings as any[]).filter((b: any) => b.status === "under_review").length > 0 && (
              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30 animate-pulse" variant="outline">
                {(billings as any[]).filter((b: any) => b.status === "under_review").length} Awaiting Review
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : (billings as any[]).length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Receipt className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No billings sent yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(billings as any[]).map((b: any) => (
                    <>
                      <TableRow key={b.id} data-testid={`row-billing-${b.id}`} className={b.status === "under_review" ? "bg-blue-500/5" : ""}>
                        <TableCell className="font-medium text-sm">
                          {b.user ? `${b.user.firstName} ${b.user.lastName}` : b.userId}
                          {b.user && <div className="text-xs text-muted-foreground">{b.user.email}</div>}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-sm">{b.title}</div>
                          {b.description && (
                            <div className="text-xs text-muted-foreground line-clamp-1">
                              {b.description.split("[Payment Submitted]")[0].trim()}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-mono font-bold text-sm">
                          ${parseFloat(b.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              b.status === "paid"
                                ? "border-success/30 text-success bg-success/10 text-[10px] uppercase"
                                : b.status === "under_review"
                                ? "border-blue-500/30 text-blue-400 bg-blue-500/10 text-[10px] uppercase"
                                : "border-warning/30 text-warning bg-warning/10 text-[10px] uppercase"
                            }
                          >
                            {b.status === "paid" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                            {b.status === "under_review" && <Clock className="w-3 h-3 mr-1" />}
                            {b.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                            {b.status === "under_review" ? "Under Review" : b.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {b.status === "under_review" && (
                            <div className="flex items-center gap-1.5">
                              <Button
                                size="sm"
                                className="h-7 px-2.5 text-xs bg-success hover:bg-success/90 text-white"
                                onClick={() => approveMutation.mutate(b.id)}
                                disabled={approveMutation.isPending}
                                data-testid={`btn-approve-billing-${b.id}`}
                              >
                                {approveMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3 mr-1" />}
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2.5 text-xs border-destructive/50 text-destructive hover:bg-destructive/10"
                                onClick={() => setRejectTarget(rejectTarget === b.id ? null : b.id)}
                                data-testid={`btn-reject-billing-${b.id}`}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                          {b.status === "paid" && (
                            <span className="text-xs text-muted-foreground">
                              {b.paidAt ? new Date(b.paidAt).toLocaleDateString() : "—"}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                      {rejectTarget === b.id && (
                        <TableRow key={`${b.id}-reject`} className="bg-destructive/5">
                          <TableCell colSpan={6} className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Input
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="Reason for rejection (optional)..."
                                className="flex-1 h-8 text-sm"
                                data-testid="input-reject-reason"
                              />
                              <Button
                                size="sm"
                                variant="destructive"
                                className="h-8 px-3 text-xs"
                                onClick={() => rejectMutation.mutate({ id: b.id, reason: rejectReason })}
                                disabled={rejectMutation.isPending}
                                data-testid="btn-confirm-reject"
                              >
                                {rejectMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Confirm Reject"}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-2 text-xs"
                                onClick={() => { setRejectTarget(null); setRejectReason(""); }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminPanel() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  const { data: users = [] } = useQuery({ queryKey: ["/api/admin/users"], enabled: user?.role === "admin" });
  const { data: transactions = [] } = useQuery({ queryKey: ["/api/admin/transactions"], enabled: user?.role === "admin" });
  const { data: positions = [] } = useQuery({ queryKey: ["/api/admin/positions"], enabled: user?.role === "admin" });
  const { data: tickets = [] } = useQuery({ queryKey: ["/api/admin/support/tickets"], enabled: user?.role === "admin" });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-96">
          <CardContent className="p-8 text-center space-y-4">
            <Shield className="w-12 h-12 mx-auto text-destructive" />
            <h2 className="text-xl font-bold">Access Denied</h2>
            <p className="text-muted-foreground text-sm">You must be an admin to access this panel.</p>
            <Button onClick={() => setLocation("/login")} data-testid="btn-admin-login">Go to Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingTxCount = (transactions as any[]).filter((t: any) => t.status === "pending").length;
  const openTicketCount = (tickets as any[]).filter((t: any) => t.status === "open" || t.status === "in_progress").length;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/50 bg-card/30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold">Alpha Markets Admin</h1>
              <p className="text-xs text-muted-foreground">Management Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pendingTxCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {pendingTxCount} pending approvals
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => setLocation("/platform/dashboard")} data-testid="btn-back-platform">
              Back to Platform
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={(users as any[]).length} icon={Users} color="bg-primary/10 text-primary" />
          <StatCard title="Pending Transactions" value={pendingTxCount} icon={DollarSign} color="bg-warning/10 text-warning" />
          <StatCard title="Open Positions" value={(positions as any[]).length} icon={TrendingUp} color="bg-success/10 text-success" />
          <StatCard title="Support Tickets" value={openTicketCount} icon={MessageSquare} color="bg-destructive/10 text-destructive" />
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="bg-card/50 border border-border/50 p-1 h-auto flex-wrap">
            <TabsTrigger value="users" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-users">
              <Users className="w-4 h-4" /> Users
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-transactions">
              <DollarSign className="w-4 h-4" /> Transactions
              {pendingTxCount > 0 && <Badge variant="destructive" className="text-[10px] ml-1 h-4 px-1">{pendingTxCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="positions" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-positions">
              <BarChart3 className="w-4 h-4" /> Positions
            </TabsTrigger>
            <TabsTrigger value="copy-traders" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-copy-traders">
              <TrendingUp className="w-4 h-4" /> Copy Traders
            </TabsTrigger>
            <TabsTrigger value="ai-bots" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-ai-bots">
              <Bot className="w-4 h-4" /> AI Bots
            </TabsTrigger>
            <TabsTrigger value="instruments" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-instruments">
              <Settings className="w-4 h-4" /> Instruments
            </TabsTrigger>
            <TabsTrigger value="wallets" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-wallets">
              <WalletIcon className="w-4 h-4" /> Wallets
            </TabsTrigger>
            <TabsTrigger value="billing" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-billing">
              <Receipt className="w-4 h-4" /> Billing
            </TabsTrigger>
            <TabsTrigger value="support" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-support">
              <MessageSquare className="w-4 h-4" /> Support
              {openTicketCount > 0 && <Badge variant="destructive" className="text-[10px] ml-1 h-4 px-1">{openTicketCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-notifications">
              <Bell className="w-4 h-4" /> Notifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="transactions"><TransactionsTab /></TabsContent>
          <TabsContent value="positions"><PositionsTab /></TabsContent>
          <TabsContent value="copy-traders"><CopyTradersTab /></TabsContent>
          <TabsContent value="ai-bots"><AiBotsTab /></TabsContent>
          <TabsContent value="instruments"><InstrumentsTab /></TabsContent>
          <TabsContent value="wallets"><WalletsTab /></TabsContent>
          <TabsContent value="billing"><BillingTab /></TabsContent>
          <TabsContent value="support"><SupportTab /></TabsContent>
          <TabsContent value="notifications"><NotificationsTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

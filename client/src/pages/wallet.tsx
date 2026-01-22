import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, RefreshCw, QrCode, ArrowUpRight, TrendingUp } from "lucide-react";
import { BALANCES, RECENT_TRANSACTIONS } from "@/lib/mock-data";

export default function WalletPage() {
  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-5xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Wallet & Finance</h1>
        <p className="text-muted-foreground text-sm">Manage your funds and account transfers</p>
      </div>

      {/* Accounts Section - Now First */}
      <div className="grid md:grid-cols-4 gap-4">
        {BALANCES.map(balance => (
          <Card key={balance.id} className="border-border/40 bg-card shadow-sm group relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-2 opacity-5 ${balance.color}`}>
              <balance.icon className="w-16 h-16 -mr-4 -mt-4 rotate-12" />
            </div>
            <CardHeader className="p-4 pb-0">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <balance.icon className={`w-3 h-3 ${balance.color}`} />
                {balance.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="text-xl font-display font-bold tracking-tight">
                ${balance.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr,400px] gap-8">
        {/* Deposit/Withdrawal Component */}
        <Card className="border-border/40 bg-card/50 h-fit">
          <CardHeader className="pb-4 border-b border-border/40">
            <CardTitle className="text-lg font-bold font-display">Financial Operations</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="deposit" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted/50 p-1">
                <TabsTrigger value="deposit" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs uppercase tracking-wider">Deposit</TabsTrigger>
                <TabsTrigger value="withdraw" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs uppercase tracking-wider">Withdraw</TabsTrigger>
                <TabsTrigger value="transfer" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs uppercase tracking-wider">Transfer</TabsTrigger>
              </TabsList>
              
              <TabsContent value="deposit" className="space-y-6 mt-0">
                <div className="p-6 bg-muted/30 rounded-2xl border border-border/40 flex flex-col items-center justify-center space-y-6 text-center">
                  <div className="bg-white p-3 rounded-2xl shadow-xl">
                    <QrCode className="w-32 h-32 text-black" />
                  </div>
                  <div className="space-y-3 w-full max-w-sm">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">USDT (TRC20) Address</Label>
                    <div className="flex gap-2">
                      <Input value="T9yD14Nj9...jK8z" readOnly className="font-mono text-sm h-12 bg-background border-border/40 text-center" />
                      <Button size="icon" variant="outline" className="h-12 w-12 border-border/40 hover:bg-primary hover:text-primary-foreground transition-colors"><Copy className="w-5 h-5" /></Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                    Only send USDT (TRC20). Min deposit $50.
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="withdraw" className="space-y-6 mt-0">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Amount (USD)</Label>
                    <Input type="number" placeholder="0.00" className="h-12 bg-background border-border/40 text-lg font-display" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Withdrawal Address</Label>
                    <Input placeholder="Enter your crypto address" className="h-12 bg-background border-border/40" />
                  </div>
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-14 rounded-xl text-lg shadow-lg shadow-primary/20">Request Withdrawal</Button>
                </div>
              </TabsContent>

              <TabsContent value="transfer" className="space-y-6 mt-0">
                <div className="grid grid-cols-[1fr,auto,1fr] items-end gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">From</Label>
                    <Select defaultValue="wallet">
                      <SelectTrigger className="h-12 bg-background border-border/40"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wallet">Main Wallet</SelectItem>
                        <SelectItem value="live">Live Trading</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pb-3.5 text-primary">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">To</Label>
                    <Select defaultValue="live">
                      <SelectTrigger className="h-12 bg-background border-border/40"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wallet">Main Wallet</SelectItem>
                        <SelectItem value="live">Live Trading</SelectItem>
                        <SelectItem value="copy">Copy Trading</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Amount</Label>
                  <Input type="number" placeholder="0.00" className="h-12 bg-background border-border/40 text-lg font-display" />
                </div>
                <Button className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold h-14 rounded-xl text-lg shadow-lg shadow-secondary/20">Transfer Funds</Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Transaction History - Now Last */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold font-display tracking-tight">Recent History</h2>
            <Button variant="link" className="text-primary text-xs font-bold uppercase tracking-wider p-0">Filter</Button>
          </div>

          <Card className="border-border/40 bg-card/50">
            <CardContent className="p-0">
              {RECENT_TRANSACTIONS.map((tx, i) => (
                <div key={tx.id} className={`flex items-center justify-between p-4 hover:bg-accent/5 transition-colors ${i !== RECENT_TRANSACTIONS.length - 1 ? 'border-b border-border/40' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-border/50 ${
                      tx.type === 'Deposit' ? 'bg-success/5 text-success' : 
                      tx.type === 'Withdrawal' ? 'bg-destructive/5 text-destructive' : 
                      'bg-primary/5 text-primary'
                    }`}>
                      {tx.type === 'Deposit' ? <ArrowUpRight className="w-5 h-5" /> : 
                       tx.type === 'Withdrawal' ? <ArrowUpRight className="w-5 h-5 rotate-90" /> :
                       <TrendingUp className="w-5 h-5" />}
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
                    <div className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                      {tx.status}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

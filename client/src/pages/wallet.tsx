import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, ArrowUpRight, ArrowDownLeft, RefreshCw, QrCode } from "lucide-react";
import { BALANCES } from "@/lib/mock-data";

export default function WalletPage() {
  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-display font-bold">Wallet & Finance</h1>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-white/5 bg-card/50">
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="deposit" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="deposit">Deposit</TabsTrigger>
                <TabsTrigger value="withdraw">Withdraw</TabsTrigger>
                <TabsTrigger value="transfer">Transfer</TabsTrigger>
              </TabsList>
              
              <TabsContent value="deposit" className="space-y-4">
                <div className="p-4 bg-muted/30 rounded-lg border border-white/5 flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="bg-white p-2 rounded-lg">
                    <QrCode className="w-32 h-32 text-black" />
                  </div>
                  <div className="space-y-2 w-full max-w-xs">
                    <Label className="text-xs text-muted-foreground">USDT (TRC20) Address</Label>
                    <div className="flex gap-2">
                      <Input value="T9yD14Nj9...jK8z" readOnly className="font-mono text-xs" />
                      <Button size="icon" variant="outline"><Copy className="w-4 h-4" /></Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Only send USDT (TRC20) to this address. Minimum deposit $50.</p>
                </div>
              </TabsContent>

              <TabsContent value="withdraw" className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Amount (USD)</Label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <Label>Withdrawal Address</Label>
                    <Input placeholder="Enter your crypto address" />
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground font-bold">Request Withdrawal</Button>
                </div>
              </TabsContent>

              <TabsContent value="transfer" className="space-y-4">
                <div className="grid grid-cols-[1fr,auto,1fr] items-end gap-2">
                  <div className="space-y-2">
                    <Label>From</Label>
                    <Select defaultValue="wallet">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wallet">Wallet</SelectItem>
                        <SelectItem value="live">Live Trading</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pb-2 text-muted-foreground">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div className="space-y-2">
                    <Label>To</Label>
                    <Select defaultValue="live">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wallet">Wallet</SelectItem>
                        <SelectItem value="live">Live Trading</SelectItem>
                        <SelectItem value="copy">Copy Trading</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input type="number" placeholder="0.00" />
                </div>
                <Button className="w-full">Transfer Funds</Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-white/5 bg-gradient-to-br from-blue-900/20 to-cyan-900/20">
            <CardContent className="p-6 text-center space-y-2">
               <div className="text-sm text-muted-foreground">Total Equity</div>
               <div className="text-3xl font-display font-bold">$18,531.55</div>
               <div className="text-xs text-success bg-success/10 py-1 px-3 rounded-full inline-block">
                 +5.2% this month
               </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground pl-1">Accounts</h3>
            {BALANCES.map(balance => (
              <div key={balance.id} className="bg-card/50 p-3 rounded-lg border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full bg-muted ${balance.color.replace('text-', 'text-opacity-100 bg-opacity-10 bg-')}`}>
                    <balance.icon className={`w-4 h-4 ${balance.color}`} />
                  </div>
                  <div className="text-sm font-medium">{balance.label}</div>
                </div>
                <div className="font-mono text-sm">${balance.amount.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

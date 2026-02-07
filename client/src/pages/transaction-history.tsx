import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, ArrowUpRight, TrendingUp, Search, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function TransactionHistory() {
  const { data: transactions = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/finance/transactions"] });

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold tracking-tight">Transaction History</h1>
          <p className="text-muted-foreground">View and manage all your financial activities</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <Card className="border-border/40 bg-card/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search transactions..." className="pl-10 h-10 border-border/40" data-testid="input-search-transactions" />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button variant="outline" size="sm" className="gap-2 border-border/40 flex-1 md:flex-none">
                <Filter className="w-4 h-4" /> Filter
              </Button>
              <select className="flex h-9 w-full md:w-40 rounded-md border border-border/40 bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                <option>All Types</option>
                <option>Deposits</option>
                <option>Withdrawals</option>
                <option>Trades</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border/40 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b border-border/40">
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-muted-foreground">Type</th>
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-muted-foreground">Transaction ID</th>
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-muted-foreground">Amount</th>
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-5 w-16" /></td>
                      </tr>
                    ))
                  ) : transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                        No transactions yet
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx: any) => {
                      const amount = parseFloat(tx.amount || "0");
                      const typeDisplay = tx.type?.charAt(0).toUpperCase() + tx.type?.slice(1);
                      const statusDisplay = tx.status?.charAt(0).toUpperCase() + tx.status?.slice(1);
                      const date = tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "N/A";
                      return (
                        <tr key={tx.id} className="hover:bg-accent/5 transition-colors" data-testid={`row-transaction-${tx.id}`}>
                          <td className="px-4 py-4 font-medium">{date}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg border border-border/50 ${
                                tx.type === 'deposit' ? 'bg-success/5 text-success' : 
                                tx.type === 'withdrawal' ? 'bg-destructive/5 text-destructive' : 
                                'bg-primary/5 text-primary'
                              }`}>
                                {tx.type === 'deposit' ? <Plus className="w-3 h-3" /> : 
                                 tx.type === 'withdrawal' ? <ArrowUpRight className="w-3 h-3" /> :
                                 <TrendingUp className="w-3 h-3" />}
                              </div>
                              <span className="font-bold">{typeDisplay}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-xs font-mono text-muted-foreground">
                            #TX{tx.id}
                          </td>
                          <td className={`px-4 py-4 font-bold ${amount > 0 ? 'text-success' : 'text-foreground'}`}>
                            {amount > 0 ? '+' : ''}{amount.toLocaleString()} USD
                          </td>
                          <td className="px-4 py-4">
                            <Badge variant={statusDisplay === 'Completed' ? 'default' : 'secondary'} className={`text-[10px] uppercase tracking-widest ${
                              statusDisplay === 'Completed' ? 'bg-success/20 text-success border-success/30 hover:bg-success/30' : ''
                            }`}>
                              {statusDisplay}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

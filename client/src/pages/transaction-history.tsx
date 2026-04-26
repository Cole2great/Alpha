import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Plus, ArrowUpRight, ArrowDownRight, Search, Filter, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const ALLOWED_TYPES = ["deposit", "withdrawal", "transfer_in", "transfer_out"] as const;

const TYPE_LABEL: Record<string, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  transfer_in: "Transfer In",
  transfer_out: "Transfer Out",
};

export default function TransactionHistory() {
  const { data: rawTx = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/finance/transactions"] });
  const [filterType, setFilterType] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const transactions = useMemo(() => {
    return (rawTx || [])
      .filter((tx: any) => ALLOWED_TYPES.includes(tx.type))
      .filter((tx: any) => filterType === "all" ? true : tx.type === filterType)
      .filter((tx: any) => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (tx.id?.toString().includes(q) ||
          tx.description?.toLowerCase().includes(q) ||
          TYPE_LABEL[tx.type]?.toLowerCase().includes(q));
      });
  }, [rawTx, filterType, searchTerm]);

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold tracking-tight">Transaction History</h1>
          <p className="text-muted-foreground">View deposits, withdrawals and internal transfers</p>
        </div>
        <Button variant="outline" className="gap-2" data-testid="btn-export-csv">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <Card className="border-border/40 bg-card/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                className="pl-10 h-10 border-border/40"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-transactions"
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button variant="outline" size="sm" className="gap-2 border-border/40 flex-1 md:flex-none" data-testid="btn-filter">
                <Filter className="w-4 h-4" /> Filter
              </Button>
              <select
                className="flex h-9 w-full md:w-44 rounded-md border border-border/40 bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                data-testid="select-tx-type"
              >
                <option value="all">All Types</option>
                <option value="deposit">Deposits</option>
                <option value="withdrawal">Withdrawals</option>
                <option value="transfer_in">Transfers In</option>
                <option value="transfer_out">Transfers Out</option>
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
                    <th className="px-4 py-3 text-right font-bold uppercase tracking-wider text-[10px] text-muted-foreground">Amount</th>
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
                        <td className="px-4 py-4"><Skeleton className="h-4 w-16 ml-auto" /></td>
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
                      const amount = Math.abs(parseFloat(tx.amount || "0"));
                      const isCredit = tx.type === "deposit" || tx.type === "transfer_in";
                      const statusDisplay = tx.status?.charAt(0).toUpperCase() + tx.status?.slice(1);
                      const date = tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "N/A";
                      const Icon = tx.type === "deposit" ? Plus
                        : tx.type === "withdrawal" ? ArrowUpRight
                        : tx.type === "transfer_in" ? ArrowDownRight
                        : RefreshCw;
                      return (
                        <tr key={tx.id} className="hover:bg-accent/5 transition-colors" data-testid={`row-transaction-${tx.id}`}>
                          <td className="px-4 py-4 font-medium">{date}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg border border-border/50 ${
                                isCredit ? 'bg-success/5 text-success' : 'bg-destructive/5 text-destructive'
                              }`}>
                                <Icon className="w-3 h-3" />
                              </div>
                              <span className="font-bold">{TYPE_LABEL[tx.type]}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-xs font-mono text-muted-foreground">
                            #TX{tx.id}
                          </td>
                          <td className={`px-4 py-4 text-right font-bold ${isCredit ? 'text-success' : 'text-destructive'}`}>
                            {isCredit ? '+' : '−'}{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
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

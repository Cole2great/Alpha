import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { History, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function TradingHistory() {
  const { data: trades = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/trading/history"] });

  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <History className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-display font-bold">Trading History</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Filter className="w-4 h-4 mr-2" /> Filter</Button>
          <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" /> Export</Button>
        </div>
      </div>

      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Symbol</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Lots</TableHead>
                <TableHead className="hidden md:table-cell">Open Price</TableHead>
                <TableHead className="hidden md:table-cell">Close Price</TableHead>
                <TableHead className="text-right">P&L (USD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : trades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No trading history yet
                  </TableCell>
                </TableRow>
              ) : (
                trades.map((trade: any) => {
                  const pnl = parseFloat(trade.pnl || "0");
                  const side = trade.side?.charAt(0).toUpperCase() + trade.side?.slice(1);
                  return (
                    <TableRow key={trade.id} className="cursor-pointer border-border/50" data-testid={`row-trade-${trade.id}`}>
                      <TableCell className="font-bold">{trade.symbol}</TableCell>
                      <TableCell>
                        <Badge variant={side === 'Buy' ? 'default' : 'destructive'} className="bg-opacity-10">
                          {side}
                        </Badge>
                      </TableCell>
                      <TableCell>{parseFloat(trade.lotSize || "0")}</TableCell>
                      <TableCell className="hidden md:table-cell font-mono text-xs">{parseFloat(trade.entryPrice || "0")}</TableCell>
                      <TableCell className="hidden md:table-cell font-mono text-xs">{parseFloat(trade.exitPrice || "0")}</TableCell>
                      <TableCell className={`text-right font-bold ${pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

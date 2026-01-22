import { TRADING_HISTORY } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { History, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TradingHistory() {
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
              {TRADING_HISTORY.map((trade) => (
                <TableRow key={trade.id} className="cursor-pointer border-border/50">
                  <TableCell className="font-bold">{trade.symbol}</TableCell>
                  <TableCell>
                    <Badge variant={trade.side === 'Buy' ? 'default' : 'destructive'} className="bg-opacity-10">
                      {trade.side}
                    </Badge>
                  </TableCell>
                  <TableCell>{trade.lot}</TableCell>
                  <TableCell className="hidden md:table-cell font-mono text-xs">{trade.open}</TableCell>
                  <TableCell className="hidden md:table-cell font-mono text-xs">{trade.close}</TableCell>
                  <TableCell className={`text-right font-bold ${trade.pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

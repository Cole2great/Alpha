import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { Link } from "wouter";
import {
  Mail, ShieldCheck, MapPin, Calendar, Edit2,
  TrendingUp, BarChart3, Trophy, Shield, Clock,
} from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();

  const { data: trades = [], isLoading: tradesLoading } = useQuery<any[]>({
    queryKey: ["/api/trading/history"],
  });

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : "Loading...";
  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase()
    : "?";

  const kycDisplay =
    user?.kycStatus === "approved" ? "KYC Verified" :
    user?.kycStatus === "pending" ? "KYC Pending" :
    "KYC Not Submitted";

  const joinDate = user?.createdAt
    ? new Date(user.createdAt as string).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "N/A";

  const totalTrades = trades.length;
  const winningTrades = trades.filter((t: any) => parseFloat(t.pnl || "0") > 0).length;
  const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(1) : "0.0";
  const bestTrade = trades.reduce((best: number, t: any) => {
    const pnl = parseFloat(t.pnl || "0");
    return pnl > best ? pnl : best;
  }, 0);

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center gap-8 bg-card/30 p-8 rounded-3xl border border-border/50 shadow-xl">
        <div className="relative">
          <Avatar className="w-32 h-32 border-4 border-primary/20 shadow-2xl">
            <AvatarImage src="" />
            <AvatarFallback className="text-3xl font-bold">{initials}</AvatarFallback>
          </Avatar>
          <Link href="/platform/settings">
            <Button size="icon" className="absolute bottom-0 right-0 rounded-full h-10 w-10 shadow-lg" data-testid="button-edit-avatar">
              <Edit2 className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        <div className="flex-1 text-center md:text-left space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1 className="text-3xl font-display font-bold" data-testid="text-username">{fullName}</h1>
              {user?.kycStatus === "approved" && (
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Verified
                </Badge>
              )}
              {user?.kycStatus === "pending" && (
                <Badge variant="outline" className="border-yellow-500/40 text-yellow-500">KYC Pending</Badge>
              )}
            </div>
            <p className="text-muted-foreground text-sm" data-testid="text-user-id">
              ID: #{user?.id?.slice(0, 8).toUpperCase() || "..."}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <span data-testid="text-email">{user?.email || "Loading..."}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span data-testid="text-kyc-status">{kycDisplay}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span data-testid="text-country">{user?.country || "Country not set"}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary shrink-0" />
              <span data-testid="text-join-date">Joined {joinDate}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Trading Statistics — real data */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" /> Trading Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tradesLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)
            ) : (
              <>
                <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TrendingUp className="w-4 h-4 text-primary" /> Win Rate
                  </div>
                  <span className="font-bold">{winRate}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BarChart3 className="w-4 h-4 text-primary" /> Total Trades
                  </div>
                  <span className="font-bold">{totalTrades.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Trophy className="w-4 h-4 text-primary" /> Best Trade
                  </div>
                  <span className={`font-bold ${bestTrade > 0 ? "text-green-500" : ""}`}>
                    {bestTrade > 0 ? "+" : ""}${bestTrade.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Account Security */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" /> Account Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-primary" /> KYC Status
              </div>
              <Badge
                className={
                  user?.kycStatus === "approved"
                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                    : user?.kycStatus === "pending"
                    ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                    : "bg-muted text-muted-foreground"
                }
                variant="outline"
              >
                {user?.kycStatus === "approved" ? "Verified" : user?.kycStatus === "pending" ? "Pending" : "Not Submitted"}
              </Badge>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" /> Member Since
              </div>
              <span className="font-medium text-sm">{joinDate}</span>
            </div>
            <Link href="/platform/settings">
              <Button variant="outline" className="w-full mt-2">Manage Security Settings</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

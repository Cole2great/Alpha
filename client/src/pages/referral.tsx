import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, Gift, TrendingUp, Share2, DollarSign, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ReferralPage() {
  const { toast } = useToast();
  const referralCode = "ALPHA-ALEX-2024";
  const referralLink = `https://alphatradefx.com/signup?ref=${referralCode}`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: `${label} Copied`,
      description: "You can now share it with your friends.",
    });
  };

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-br from-primary/20 to-primary/5 p-8 rounded-3xl border border-primary/20 shadow-xl">
        <div className="space-y-4 text-center md:text-left flex-1">
          <Badge className="bg-primary text-white border-none px-4 py-1">Referral Program</Badge>
          <h1 className="text-4xl font-display font-bold tracking-tight">Invite Friends, <br/><span className="text-primary">Earn Together</span></h1>
          <p className="text-muted-foreground max-w-md">
            Earn 15% commission on every trade your friends make. There's no limit on how much you can earn!
          </p>
        </div>
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <div className="relative p-8 bg-card rounded-full border border-border/50 shadow-2xl">
            <Gift className="w-16 h-16 text-primary animate-bounce" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle>Your Referral Link</CardTitle>
              <CardDescription>Share this link to start earning commissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <Input value={referralLink} readOnly className="h-12 bg-muted/30 font-mono text-sm" />
                    <Button variant="outline" className="h-12 w-12 shrink-0 border-border/50" onClick={() => copyToClipboard(referralLink, "Link")}>
                      <Copy className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
                <Button className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20">
                  <Share2 className="w-4 h-4 mr-2" /> Share Now
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                <div className="text-center p-4 bg-muted/20 rounded-2xl border border-border/50">
                  <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Total Clicks</div>
                  <div className="text-xl font-bold font-display">1,240</div>
                </div>
                <div className="text-center p-4 bg-muted/20 rounded-2xl border border-border/50">
                  <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Referrals</div>
                  <div className="text-xl font-bold font-display text-primary">48</div>
                </div>
                <div className="text-center p-4 bg-muted/20 rounded-2xl border border-border/50">
                  <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Active</div>
                  <div className="text-xl font-bold font-display text-success">12</div>
                </div>
                <div className="text-center p-4 bg-muted/20 rounded-2xl border border-border/50">
                  <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Earned</div>
                  <div className="text-xl font-bold font-display text-success">$842.10</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle>How it works</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold">1</div>
                  <div className="font-bold text-sm">Send Invite</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">Share your unique referral link with your trading community.</p>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold">2</div>
                  <div className="font-bold text-sm">They Join</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">Your friends sign up and complete their first deposit.</p>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold">3</div>
                  <div className="font-bold text-sm">Get Paid</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">Receive instant commissions on every trade they execute.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20 bg-primary/5 shadow-inner">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" /> Top Partners
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: "User #829", earned: "$12,450", color: "text-primary" },
                { name: "User #112", earned: "$8,210", color: "text-primary" },
                { name: "User #993", earned: "$5,320", color: "text-primary" },
              ].map((partner, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/50 shadow-sm">
                  <div className="text-xs font-bold">{partner.name}</div>
                  <div className={`text-xs font-bold ${partner.color}`}>{partner.earned}</div>
                </div>
              ))}
              <Button variant="ghost" className="w-full text-xs text-primary font-bold uppercase tracking-wider">View Leaderboard</Button>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 p-6 space-y-4">
            <div className="flex items-center gap-3 text-success">
              <DollarSign className="w-5 h-5" />
              <h4 className="font-bold text-sm">Instant Payouts</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Referral commissions are credited to your Main Wallet instantly after trade settlement.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, Gift, Share2, DollarSign, Award, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

function generateReferralCode(userId: string, firstName: string): string {
  const prefix = firstName?.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, "") || "USER";
  const suffix = userId?.slice(-5).toUpperCase() || "00000";
  return `ALPHA-${prefix}-${suffix}`;
}

export default function ReferralPage() {
  const { toast } = useToast();
  const { user } = useAuth();

  const referralCode = user
    ? generateReferralCode(user.id, user.firstName)
    : "ALPHA-XXXX-XXXXX";

  const referralLink = `https://alphamarkets.com/signup?ref=${referralCode}`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} Copied`, description: "Share it with your network to earn commissions." });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join Alpha Markets",
          text: "Use my referral link to sign up and start trading!",
          url: referralLink,
        });
      } catch {}
    } else {
      copyToClipboard(referralLink, "Link");
    }
  };

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-5xl mx-auto">
      {/* Hero */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-br from-primary/20 to-primary/5 p-8 rounded-3xl border border-primary/20 shadow-xl">
        <div className="space-y-4 text-center md:text-left flex-1">
          <Badge className="bg-primary text-white border-none px-4 py-1">Referral Program</Badge>
          <h1 className="text-4xl font-display font-bold tracking-tight">
            Invite Friends, <br /><span className="text-primary">Earn Together</span>
          </h1>
          <p className="text-muted-foreground max-w-md">
            Earn 15% commission on every trade your friends make. There is no limit on how much you can earn!
          </p>
        </div>
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000" />
          <div className="relative p-8 bg-card rounded-full border border-border/50 shadow-2xl">
            <Gift className="w-16 h-16 text-primary animate-bounce" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">

          {/* Referral Link Card */}
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle>Your Referral Link</CardTitle>
              <CardDescription>Share this link or your code to start earning commissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Referral Code */}
              <div className="space-y-2">
                <div className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Referral Code</div>
                <div className="flex gap-2">
                  <div className="flex-1 h-12 flex items-center px-4 font-mono font-bold text-lg tracking-widest bg-primary/10 border border-primary/20 rounded-xl text-primary">
                    {referralCode}
                  </div>
                  <Button
                    variant="outline"
                    className="h-12 w-12 shrink-0 border-border/50"
                    onClick={() => copyToClipboard(referralCode, "Code")}
                    data-testid="button-copy-code"
                  >
                    <Copy className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Referral Link */}
              <div className="space-y-2">
                <div className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Referral Link</div>
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex flex-1 gap-2">
                    <Input
                      value={referralLink}
                      readOnly
                      className="h-12 bg-muted/30 font-mono text-xs"
                      data-testid="input-referral-link"
                    />
                    <Button
                      variant="outline"
                      className="h-12 w-12 shrink-0 border-border/50"
                      onClick={() => copyToClipboard(referralLink, "Link")}
                      data-testid="button-copy-link"
                    >
                      <Copy className="w-5 h-5" />
                    </Button>
                  </div>
                  <Button
                    className="h-12 px-6 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20"
                    onClick={handleShare}
                    data-testid="button-share"
                  >
                    <Share2 className="w-4 h-4 mr-2" /> Share Now
                  </Button>
                </div>
              </div>

              {/* Stats (programme starts with 0 — no fake numbers) */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                {[
                  { label: "Total Clicks", value: "0", color: "" },
                  { label: "Referrals", value: "0", color: "text-primary" },
                  { label: "Active", value: "0", color: "text-success" },
                  { label: "Earned", value: "$0.00", color: "text-success" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center p-4 bg-muted/20 rounded-2xl border border-border/50">
                    <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">{stat.label}</div>
                    <div className={`text-xl font-bold font-display ${stat.color}`}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* How it works */}
          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle>How it works</CardTitle></CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    step: "1",
                    title: "Send Invite",
                    desc: "Share your unique referral link with your trading community.",
                  },
                  {
                    step: "2",
                    title: "They Join",
                    desc: "Your friends sign up using your code and complete their first deposit.",
                  },
                  {
                    step: "3",
                    title: "Get Paid",
                    desc: "Receive 15% commission on every trade they execute, credited instantly.",
                  },
                ].map((item) => (
                  <div key={item.step} className="space-y-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                      {item.step}
                    </div>
                    <div className="font-bold text-sm">{item.title}</div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="border-primary/20 bg-primary/5 shadow-inner">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" /> Commission Tiers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              {[
                { tier: "Bronze", min: "1 referral", rate: "15%" },
                { tier: "Silver", min: "10 referrals", rate: "18%" },
                { tier: "Gold", min: "25 referrals", rate: "22%" },
              ].map((tier) => (
                <div key={tier.tier} className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/50 shadow-sm">
                  <div>
                    <div className="text-xs font-bold">{tier.tier}</div>
                    <div className="text-[10px] text-muted-foreground">{tier.min}</div>
                  </div>
                  <div className="text-sm font-bold text-primary">{tier.rate}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 p-6 space-y-4">
            <div className="flex items-center gap-3 text-success">
              <DollarSign className="w-5 h-5" />
              <h4 className="font-bold text-sm">Instant Payouts</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Referral commissions are credited to your Main Wallet instantly after each trade your referral makes is settled.
            </p>
          </Card>

          <Card className="border-border/50 bg-card/50 p-6 space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Users className="w-5 h-5" />
              <h4 className="font-bold text-sm">No Limit</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Refer as many friends as you like. Your commissions stack — there is no cap on earnings.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

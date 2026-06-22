import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bot, Sparkles, TrendingUp, Zap, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";

const POPUP_DELAY_MS = 60_000;

export function AiBotPopup() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const { data: subscriptions } = useQuery<any[]>({
    queryKey: ["/api/ai-bots/subscriptions"],
    enabled: !!user,
  });

  const hasActiveSub =
    Array.isArray(subscriptions) &&
    subscriptions.some((s: any) => s.isActive);

  useEffect(() => {
    if (!user) return;
    if (subscriptions === undefined) return;
    if (hasActiveSub) return;

    const key = `ai_bot_popup_shown_${user.id}`;
    if (sessionStorage.getItem(key)) return;

    const timer = setTimeout(() => setOpen(true), POPUP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [user, subscriptions, hasActiveSub]);

  const dismiss = () => {
    if (user) {
      sessionStorage.setItem(`ai_bot_popup_shown_${user.id}`, "1");
    }
    setOpen(false);
  };

  if (!user || hasActiveSub) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) dismiss(); }}>
      <DialogContent
        className="sm:max-w-lg p-0 overflow-hidden border-primary/30"
        data-testid="dialog-ai-bot-popup"
      >
        <div className="relative bg-gradient-to-br from-primary/20 via-primary/5 to-background px-6 pt-8 pb-6 text-center">
          <div className="absolute inset-0 opacity-30 pointer-events-none [background-image:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_40%),radial-gradient(circle_at_80%_60%,rgba(255,255,255,0.1),transparent_40%)]" />
          <div className="relative">
            <Badge className="bg-primary text-primary-foreground border-0 mb-4 uppercase tracking-widest text-[10px] font-bold">
              <Sparkles className="w-3 h-3 mr-1" /> Limited Offer
            </Badge>
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground mx-auto mb-4 shadow-xl shadow-primary/30">
              <Bot className="w-8 h-8" />
            </div>
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-2xl font-display font-bold">
                Let AI Trade For You — 24/7
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                Activate an Alpha Markets AI Trading Bot and earn passively while
                our algorithms hunt the markets for opportunities around the clock.
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-border/50 bg-card/50 p-3 text-center space-y-1">
              <TrendingUp className="w-5 h-5 mx-auto text-success" />
              <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Avg. Return</div>
              <div className="text-sm font-bold">+18.5%</div>
            </div>
            <div className="rounded-xl border border-border/50 bg-card/50 p-3 text-center space-y-1">
              <Zap className="w-5 h-5 mx-auto text-primary" />
              <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Trades / Day</div>
              <div className="text-sm font-bold">120+</div>
            </div>
            <div className="rounded-xl border border-border/50 bg-card/50 p-3 text-center space-y-1">
              <ShieldCheck className="w-5 h-5 mx-auto text-warning" />
              <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Risk Control</div>
              <div className="text-sm font-bold">Built-in</div>
            </div>
          </div>

          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <span className="text-muted-foreground">Choose from <span className="text-foreground font-semibold">low, stable, and high-return</span> bots</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <span className="text-muted-foreground">Allocate any amount — start with as little as <span className="text-foreground font-semibold">$50</span></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <span className="text-muted-foreground">Pause or unsubscribe anytime, no lock-in periods</span>
            </li>
          </ul>
        </div>

        <DialogFooter className="px-6 pb-6 flex flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={dismiss}
            className="w-full sm:w-auto"
            data-testid="btn-ai-bot-popup-dismiss"
          >
            Maybe Later
          </Button>
          <Link href="/platform/ai-bots" className="w-full sm:flex-1">
            <Button
              onClick={dismiss}
              className="w-full bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20"
              data-testid="btn-ai-bot-popup-explore"
            >
              <Bot className="w-4 h-4 mr-2" /> Explore AI Bots
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

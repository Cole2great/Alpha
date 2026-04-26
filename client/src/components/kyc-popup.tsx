import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldCheck, FileText } from "lucide-react";
import { useAuth } from "@/lib/auth";

export function KycPopup() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.kycStatus === "verified" || user.kycStatus === "pending") return;

    const key = `kyc_popup_shown_${user.id}`;
    const alreadyShown = localStorage.getItem(key);
    if (!alreadyShown) {
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [user]);

  const dismiss = () => {
    if (user) {
      localStorage.setItem(`kyc_popup_shown_${user.id}`, "1");
    }
    setOpen(false);
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) dismiss(); }}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-kyc-popup">
        <DialogHeader>
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 border border-primary/20 mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl font-display">Complete Your KYC Verification</DialogTitle>
          <DialogDescription className="text-center">
            To unlock full access to deposits, withdrawals and live trading, please verify your identity.
            It only takes a few minutes.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-muted/30 border border-border/40 rounded-xl p-4 space-y-2">
          <div className="flex items-start gap-3 text-sm">
            <FileText className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div>
              <div className="font-bold">What you'll need</div>
              <div className="text-muted-foreground text-xs">A government-issued ID and a recent proof of address.</div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={dismiss} className="w-full sm:w-auto" data-testid="btn-kyc-popup-later">
            Remind Me Later
          </Button>
          <Link href="/platform/kyc" className="w-full sm:w-auto">
            <Button onClick={dismiss} className="w-full" data-testid="btn-kyc-popup-start">
              Start Verification
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

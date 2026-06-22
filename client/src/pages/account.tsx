import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import {
  Mail, Phone, Shield, ShieldCheck, ShieldAlert,
  Settings, LogOut, ChevronRight, Edit3, Lock,
  Wallet, TrendingUp, MessageSquare, Bell, Share2,
  Camera, Check, X, User,
} from "lucide-react";

function KycBadge({ status }: { status: string }) {
  if (status === "approved")
    return <Badge className="bg-success/10 text-success border-success/20 border">Verified</Badge>;
  if (status === "pending")
    return <Badge className="bg-warning/10 text-warning border-warning/20 border">Under Review</Badge>;
  return <Badge variant="outline" className="text-muted-foreground">Not Verified</Badge>;
}

export default function Account() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: (user as any)?.phone || "",
  });

  const { data: balances = [] } = useQuery<any[]>({ queryKey: ["/api/user/balances"] });
  const totalBalance = (balances as any[]).reduce((sum, b) => sum + parseFloat(b.amount || "0"), 0);

  const updateMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PATCH", "/api/user/profile", data),
    onSuccess: () => {
      toast({ title: "Profile updated" });
      setEditing(false);
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Update failed", description: err.message });
    },
  });

  const initials = ((user?.firstName?.[0] || "") + (user?.lastName?.[0] || "")).toUpperCase() || "U";
  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();

  const menuItems = [
    { icon: Wallet,        label: "Finance & Wallet",    href: "/platform/wallet" },
    { icon: TrendingUp,    label: "Trading History",     href: "/platform/trading-history" },
    { icon: Bell,          label: "Notifications",       href: "/platform/notifications" },
    { icon: MessageSquare, label: "Support Chat",        href: "/platform/support" },
    { icon: Share2,        label: "Referral Program",    href: "/platform/referral" },
    { icon: ShieldCheck,   label: "KYC Verification",   href: "/platform/kyc" },
    { icon: Settings,      label: "Settings",            href: "/platform/settings" },
  ];

  return (
    <div className="container p-4 md:p-6 max-w-xl mx-auto space-y-5 pb-24">
      <h1 className="text-2xl font-display font-bold">My Account</h1>

      {/* Avatar + name card */}
      <Card className="border-border/50 bg-card/50 overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent" />
        <CardContent className="px-5 pb-5">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative">
              <Avatar className="h-20 w-20 border-4 border-background shadow-xl">
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-2xl">{initials}</AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-primary text-white shadow-lg cursor-pointer">
                <Camera className="w-3 h-3" />
              </div>
            </div>
            {!editing ? (
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => {
                setForm({ firstName: user?.firstName || "", lastName: user?.lastName || "", phone: (user as any)?.phone || "" });
                setEditing(true);
              }} data-testid="button-edit-profile">
                <Edit3 className="w-3.5 h-3.5 mr-1.5" /> Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" className="rounded-full h-8 w-8 p-0" onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending} data-testid="button-save-profile">
                  <Check className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="outline" className="rounded-full h-8 w-8 p-0" onClick={() => setEditing(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="First name" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} data-testid="input-first-name" />
                <Input placeholder="Last name" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} data-testid="input-last-name" />
              </div>
              <Input placeholder="Phone number" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} data-testid="input-phone" />
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2 className="text-xl font-bold">{fullName || "Complete your profile"}</h2>
                <KycBadge status={user?.kycStatus || "none"} />
              </div>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Total Balance</p>
            <p className="text-xl font-bold font-display text-primary">${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Account Type</p>
            <p className="text-xl font-bold font-display capitalize">{(user as any)?.accountType || "Standard"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Contact info */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2 pt-4 px-5"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Contact</CardTitle></CardHeader>
        <CardContent className="px-5 pb-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-muted/50"><Mail className="w-4 h-4 text-muted-foreground" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm font-medium">{user?.email}</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-muted/50"><Phone className="w-4 h-4 text-muted-foreground" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Phone</p>
              <p className="text-sm font-medium">{(user as any)?.phone || "Not set"}</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-muted/50">
              {user?.kycStatus === "approved" ? <ShieldCheck className="w-4 h-4 text-success" /> :
               user?.kycStatus === "pending"  ? <Shield       className="w-4 h-4 text-warning" /> :
                                                <ShieldAlert  className="w-4 h-4 text-muted-foreground" />}
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Identity</p>
              <p className="text-sm font-medium">
                {user?.kycStatus === "approved" ? "Verified" :
                 user?.kycStatus === "pending"  ? "Under Review" : "Not Started"}
              </p>
            </div>
            {user?.kycStatus !== "approved" && (
              <Link href="/platform/kyc">
                <Button size="sm" variant="outline" className="text-xs h-7 rounded-full">
                  {user?.kycStatus === "pending" ? "View" : "Start KYC"}
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Menu items */}
      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-0">
          {menuItems.map((item, i) => (
            <div key={item.href}>
              <Link href={item.href}>
                <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-accent/30 active:bg-accent/60 transition-colors" data-testid={`menu-${item.label.toLowerCase().replace(/[\s&]+/g, "-")}`}>
                  <div className="p-2 rounded-xl bg-primary/10">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="flex-1 text-sm font-medium">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </Link>
              {i < menuItems.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2 pt-4 px-5"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Security</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Link href="/platform/settings">
            <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-accent/30 transition-colors">
              <div className="p-2 rounded-xl bg-muted/50"><Lock className="w-4 h-4 text-muted-foreground" /></div>
              <span className="flex-1 text-sm font-medium">Change Password</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </Link>
        </CardContent>
      </Card>

      {/* Sign out */}
      <Button
        variant="outline"
        className="w-full h-12 rounded-2xl text-destructive border-destructive/20 hover:bg-destructive/5 font-semibold"
        onClick={() => logout()}
        data-testid="button-sign-out"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>

      <p className="text-center text-xs text-muted-foreground">Alpha Markets · v1.0</p>
    </div>
  );
}

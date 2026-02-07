import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { User, Mail, ShieldCheck, MapPin, Calendar, Edit2 } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();

  const fullName = user ? `${user.firstName} ${user.lastName}` : "Loading...";
  const initials = user ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}` : "?";
  const kycDisplay = user?.kycStatus === "approved" ? "KYC Verified" : 
                     user?.kycStatus === "pending" ? "KYC Pending" : "KYC Not Submitted";
  const joinDate = user?.createdAt ? new Date(user.createdAt as string).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "N/A";

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row items-center gap-8 bg-card/30 p-8 rounded-3xl border border-border/50 shadow-xl">
        <div className="relative">
          <Avatar className="w-32 h-32 border-4 border-primary/20 shadow-2xl">
            <AvatarImage src="" />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <Button size="icon" className="absolute bottom-0 right-0 rounded-full h-10 w-10 shadow-lg" data-testid="button-edit-avatar">
            <Edit2 className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1 text-center md:text-left space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <h1 className="text-3xl font-display font-bold" data-testid="text-username">{fullName}</h1>
              {user?.kycStatus === "approved" && (
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Verified</Badge>
              )}
            </div>
            <p className="text-muted-foreground" data-testid="text-user-id">ID: #{user?.id?.slice(0, 7) || "..."}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="w-4 h-4 text-primary" />
              <span data-testid="text-email">{user?.email || "Loading..."}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span data-testid="text-kyc-status">{kycDisplay}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              <span data-testid="text-country">{user?.country || "Not set"}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              <span data-testid="text-join-date">Joined {joinDate}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-border/50 bg-card/50">
          <CardHeader><CardTitle className="text-lg">Trading Statistics</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <span className="text-sm text-muted-foreground">Win Rate</span>
              <span className="font-bold">64.2%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <span className="text-sm text-muted-foreground">Total Trades</span>
              <span className="font-bold">1,240</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <span className="text-sm text-muted-foreground">Best Trade</span>
              <span className="font-bold text-success">+$2,450.00</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border/50 bg-card/50">
          <CardHeader><CardTitle className="text-lg">Account Security</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <span className="text-sm text-muted-foreground">2FA Authentication</span>
              <Badge className="bg-success text-white">Enabled</Badge>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-xl">
              <span className="text-sm text-muted-foreground">Last Login</span>
              <span className="font-medium text-xs">Today, 10:45 AM</span>
            </div>
            <Button variant="outline" className="w-full">Manage Security</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

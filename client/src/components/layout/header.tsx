import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Bell, User, LogOut, Settings, Sun, Moon, MessageSquare, ShieldCheck, History, Share2, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/auth";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import { useWsEvent } from "@/hooks/use-websocket";

export function Header() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const isTradePage = location.startsWith("/trade");

  if (isTradePage && typeof window !== 'undefined' && window.innerWidth < 768) return null;

  const displayName = (user?.firstName || '') + ' ' + (user?.lastName || '');
  const initials = (user?.firstName?.[0] || '') + (user?.lastName?.[0] || '');

  const { data: notifications = [] } = useQuery<any[]>({
    queryKey: ["/api/user/notifications"],
    enabled: !!user,
    refetchInterval: 60000,
  });

  const initialUnread = (notifications as any[]).filter((n: any) => !n.isRead).length;
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setUnreadCount(initialUnread);
  }, [initialUnread]);

  useWsEvent("notification", (data) => {
    if (typeof data.unread === "number") setUnreadCount(data.unread);
  });

  useWsEvent("notification_count", (data) => {
    if (typeof data.unread === "number") setUnreadCount(data.unread);
  });

  const hasUnread = unreadCount > 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container flex h-20 items-center justify-between px-4 md:px-6 mx-auto">
        <div className="flex items-center gap-4">
          <Link href="/platform/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="AlphaTradeFX" className="h-[81px] md:h-[88px] w-auto" />
          </Link>
          
          <nav className="hidden lg:flex items-center gap-6 ml-8">
            <Link href="/platform/dashboard" className="text-sm font-medium hover:text-primary transition-colors">Dashboard</Link>
            <Link href="/platform/markets" className="text-sm font-medium hover:text-primary transition-colors">Markets</Link>
            <Link href="/platform/copy-trading" className="text-sm font-medium hover:text-primary transition-colors">Copy Trading</Link>
            <Link href="/platform/ai-bots" className="text-sm font-medium hover:text-primary transition-colors">AI Bots</Link>
            <Link href="/platform/wallet" className="text-sm font-medium hover:text-primary transition-colors">Finance</Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground hover:text-foreground"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          
          <Link href="/platform/notifications">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground relative" data-testid="btn-notifications">
              <Bell className="h-5 w-5" />
              {hasUnread && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-primary text-[10px] font-bold text-white flex items-center justify-center px-1 shadow-[0_0_10px_hsl(var(--primary)/0.6)] animate-pulse">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-border/50">
                <Avatar className="h-full w-full">
                  <AvatarImage src="" alt={displayName} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{displayName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.kycStatus === "approved" ? "Verified Account" : "Unverified"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/platform/account"><DropdownMenuItem><User className="mr-2 h-4 w-4" /><span>Profile</span></DropdownMenuItem></Link>
              <Link href="/platform/referral"><DropdownMenuItem><Share2 className="mr-2 h-4 w-4" /><span>Referral Program</span></DropdownMenuItem></Link>
              <Link href="/platform/settings"><DropdownMenuItem><Settings className="mr-2 h-4 w-4" /><span>Settings</span></DropdownMenuItem></Link>
              <Link href="/platform/transaction-history"><DropdownMenuItem><History className="mr-2 h-4 w-4" /><span>Transaction History</span></DropdownMenuItem></Link>
              <Link href="/platform/trading-history"><DropdownMenuItem><BarChart2 className="mr-2 h-4 w-4" /><span>Trading History</span></DropdownMenuItem></Link>
              <Link href="/platform/support"><DropdownMenuItem><MessageSquare className="mr-2 h-4 w-4" /><span>Support Chat</span></DropdownMenuItem></Link>
              <Link href="/platform/kyc"><DropdownMenuItem><ShieldCheck className="mr-2 h-4 w-4" /><span>KYC Status</span></DropdownMenuItem></Link>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => logout()}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

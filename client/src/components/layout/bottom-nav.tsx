import { Link, useLocation } from "wouter";
import { LayoutDashboard, BarChart2, Users, Wallet, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/platform/dashboard", icon: LayoutDashboard, label: "Home" },
    { href: "/platform/markets", icon: BarChart2, label: "Markets" },
    { href: "/platform/trade/EURUSD", icon: Menu, label: "Trade", highlight: true },
    { href: "/platform/copy-trading", icon: Users, label: "Copy" },
    { href: "/platform/wallet", icon: Wallet, label: "Wallet" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-white/5 pb-[env(safe-area-inset-bottom)] block md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/platform/dashboard" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200 cursor-pointer no-underline",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                item.highlight && "relative -top-5"
              )}>
                {item.highlight ? (
                  <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-[0_0_20px_rgba(0,229,255,0.4)] border-4 border-background">
                    <BarChart2 className="w-6 h-6" />
                  </div>
                ) : (
                  <item.icon className={cn("w-6 h-6", isActive && "stroke-[2.5px]")} />
                )}
                {!item.highlight && (
                  <span className="text-[10px] font-medium">{item.label}</span>
                )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

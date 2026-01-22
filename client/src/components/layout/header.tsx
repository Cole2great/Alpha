import { Link, useLocation } from "wouter";
import { Bell, Search, User, Menu, LogOut, Settings } from "lucide-react";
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
import { USER } from "@/lib/mock-data";

export function Header() {
  const [location] = useLocation();
  const isTradePage = location.startsWith("/trade");

  // On mobile trading page, we hide the header to maximize chart space
  if (isTradePage && window.innerWidth < 768) return null;

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-white/5">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="AlphaTradeFX" className="h-8 w-auto" />
            <span className="hidden md:inline-block font-display font-bold text-xl tracking-tight text-white">
              AlphaTrade<span className="text-primary">FX</span>
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6 ml-8">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">Dashboard</Link>
            <Link href="/markets" className="text-sm font-medium hover:text-primary transition-colors">Markets</Link>
            <Link href="/copy-trading" className="text-sm font-medium hover:text-primary transition-colors">Copy Trading</Link>
            <Link href="/wallet" className="text-sm font-medium hover:text-primary transition-colors">Finance</Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Search className="h-5 w-5" />
          </Button>
          
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground relative">
            <Bell className="h-5 w-5" />
            {USER.notifications > 0 && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive animate-pulse" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9 border border-white/10">
                  <AvatarImage src={USER.avatar} alt={USER.name} />
                  <AvatarFallback>AT</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{USER.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {USER.kycStatus === "verified" ? "Verified Account" : "Unverified"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive">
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

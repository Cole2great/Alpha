import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

export function PublicHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="Alpha Markets" className="h-[57px] md:h-[62px] w-auto" />
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          <Link href="/markets" className="text-sm font-medium hover:text-primary transition-colors">Markets</Link>
          <Link href="/copy-trading" className="text-sm font-medium hover:text-primary transition-colors">Copy Trading</Link>
          <Link href="/ai-bots" className="text-sm font-medium hover:text-primary transition-colors">AI Bots</Link>
          <Link href="/accounts-leverage" className="text-sm font-medium hover:text-primary transition-colors">Accounts</Link>
          <Link href="/about" className="text-sm font-medium hover:text-primary transition-colors">Company</Link>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <ThemeToggle className="text-muted-foreground hover:text-foreground" />
          <Link href="/login">
            <Button variant="ghost" className="font-bold">Log In</Button>
          </Link>
          <Link href="/signup">
            <Button className="font-bold">Sign Up</Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle className="text-muted-foreground hover:text-foreground" />
          <button className="p-2" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="lg:hidden absolute top-20 left-0 right-0 bg-background border-b border-border/50 p-4 flex flex-col gap-4 shadow-xl animate-in slide-in-from-top-5">
          <Link href="/markets" className="text-sm font-medium p-2 hover:bg-accent rounded-md" onClick={() => setIsOpen(false)}>Markets</Link>
          <Link href="/copy-trading" className="text-sm font-medium p-2 hover:bg-accent rounded-md" onClick={() => setIsOpen(false)}>Copy Trading</Link>
          <Link href="/ai-bots" className="text-sm font-medium p-2 hover:bg-accent rounded-md" onClick={() => setIsOpen(false)}>AI Bots</Link>
          <Link href="/accounts-leverage" className="text-sm font-medium p-2 hover:bg-accent rounded-md" onClick={() => setIsOpen(false)}>Accounts</Link>
          <Link href="/about" className="text-sm font-medium p-2 hover:bg-accent rounded-md" onClick={() => setIsOpen(false)}>Company</Link>
          <div className="h-px bg-border/50 my-2" />
          <Link href="/login"><Button variant="ghost" className="w-full justify-start" onClick={() => setIsOpen(false)}>Log In</Button></Link>
          <Link href="/signup"><Button className="w-full" onClick={() => setIsOpen(false)}>Sign Up</Button></Link>
        </div>
      )}
    </header>
  );
}

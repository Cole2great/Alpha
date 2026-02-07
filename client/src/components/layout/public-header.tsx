import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function PublicHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/">
          <a className="flex items-center gap-2">
            <img src="/logo.png" alt="AlphaTradeFX" className="h-10 w-auto" />
            <span className="font-display font-bold text-xl tracking-tight">AlphaTradeFX</span>
          </a>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          <Link href="/markets"><a className="text-sm font-medium hover:text-primary transition-colors">Markets</a></Link>
          <Link href="/copy-trading"><a className="text-sm font-medium hover:text-primary transition-colors">Copy Trading</a></Link>
          <Link href="/ai-bots"><a className="text-sm font-medium hover:text-primary transition-colors">AI Bots</a></Link>
          <Link href="/accounts-leverage"><a className="text-sm font-medium hover:text-primary transition-colors">Accounts</a></Link>
          <Link href="/about"><a className="text-sm font-medium hover:text-primary transition-colors">Company</a></Link>
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-bold">Log In</Button>
          </Link>
          <Link href="/signup">
            <Button className="font-bold">Sign Up</Button>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button className="lg:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="lg:hidden absolute top-20 left-0 right-0 bg-background border-b border-border/50 p-4 flex flex-col gap-4 shadow-xl animate-in slide-in-from-top-5">
          <Link href="/markets"><a className="text-sm font-medium p-2 hover:bg-accent rounded-md">Markets</a></Link>
          <Link href="/copy-trading"><a className="text-sm font-medium p-2 hover:bg-accent rounded-md">Copy Trading</a></Link>
          <Link href="/ai-bots"><a className="text-sm font-medium p-2 hover:bg-accent rounded-md">AI Bots</a></Link>
          <Link href="/accounts-leverage"><a className="text-sm font-medium p-2 hover:bg-accent rounded-md">Accounts</a></Link>
          <Link href="/about"><a className="text-sm font-medium p-2 hover:bg-accent rounded-md">Company</a></Link>
          <div className="h-px bg-border/50 my-2" />
          <Link href="/login"><Button variant="ghost" className="w-full justify-start">Log In</Button></Link>
          <Link href="/signup"><Button className="w-full">Sign Up</Button></Link>
        </div>
      )}
    </header>
  );
}

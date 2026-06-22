import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-muted/30 border-t border-border/50 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <img src="/logo.png" alt="Alpha Markets" className="h-[2.5rem] w-auto" />
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              Alpha Markets is a leading global CFD broker offering reliable access to the world's most popular financial markets.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-4">Trading</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/markets" className="hover:text-primary">Markets</Link></li>
              <li><Link href="/accounts-leverage" className="hover:text-primary">Accounts</Link></li>
              <li><Link href="/copy-trading" className="hover:text-primary">Copy Trading</Link></li>
              <li><Link href="/ai-bots" className="hover:text-primary">AI Bots</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-primary">Contact</Link></li>
              <li><Link href="/legal" className="hover:text-primary">Legal Documents</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-primary">Help Center</Link></li>
              <li><a href="mailto:support@alphamarkets.com" className="hover:text-primary flex items-center gap-2"><Mail className="w-4 h-4" /> Email Us</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/50 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Alpha Markets. All rights reserved.
          </p>
          <div className="text-xs text-muted-foreground">
            Risk Warning: Trading involves significant risk.
          </div>
        </div>
      </div>
    </footer>
  );
}

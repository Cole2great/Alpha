import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-muted/30 border-t border-border/50 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/">
              <a className="flex items-center gap-2 mb-4">
                <img src="/logo.png" alt="AlphaTradeFX" className="h-8 w-auto" />
                <span className="font-display font-bold text-lg">AlphaTradeFX</span>
              </a>
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              AlphaTradeFX is a leading global CFD broker offering reliable access to the world's most popular financial markets.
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
              <li><Link href="/markets"><a className="hover:text-primary">Markets</a></Link></li>
              <li><Link href="/accounts-leverage"><a className="hover:text-primary">Accounts</a></Link></li>
              <li><Link href="/copy-trading"><a className="hover:text-primary">Copy Trading</a></Link></li>
              <li><Link href="/ai-bots"><a className="hover:text-primary">AI Bots</a></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about"><a className="hover:text-primary">About Us</a></Link></li>
              <li><Link href="/contact"><a className="hover:text-primary">Contact</a></Link></li>
              <li><Link href="/legal"><a className="hover:text-primary">Legal Documents</a></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact"><a className="hover:text-primary">Help Center</a></Link></li>
              <li><a href="mailto:support@alphatradefx.com" className="hover:text-primary flex items-center gap-2"><Mail className="w-4 h-4" /> Email Us</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/50 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} AlphaTradeFX. All rights reserved.
          </p>
          <div className="text-xs text-muted-foreground">
            Risk Warning: Trading involves significant risk.
          </div>
        </div>
      </div>
    </footer>
  );
}

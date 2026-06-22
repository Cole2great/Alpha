import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany", "France",
  "Spain", "Italy", "Netherlands", "Switzerland", "Sweden", "Norway", "Denmark",
  "Ireland", "Belgium", "Austria", "Portugal", "Japan", "Singapore", "Hong Kong",
  "United Arab Emirates", "Saudi Arabia", "Qatar", "Kuwait", "South Africa",
  "Nigeria", "Kenya", "Egypt", "Morocco", "Ghana", "India", "China", "South Korea",
  "Taiwan", "Thailand", "Malaysia", "Indonesia", "Philippines", "Vietnam",
  "Brazil", "Mexico", "Argentina", "Chile", "Colombia", "Peru", "New Zealand",
  "Turkey", "Israel", "Poland", "Czech Republic", "Hungary", "Romania", "Greece",
  "Finland", "Other",
];

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { signup } = useAuth();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signup({ email, password, firstName, lastName, phone, country, address });
      toast({
        title: "Account Created",
        description: "Welcome to Alpha Markets! Redirecting...",
      });
      setLocation("/platform/dashboard");
    } catch (error: any) {
      toast({
        title: "Signup Failed",
        description: error.message || "Could not create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 py-10">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-block mb-4">
            <img src="/logo.png" alt="Alpha Markets" className="h-[5.4rem] w-auto mx-auto" />
          </Link>
          <h2 className="text-3xl font-bold tracking-tight">Create an account</h2>
          <p className="text-muted-foreground mt-2">Start trading global markets in minutes</p>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-8 shadow-xl">
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">First Name</label>
                <Input placeholder="John" required value={firstName} onChange={(e) => setFirstName(e.target.value)} data-testid="input-firstname" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Last Name</label>
                <Input placeholder="Doe" required value={lastName} onChange={(e) => setLastName(e.target.value)} data-testid="input-lastname" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="input-email" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number</label>
              <Input type="tel" placeholder="+1 555 123 4567" required value={phone} onChange={(e) => setPhone(e.target.value)} data-testid="input-phone" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Country</label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger data-testid="select-country">
                  <SelectValue placeholder="Select your country" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Address</label>
              <Input placeholder="Street, City, Postal Code" required value={address} onChange={(e) => setAddress(e.target.value)} data-testid="input-address" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} data-testid="input-password" />
            </div>
            <div className="flex items-start gap-2 text-xs text-muted-foreground pt-2">
              <input type="checkbox" className="mt-1" required />
              <span>I agree to the <Link href="/legal" className="underline">Terms & Conditions</Link> and <Link href="/legal" className="underline">Privacy Policy</Link>.</span>
            </div>
            <Button className="w-full h-11 mt-2" disabled={isLoading || !country} data-testid="button-signup">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary hover:underline font-bold">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

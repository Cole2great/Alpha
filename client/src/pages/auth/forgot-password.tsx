import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock reset
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
      toast({
        title: "Email Sent",
        description: "Check your inbox for password reset instructions.",
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/">
            <a className="inline-block mb-4">
              <img src="/logo.png" alt="AlphaTradeFX" className="h-[5.4rem] w-auto mx-auto" />
            </a>
          </Link>
          <h2 className="text-3xl font-bold tracking-tight">Reset Password</h2>
          <p className="text-muted-foreground mt-2">We'll send you instructions to reset your password</p>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-8 shadow-xl">
          {!isSent ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input type="email" placeholder="name@example.com" required />
              </div>
              <Button className="w-full h-11" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Send Instructions
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="bg-success/10 text-success p-4 rounded-xl">
                Check your email for the reset link!
              </div>
              <Button variant="outline" className="w-full" onClick={() => setIsSent(false)}>
                Try another email
              </Button>
            </div>
          )}
          
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/login"><a className="text-primary hover:underline flex items-center justify-center gap-2"><ArrowLeft className="w-3 h-3" /> Back to Login</a></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20 max-w-4xl">
      <h1 className="text-4xl font-bold font-display mb-8 text-center">About AlphaTradeFX</h1>
      <div className="prose prose-lg dark:prose-invert mx-auto">
        <p className="lead text-xl text-center text-muted-foreground mb-12">
          We are dedicated to providing a superior trading experience through innovative technology and exceptional customer service.
        </p>
        
        <h2>Our Mission</h2>
        <p>
          To empower traders worldwide with transparent, fair, and advanced trading solutions. We believe in democratizing access to financial markets.
        </p>

        <h2>Our Story</h2>
        <p>
          Founded in 2020, AlphaTradeFX has grown from a small group of trading enthusiasts to a global broker serving clients in over 100 countries.
        </p>

        <div className="my-12 p-8 bg-muted/30 rounded-2xl border border-border/50 text-center">
          <h3 className="text-2xl font-bold mb-4">Join Our Team</h3>
          <p className="mb-6">We are always looking for talented individuals to join our growing team.</p>
          <Button variant="outline">View Careers</Button>
        </div>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Upload, Shield, AlertCircle, FileText } from "lucide-react";

export default function KYCPage() {
  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold">Identity Verification</h1>
          <p className="text-muted-foreground">Complete KYC to unlock full trading features and higher limits</p>
        </div>
        <Badge variant="default" className="bg-success text-white border-none px-4 py-1">
          Level 2 Verified
        </Badge>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg">Verification Steps</CardTitle>
            <CardDescription>Your progress towards full account verification</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted" />
              
              <div className="space-y-8 relative">
                <div className="flex gap-4">
                  <div className="z-10 h-8 w-8 rounded-full bg-success flex items-center justify-center text-white ring-4 ring-background">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold">Email Verification</h3>
                    <p className="text-xs text-muted-foreground">Verified on Jan 12, 2024</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="z-10 h-8 w-8 rounded-full bg-success flex items-center justify-center text-white ring-4 ring-background">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold">Identity Document</h3>
                    <p className="text-xs text-muted-foreground">Passport uploaded and verified</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="z-10 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white ring-4 ring-background">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="space-y-3 flex-1">
                    <h3 className="font-bold">Address Verification</h3>
                    <p className="text-xs text-muted-foreground">Upload a utility bill or bank statement from the last 3 months</p>
                    <div className="border-2 border-dashed border-border/50 rounded-xl p-8 text-center bg-muted/20 hover:bg-muted/30 transition-colors cursor-pointer group">
                      <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-sm font-medium">Click or drag files to upload</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, JPG or PNG up to 10MB</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Button className="w-full mt-4 h-12">Submit Documents</Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                <Shield className="w-5 h-5" />
              </div>
              <CardTitle className="text-sm">Why Verify?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-muted-foreground leading-relaxed">
              <p>Identity verification is required by financial regulators to prevent fraud and money laundering.</p>
              <ul className="space-y-2">
                <li className="flex gap-2 items-start text-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  Withdrawal limits up to $100k/day
                </li>
                <li className="flex gap-2 items-start text-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  Full access to AI Trading Bots
                </li>
                <li className="flex gap-2 items-start text-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  Priority customer support
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-warning/20 bg-warning/5">
            <CardContent className="p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-warning shrink-0" />
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Verification usually takes between 1-3 business days depending on volume.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

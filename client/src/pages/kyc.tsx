import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Upload, Shield, AlertCircle, FileText, Loader2, Clock, Briefcase, DollarSign } from "lucide-react";

const EMPLOYMENT_OPTIONS = [
  "Employed Full-Time",
  "Employed Part-Time",
  "Self-Employed",
  "Business Owner",
  "Student",
  "Retired",
  "Unemployed",
  "Other",
];

const INCOME_OPTIONS = [
  "Under $25,000",
  "$25,000 - $50,000",
  "$50,000 - $100,000",
  "$100,000 - $250,000",
  "$250,000 - $500,000",
  "Over $500,000",
];

export default function KYCPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [employmentStatus, setEmploymentStatus] = useState<string>("");
  const [monthlyIncome, setMonthlyIncome] = useState<string>("");

  const kycStatus = user?.kycStatus || "not_submitted";

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = localStorage.getItem("accessToken");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setUploadedFile(data.url);
      setUploadedFileName(file.name);
      toast({ title: "Document Uploaded", description: "Your document has been uploaded successfully." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsUploading(false);
    }
  };

  const submitKycMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/user/kyc", {
      documentUrl: uploadedFile || "pending-review",
      employmentStatus,
      monthlyIncome,
    }),
    onSuccess: async () => {
      toast({ title: "Documents Submitted", description: "Your KYC documents are being reviewed." });
      await refreshUser();
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Submission Failed", description: err.message });
    },
  });

  const getStatusBadge = () => {
    switch (kycStatus) {
      case "approved":
        return <Badge variant="default" className="bg-success text-white border-none px-4 py-1">Verified</Badge>;
      case "pending":
        return <Badge variant="default" className="bg-warning text-white border-none px-4 py-1">Pending Review</Badge>;
      default:
        return <Badge variant="default" className="bg-muted text-muted-foreground border-none px-4 py-1">Not Submitted</Badge>;
    }
  };

  const getStepStatus = (step: "email" | "identity" | "address") => {
    if (kycStatus === "approved") return "completed";
    if (kycStatus === "pending") {
      if (step === "email" || step === "identity") return "completed";
      return "pending";
    }
    if (step === "email") return "completed";
    return "incomplete";
  };

  return (
    <div className="container p-4 md:p-6 space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold">Identity Verification</h1>
          <p className="text-muted-foreground">Complete KYC to unlock full trading features and higher limits</p>
        </div>
        {getStatusBadge()}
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
                    <p className="text-xs text-muted-foreground">Verified</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className={`z-10 h-8 w-8 rounded-full flex items-center justify-center text-white ring-4 ring-background ${
                    getStepStatus("identity") === "completed" ? "bg-success" : 
                    getStepStatus("identity") === "pending" ? "bg-warning" : "bg-muted"
                  }`}>
                    {getStepStatus("identity") === "completed" ? <CheckCircle2 className="w-5 h-5" /> : 
                     getStepStatus("identity") === "pending" ? <Clock className="w-5 h-5" /> :
                     <Upload className="w-5 h-5" />}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold">Identity Document</h3>
                    <p className="text-xs text-muted-foreground">
                      {getStepStatus("identity") === "completed" ? "Passport uploaded and verified" : 
                       getStepStatus("identity") === "pending" ? "Under review" : "Upload required"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className={`z-10 h-8 w-8 rounded-full flex items-center justify-center text-white ring-4 ring-background ${
                    getStepStatus("address") === "completed" ? "bg-success" : 
                    getStepStatus("address") === "pending" ? "bg-warning" : "bg-primary"
                  }`}>
                    {getStepStatus("address") === "completed" ? <CheckCircle2 className="w-5 h-5" /> : 
                     getStepStatus("address") === "pending" ? <Clock className="w-5 h-5" /> :
                     <Upload className="w-5 h-5" />}
                  </div>
                  <div className="space-y-3 flex-1">
                    <h3 className="font-bold">Address Verification</h3>
                    {kycStatus === "approved" ? (
                      <p className="text-xs text-muted-foreground">Address verified</p>
                    ) : kycStatus === "pending" ? (
                      <div className="bg-warning/10 p-4 rounded-xl border border-warning/20 flex items-center gap-3">
                        <Clock className="w-5 h-5 text-warning" />
                        <p className="text-sm text-warning">Your documents are being reviewed. This usually takes 1-3 business days.</p>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-muted-foreground">Upload a utility bill or bank statement from the last 3 months</p>
                        <label className="cursor-pointer block">
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={handleFileUpload}
                            data-testid="input-kyc-upload"
                          />
                          <div className="border-2 border-dashed border-border/50 rounded-xl p-8 text-center bg-muted/20 hover:bg-muted/30 transition-colors group">
                            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                              {isUploading ? (
                                <Loader2 className="w-6 h-6 text-primary animate-spin" />
                              ) : uploadedFileName ? (
                                <CheckCircle2 className="w-6 h-6 text-success" />
                              ) : (
                                <FileText className="w-6 h-6 text-primary" />
                              )}
                            </div>
                            {isUploading ? (
                              <p className="text-sm font-medium">Uploading...</p>
                            ) : uploadedFileName ? (
                              <>
                                <p className="text-sm font-medium text-success">{uploadedFileName}</p>
                                <p className="text-xs text-muted-foreground mt-1">Click to replace</p>
                              </>
                            ) : (
                              <>
                                <p className="text-sm font-medium">Click or drag files to upload</p>
                                <p className="text-xs text-muted-foreground mt-1">PDF, JPG or PNG up to 10MB</p>
                              </>
                            )}
                          </div>
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {kycStatus === "not_submitted" && (
              <>
                <div className="space-y-5 pt-6 border-t border-border/40">
                  <div className="space-y-1">
                    <h3 className="font-bold text-base">Financial Information</h3>
                    <p className="text-xs text-muted-foreground">Required by financial regulators for risk assessment.</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-primary" /> Employment Status
                      </label>
                      <Select value={employmentStatus} onValueChange={setEmploymentStatus}>
                        <SelectTrigger data-testid="select-employment-status">
                          <SelectValue placeholder="Select your status" />
                        </SelectTrigger>
                        <SelectContent>
                          {EMPLOYMENT_OPTIONS.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-primary" /> Annual Income (USD)
                      </label>
                      <Select value={monthlyIncome} onValueChange={setMonthlyIncome}>
                        <SelectTrigger data-testid="select-income">
                          <SelectValue placeholder="Select income range" />
                        </SelectTrigger>
                        <SelectContent>
                          {INCOME_OPTIONS.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full mt-4 h-12"
                  onClick={() => submitKycMutation.mutate()}
                  disabled={submitKycMutation.isPending || !uploadedFile || !employmentStatus || !monthlyIncome}
                  data-testid="button-submit-kyc"
                >
                  {submitKycMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : "Submit Documents"}
                </Button>
              </>
            )}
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

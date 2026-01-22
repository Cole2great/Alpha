import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Phone, Mail, Globe } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Support() {
  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Support Center</h1>
        <Badge variant="secondary" className="bg-success/10 text-success border-success/20">Online</Badge>
      </div>

      <div className="grid md:grid-cols-[1fr,300px] gap-6 flex-1 min-h-0">
        <Card className="flex flex-col border-border/50 bg-card/30">
          <CardHeader className="border-b border-border/50 py-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/20 text-primary">S</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-sm">Live Support Agent</CardTitle>
                <p className="text-[10px] text-muted-foreground italic">Usually responds in minutes</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-foreground">
              Hello! How can we help you today?
            </div>
            <div className="bg-primary p-3 rounded-2xl rounded-tr-none max-w-[80%] ml-auto text-sm text-primary-foreground">
              I have a question about my withdrawal status.
            </div>
          </CardContent>
          <div className="p-4 border-t border-border/50 flex gap-2">
            <Input placeholder="Type your message..." className="bg-background" />
            <Button size="icon"><Send className="h-4 w-4" /></Button>
          </div>
        </Card>

        <div className="space-y-4 hidden md:block">
          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-sm">Contact Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">support@alphatradefx.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">+1 (800) ALPHA-FX</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Globe className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">Help Center</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

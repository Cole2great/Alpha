import { USER } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Notifications() {
  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <Bell className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-display font-bold">Notifications</h1>
      </div>

      <div className="space-y-3">
        {USER.notifications.map((n) => (
          <Card key={n.id} className={`border-border/50 transition-colors ${n.read ? 'bg-card/30' : 'bg-primary/5 border-primary/20'}`}>
            <CardContent className="p-4 flex gap-4">
              <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.read ? 'bg-muted' : 'bg-primary shadow-[0_0_8px_hsl(var(--primary))]'}`} />
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className={`text-sm font-bold ${n.read ? 'text-foreground/80' : 'text-foreground'}`}>{n.title}</h3>
                  <span className="text-[10px] text-muted-foreground">{n.time}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

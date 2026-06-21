import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import {
  Bell, CheckCircle2, Receipt, Info, AlertTriangle,
  TrendingUp, Bot, ArrowRight, X,
} from "lucide-react";
import { useWsEvent } from "@/hooks/use-websocket";

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  billing:  { icon: Receipt,       color: "text-warning",     bg: "bg-warning/10" },
  success:  { icon: CheckCircle2,  color: "text-success",     bg: "bg-success/10" },
  warning:  { icon: AlertTriangle, color: "text-warning",     bg: "bg-warning/10" },
  trade:    { icon: TrendingUp,    color: "text-primary",     bg: "bg-primary/10" },
  bot:      { icon: Bot,           color: "text-primary",     bg: "bg-primary/10" },
  info:     { icon: Info,          color: "text-primary",     bg: "bg-primary/10" },
};

function getConfig(type: string) {
  return TYPE_CONFIG[type] ?? TYPE_CONFIG.info;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function Notifications() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [selected, setSelected] = useState<any | null>(null);

  const { data: notifications = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/user/notifications"],
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/user/notifications/read-all"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/user/notifications"] }),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/user/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/user/notifications"] }),
  });

  const openNotification = (n: any) => {
    setSelected(n);
    if (!n.isRead) markReadMutation.mutate(n.id);
  };

  // Real-time: prepend new notifications
  useWsEvent("notification", (data) => {
    if (data.notification) {
      queryClient.setQueryData(["/api/user/notifications"], (old: any[]) =>
        old ? [data.notification, ...old.filter((n) => n.id !== data.notification.id)] : [data.notification]
      );
    }
  });

  const unreadCount = (notifications as any[]).filter((n: any) => !n.isRead).length;

  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-2xl font-display font-bold">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
            )}
          </div>
        </div>
        {(notifications as any[]).length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending || unreadCount === 0}
            data-testid="button-mark-all-read"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Mark all read
          </Button>
        )}
      </div>

      {/* List */}
      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-4 flex gap-3">
                <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (notifications as any[]).length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Bell className="w-14 h-14 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No notifications</p>
            <p className="text-sm">You are all caught up!</p>
          </div>
        ) : (
          (notifications as any[]).map((n: any) => {
            const cfg = getConfig(n.type);
            const Icon = cfg.icon;
            const isBilling = n.type === "billing";
            return (
              <Card
                key={n.id}
                className={`border-border/50 transition-all cursor-pointer hover:border-primary/30 hover:shadow-sm active:scale-[0.99] ${
                  n.isRead ? "bg-card/30" : "bg-primary/5 border-primary/20"
                }`}
                onClick={() => openNotification(n)}
                data-testid={`card-notification-${n.id}`}
              >
                <CardContent className="p-4 flex gap-3">
                  <div className={`p-2 rounded-xl shrink-0 ${cfg.bg}`}>
                    <Icon className={`w-5 h-5 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={`text-sm font-bold leading-tight ${n.isRead ? "text-foreground/80" : "text-foreground"}`}>
                        {n.title}
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!n.isRead && (
                          <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
                        )}
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                          {n.createdAt ? formatDate(n.createdAt) : ""}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                      {n.message}
                    </p>
                    {isBilling && n.relatedId && (
                      <div className="mt-2 flex items-center gap-1 text-xs font-bold text-primary">
                        <Receipt className="w-3 h-3" /> View Invoice & Pay
                        <ArrowRight className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Apple-style bottom sheet detail drawer */}
      <Drawer open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="pb-0">
            {selected && (() => {
              const cfg = getConfig(selected.type);
              const Icon = cfg.icon;
              return (
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl ${cfg.bg} shrink-0`}>
                    <Icon className={`w-5 h-5 ${cfg.color}`} />
                  </div>
                  <div className="text-left">
                    <DrawerTitle className="text-base font-bold leading-tight">{selected.title}</DrawerTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {selected.createdAt ? formatDate(selected.createdAt) : ""}
                      {selected.type && (
                        <Badge variant="outline" className="text-[10px] uppercase ml-2">{selected.type}</Badge>
                      )}
                    </p>
                  </div>
                </div>
              );
            })()}
          </DrawerHeader>

          {selected && (
            <div className="px-4 pb-8 pt-4 space-y-5">
              <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                {selected.message}
              </p>

              <div className="space-y-2">
                {selected.type === "billing" && selected.relatedId && (
                  <Button
                    className="w-full h-12 rounded-2xl font-semibold"
                    onClick={() => {
                      setSelected(null);
                      setLocation(`/platform/billing/${selected.relatedId}`);
                    }}
                    data-testid="btn-make-payment"
                  >
                    <Receipt className="w-4 h-4 mr-2" />
                    View Invoice & Pay
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-2xl font-semibold"
                  onClick={() => setSelected(null)}
                  data-testid="btn-close-notification"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

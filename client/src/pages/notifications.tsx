import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Notifications() {
  const queryClient = useQueryClient();
  const { data: notifications = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/user/notifications"] });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/user/notifications/read-all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/notifications"] });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/user/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/notifications"] });
    },
  });

  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-display font-bold">Notifications</h1>
        </div>
        {notifications.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            data-testid="button-mark-all-read"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-4 flex gap-4">
                <Skeleton className="h-2 w-2 rounded-full mt-1 shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : notifications.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No notifications</p>
            <p className="text-sm">You're all caught up!</p>
          </div>
        ) : (
          notifications.map((n: any) => (
            <Card
              key={n.id}
              className={`border-border/50 transition-colors cursor-pointer ${n.isRead ? 'bg-card/30' : 'bg-primary/5 border-primary/20'}`}
              onClick={() => !n.isRead && markReadMutation.mutate(n.id)}
              data-testid={`card-notification-${n.id}`}
            >
              <CardContent className="p-4 flex gap-4">
                <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.isRead ? 'bg-muted' : 'bg-primary shadow-[0_0_8px_hsl(var(--primary))]'}`} />
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-sm font-bold ${n.isRead ? 'text-foreground/80' : 'text-foreground'}`}>{n.title}</h3>
                    <span className="text-[10px] text-muted-foreground">
                      {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

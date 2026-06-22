import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Phone, Mail, Globe, Plus, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useWsEvent } from "@/hooks/use-websocket";

export default function Support() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [messageInput, setMessageInput] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: tickets = [], isLoading: ticketsLoading } = useQuery<any[]>({ queryKey: ["/api/support/tickets"] });

  const activeTicket = selectedTicketId || (tickets.length > 0 ? tickets[0]?.id : null);

  const { data: messages = [], isLoading: messagesLoading } = useQuery<any[]>({
    queryKey: ["/api/support/tickets/" + activeTicket + "/messages"],
    enabled: !!activeTicket,
  });

  const activeTicketRef = useRef(activeTicket);
  activeTicketRef.current = activeTicket;

  // Real-time: append incoming admin replies
  useWsEvent("support_message_to_user", (data) => {
    if (data.ticketId === activeTicketRef.current) {
      queryClient.setQueryData(
        ["/api/support/tickets/" + activeTicketRef.current + "/messages"],
        (old: any[]) => (old ? [...old, data.message] : [data.message])
      );
    }
    // Refresh ticket list to update last activity
    queryClient.invalidateQueries({ queryKey: ["/api/support/tickets"] });
  });

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createTicketMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/support/tickets", { subject: "Support Request" }),
    onSuccess: async (res) => {
      const ticket = await res.json();
      setSelectedTicketId(ticket.id);
      toast({ title: "Conversation Started" });
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: (msg: string) => apiRequest("POST", `/api/support/tickets/${activeTicket}/messages`, { message: msg }),
    onSuccess: () => {
      setMessageInput("");
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets/" + activeTicket + "/messages"] });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Send Failed", description: err.message });
    },
  });

  const handleSend = () => {
    if (!messageInput.trim()) return;
    if (!activeTicket) {
      createTicketMutation.mutate();
      return;
    }
    sendMessageMutation.mutate(messageInput.trim());
  };

  return (
    <div className="container p-4 md:p-6 space-y-6 max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Support Center</h1>
        <Badge variant="secondary" className="bg-success/10 text-success border-success/20">Online</Badge>
      </div>

      <div className="grid md:grid-cols-[1fr,300px] gap-6 flex-1 min-h-0">
        <Card className="flex flex-col border-border/50 bg-card/30">
          <CardHeader className="border-b border-border/50 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/20 text-primary">S</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-sm">Live Support Agent</CardTitle>
                  <p className="text-[10px] text-muted-foreground italic">Usually responds in minutes</p>
                </div>
              </div>
              {tickets.length > 0 && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => createTicketMutation.mutate()}
                  disabled={createTicketMutation.isPending}
                  data-testid="button-new-ticket"
                >
                  <Plus className="w-3 h-3 mr-1" /> New
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {ticketsLoading || messagesLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-12 w-2/3 ml-auto" />
              </div>
            ) : !activeTicket ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <MessageSquare className="w-12 h-12 text-muted-foreground opacity-30" />
                <p className="text-muted-foreground">No conversations yet</p>
                <Button 
                  onClick={() => createTicketMutation.mutate()}
                  disabled={createTicketMutation.isPending}
                  data-testid="button-start-conversation"
                >
                  {createTicketMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                  Start New Conversation
                </Button>
              </div>
            ) : messages.length === 0 ? (
              <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-foreground">
                Hello! How can we help you today?
              </div>
            ) : (
              <>
                {(messages as any[]).map((msg: any) => (
                  <div
                    key={msg.id}
                    className={msg.isAdmin === false
                      ? "bg-primary p-3 rounded-2xl rounded-tr-none max-w-[80%] ml-auto text-sm text-primary-foreground"
                      : "bg-muted/50 p-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-foreground"
                    }
                    data-testid={`message-${msg.id}`}
                  >
                    {msg.message}
                    <p className="text-[10px] opacity-50 mt-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </CardContent>
          <div className="p-4 border-t border-border/50 flex gap-2">
            <Input 
              placeholder="Type your message..." 
              className="bg-background"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              data-testid="input-support-message"
            />
            <Button 
              size="icon" 
              onClick={handleSend}
              disabled={sendMessageMutation.isPending || !messageInput.trim()}
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </Card>

        <div className="space-y-4 hidden md:block">
          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-sm">Contact Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">support@alphamarkets.com</span>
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

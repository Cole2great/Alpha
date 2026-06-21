import { useEffect, useRef } from "react";

type WsHandler = (data: any) => void;

class WsManager {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<WsHandler>>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingSubscriptions: string[] = [];

  connect() {
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) return;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    this.ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    this.ws.onopen = () => {
      if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
      const token = localStorage.getItem("accessToken");
      if (token) this.ws!.send(JSON.stringify({ type: "auth", token }));
      if (this.pendingSubscriptions.length > 0) {
        this.ws!.send(JSON.stringify({ type: "subscribe", symbols: this.pendingSubscriptions }));
      }
    };

    this.ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        this.listeners.get(data.type)?.forEach(h => h(data));
        this.listeners.get("*")?.forEach(h => h(data));
      } catch {}
    };

    this.ws.onclose = () => {
      this.ws = null;
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => this.connect(), 3000);
    };

    this.ws.onerror = () => { this.ws?.close(); };
  }

  send(data: object): boolean {
    if (this.ws?.readyState === 1) {
      this.ws.send(JSON.stringify(data));
      return true;
    }
    return false;
  }

  subscribe(symbols: string[]) {
    this.pendingSubscriptions = symbols;
    this.send({ type: "subscribe", symbols });
  }

  reauth() {
    const token = localStorage.getItem("accessToken");
    if (token) this.send({ type: "auth", token });
  }

  on(type: string, handler: WsHandler): () => void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(handler);
    return () => { this.listeners.get(type)?.delete(handler); };
  }
}

export const wsManager = new WsManager();

export function useWsEvent(type: string, handler: WsHandler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    wsManager.connect();
    return wsManager.on(type, (data) => ref.current(data));
  }, [type]);
}

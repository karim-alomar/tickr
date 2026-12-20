import { HISTORY_TIMEOUT, RECONNECT_DELAY } from "@/config/constants/market";
import type {
  ClientToServerEvents,
  HistoryRequest,
  PricePoint,
  Quote,
  ServerToClientEvents,
  StockSymbol,
} from "@tickr/shared";
import { RequestError } from "@/lib/request-error";
import { io, type Socket } from "socket.io-client";

type MarketSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export enum MarketStatus {
  Connecting = "connecting",
  Connected = "connected",
  Disconnected = "disconnected",
}

export type LiveQuote = Quote & { direction: "up" | "down" | null };

export type MarketClient = ReturnType<typeof createMarketClient>;

export function createMarketClient(url: string) {
  let socket: MarketSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let status: MarketStatus = MarketStatus.Connecting;
  const quotes = new Map<StockSymbol, LiveQuote>();
  let quoteList: readonly LiveQuote[] = [];
  const trends = new Map<StockSymbol, readonly number[]>();
  const listeners = new Set<() => void>();

  function notify() {
    for (const listener of listeners) listener();
  }

  function setStatus(next: MarketStatus) {
    if (status === next) return;
    status = next;
    notify();
  }

  function saveQuote(quote: Quote) {
    const previous = quotes.get(quote.symbol);
    const difference = previous ? quote.price - previous.price : 0;
    const direction = difference === 0 ? null : difference > 0 ? "up" : "down";
    quotes.set(quote.symbol, { ...quote, direction });
  }

  function connect() {
    if (socket) return;
    const current: MarketSocket = io(url, {
      reconnectionDelayMax: RECONNECT_DELAY,
    });
    socket = current;

    current.on("connect", () => setStatus(MarketStatus.Connected));
    current.on("connect_error", () => setStatus(MarketStatus.Disconnected));
    current.on("disconnect", (reason) => {
      setStatus(MarketStatus.Disconnected);
      if (reason === "io server disconnect") {
        reconnectTimer = setTimeout(() => current.connect(), RECONNECT_DELAY);
      }
    });
    current.on("market:snapshot", (snapshot) => {
      snapshot.quotes.forEach(saveQuote);
      for (const { symbol } of snapshot.quotes) {
        trends.set(symbol, snapshot.trends[symbol]);
      }
      quoteList = [...quotes.values()];
      notify();
    });
    current.on("market:quotes", (changed) => {
      changed.forEach(saveQuote);
      quoteList = [...quotes.values()];
      notify();
    });
  }

  function disconnect() {
    clearTimeout(reconnectTimer);
    socket?.removeAllListeners();
    socket?.disconnect();
    socket = null;
    setStatus(MarketStatus.Connecting);
  }

  async function getHistory(request: HistoryRequest): Promise<PricePoint[]> {
    try {
      if (!socket) throw new Error("The market client is not connected");
      const response = await socket
        .timeout(HISTORY_TIMEOUT)
        .emitWithAck("market:history", request);
      if (!response.ok) {
        throw new Error(`Price history failed: ${response.error}`);
      }
      return response.points;
    } catch (error) {
      throw new RequestError("", undefined, error);
    }
  }

  return {
    connect,
    disconnect,
    getHistory,
    getStatus: () => status,
    getQuote: (symbol: StockSymbol) => quotes.get(symbol) ?? null,
    getQuotes: () => quoteList,
    getTrend: (symbol: StockSymbol) => trends.get(symbol) ?? null,
    hasQuotes: () => quotes.size > 0,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

import {
  type ClientToServerEvents,
  type HistoryRequest,
  type HistoryResponse,
  isPeriod,
  isStockSymbol,
  type ServerToClientEvents,
} from "@tickr/shared";
import { createServer } from "node:http";
import { Server } from "socket.io";
import type { MarketDataProvider } from "./providers/provider";

type MarketServerOptions = {
  provider: MarketDataProvider;
  webOrigins: string[];
};

function isHistoryRequest(value: unknown): value is HistoryRequest {
  if (typeof value !== "object" || value === null) return false;
  const { symbol, period } = value as Record<string, unknown>;
  return isStockSymbol(symbol) && isPeriod(period);
}

export function createMarketServer({
  provider,
  webOrigins,
}: MarketServerOptions) {
  const http = createServer((request, response) => {
    const isHealthCheck = request.url === "/health";
    response
      .writeHead(isHealthCheck ? 200 : 404)
      .end(isHealthCheck ? "ok" : "");
  });
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(http, {
    cors: { origin: webOrigins },
  });

  async function readHistory(request: unknown): Promise<HistoryResponse> {
    if (!isHistoryRequest(request)) {
      return { ok: false, error: "invalid_request" };
    }
    try {
      const points = await provider.getHistory(request.symbol, request.period);
      return { ok: true, points };
    } catch (error) {
      console.error("Could not read price history", error);
      return { ok: false, error: "unavailable" };
    }
  }

  io.on("connection", async (socket) => {
    socket.on("market:history", async (request, respond) => {
      if (typeof respond === "function") respond(await readHistory(request));
    });

    try {
      socket.emit("market:snapshot", await provider.getSnapshot());
    } catch (error) {
      console.error("Could not read the market snapshot", error);
      socket.disconnect(true);
    }
  });

  const unsubscribe = provider.subscribe((quotes) => {
    io.emit("market:quotes", quotes);
  });

  return {
    listen: (port: number) =>
      http.listen(port, () => {
        console.log(`Market server listening on port ${port}`);
      }),
    close: async () => {
      unsubscribe();
      provider.close();
      await io.close();
    },
  };
}

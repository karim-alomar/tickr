import type {
  ClientToServerEvents,
  HistoryResponse,
  ServerToClientEvents,
} from "@tickr/shared";
import { createServer } from "node:http";
import { Server } from "socket.io";
import type { MarketDataProvider } from "./providers/provider";
import { historyRequestSchema } from "./schemas/history";

type MarketServerOptions = {
  provider: MarketDataProvider;
  webOrigins: string[];
};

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
    const parsed = historyRequestSchema.safeParse(request);
    if (!parsed.success) return { ok: false, error: "invalid_request" };
    try {
      const { symbol, period } = parsed.data;
      const points = await provider.getHistory(symbol, period);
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

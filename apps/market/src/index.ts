import { env } from "./env";
import { createMockProvider } from "./providers/mock";
import { createMarketServer } from "./server";

const server = createMarketServer({
  provider: createMockProvider(),
  webOrigins: env.MARKET_WEB_ORIGINS,
});

server.listen(env.MARKET_PORT);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    void server.close().then(() => process.exit(0));
  });
}

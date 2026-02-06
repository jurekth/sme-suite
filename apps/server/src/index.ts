import { env } from "@sme-suite-prod/env/server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const app = new Hono();

console.log(env.CORS_ORIGIN);

app.use(logger());
app.use(
  "/*",
  cors({
    origin: env.CORS_ORIGIN,
    allowMethods: ["GET", "POST", "OPTIONS"],
  }),
);

app.get("/", (c) => {
  c.header("Content-Type", "text/plain");
  return c.text("Hello World! This time fr!");
});

export default app;

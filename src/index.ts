import type { PushEvent } from "./types";
import { Hono } from "hono";

const app = new Hono();
const secret = process.env.GH_WEBHOOK;
if (!secret) throw new Error("Required secret!");

async function signature(raw: string, sig: string | undefined) {
  const hasher =
    "sha256=" +
    new Bun.CryptoHasher("sha256", secret).update(raw).digest("hex");

  return sig === hasher;
}

app.post("/webhook", async (c) => {
  const raw = await c.req.text();
  const sig = c.req.header("x-hub-signature-256");
  const signed = await signature(raw, sig);

  if (!signed) return c.json({ error: "Invalid signature" }, 401);
  const payload = (await c.req.json()) as PushEvent;

  const result = c.json({
    payload: {
      name: payload.repository.full_name,

      commit: {
        message: payload.head_commit?.message,
        url: payload.head_commit?.url,
      },
    },
  });

  console.log(result);
  return c.body(null, 204);
});

app.get("/health", (c) => c.text("ok"));

export default {
  port: 3000,
  fetch: app.fetch,
};

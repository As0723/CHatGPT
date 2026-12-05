import "dotenv/config";
import express from "express";
import { z } from "zod";
import { randomUUID } from "node:crypto";

const app = express();
app.use(express.json({ limit: "256kb" }));
const orders = new Map<string, { id: string; amount: number; subject: string; status: "PENDING" }>();
const orderInput = z.object({ amount: z.number().positive().max(1000000), subject: z.string().trim().min(1).max(128) });

app.get("/health", (_req, res) => res.json({ ok: true, service: "alipay-merchant-node" }));
app.post("/api/orders", (req, res) => {
  const parsed = orderInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_ORDER", details: parsed.error.flatten() });
  const order = { id: randomUUID(), ...parsed.data, status: "PENDING" as const };
  orders.set(order.id, order);
  return res.status(201).json(order);
});
app.post("/api/orders/:id/pay", (req, res) => {
  if (!orders.has(req.params.id)) return res.status(404).json({ error: "ORDER_NOT_FOUND" });
  return res.status(501).json({ error: "ALIPAY_PRODUCT_CONTRACT_NOT_CONFIGURED", message: "Real payment is disabled until the exact merchant-product API and signing requirements are verified." });
});
app.post("/api/alipay/notify", (_req, res) => res.status(501).send("Notification processing is disabled until signature verification and product-specific fields are implemented."));

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Node backend listening on ${port}`));

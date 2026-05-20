import { Router } from "express";
import { db, sessionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { getUncachableStripeClient } from "../stripeClient.js";

const router = Router();

function getBaseUrl(): string {
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  return domain ? `https://${domain}` : "http://localhost";
}

router.post("/checkout", async (req, res) => {
  const { sessionId, priceId } = req.body as { sessionId?: string; priceId?: string };
  if (!sessionId || !priceId) {
    res.status(400).json({ ok: false, error: "sessionId and priceId are required" });
    return;
  }
  try {
    const stripe = await getUncachableStripeClient();
    const base = getBaseUrl();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: "subscription",
      success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}&plan_session=${encodeURIComponent(sessionId)}`,
      cancel_url: `${base}/editor`,
      client_reference_id: sessionId,
    });
    res.json({ ok: true, url: session.url });
  } catch (err: unknown) {
    req.log.error({ err }, "checkout error");
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ ok: false, error: msg });
  }
});

router.post("/activate", async (req, res) => {
  const { checkoutSessionId, sessionId } = req.body as {
    checkoutSessionId?: string;
    sessionId?: string;
  };
  if (!checkoutSessionId || !sessionId) {
    res.status(400).json({ ok: false, error: "checkoutSessionId and sessionId are required" });
    return;
  }
  try {
    const stripe = await getUncachableStripeClient();
    const cs = await stripe.checkout.sessions.retrieve(checkoutSessionId);
    if (cs.payment_status !== "paid" && cs.status !== "complete") {
      res.status(400).json({ ok: false, error: "Payment not completed" });
      return;
    }
    const customerId =
      typeof cs.customer === "string" ? cs.customer : (cs.customer as { id: string } | null)?.id ?? null;
    const subscriptionId =
      typeof cs.subscription === "string"
        ? cs.subscription
        : (cs.subscription as { id: string } | null)?.id ?? null;

    await db
      .insert(sessionsTable)
      .values({ id: sessionId, stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId })
      .onConflictDoUpdate({
        target: sessionsTable.id,
        set: { stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId },
      });

    res.json({ ok: true, isPro: true });
  } catch (err: unknown) {
    req.log.error({ err }, "activate error");
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ ok: false, error: msg });
  }
});

router.get("/plan", async (req, res) => {
  const { sessionId } = req.query as { sessionId?: string };
  if (!sessionId) {
    res.json({ ok: true, isPro: false });
    return;
  }
  try {
    const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
    if (!session?.stripeSubscriptionId) {
      res.json({ ok: true, isPro: false });
      return;
    }
    let isPro = false;
    try {
      const result = await db.execute(
        sql`SELECT status FROM stripe.subscriptions WHERE id = ${session.stripeSubscriptionId} LIMIT 1`
      );
      const sub = result.rows[0] as { status?: string } | undefined;
      isPro = sub?.status === "active" || sub?.status === "trialing";
    } catch {
      isPro = !!session.stripeSubscriptionId;
    }
    res.json({ ok: true, isPro });
  } catch (err: unknown) {
    req.log.error({ err }, "plan check error");
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ ok: false, error: msg });
  }
});

router.post("/portal", async (req, res) => {
  const { sessionId } = req.body as { sessionId?: string };
  if (!sessionId) {
    res.status(400).json({ ok: false, error: "sessionId required" });
    return;
  }
  try {
    const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
    if (!session?.stripeCustomerId) {
      res.status(404).json({ ok: false, error: "No subscription found" });
      return;
    }
    const stripe = await getUncachableStripeClient();
    const portal = await stripe.billingPortal.sessions.create({
      customer: session.stripeCustomerId,
      return_url: `${getBaseUrl()}/editor`,
    });
    res.json({ ok: true, url: portal.url });
  } catch (err: unknown) {
    req.log.error({ err }, "portal error");
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ ok: false, error: msg });
  }
});

router.get("/prices", async (_req, res) => {
  try {
    const result = await db.execute(sql`
      SELECT pr.id, pr.unit_amount, pr.currency, pr.recurring
      FROM stripe.prices pr
      JOIN stripe.products p ON pr.product = p.id
      WHERE p.name = 'ScreenCraft Pro' AND pr.active = true AND p.active = true
      ORDER BY pr.unit_amount ASC
    `);
    res.json({ ok: true, prices: result.rows });
  } catch {
    res.json({ ok: true, prices: [] });
  }
});

export default router;

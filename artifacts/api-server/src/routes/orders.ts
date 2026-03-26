import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db";
import { eq, ilike, desc, and, sql, or } from "drizzle-orm";

const router: IRouter = Router();

function generateOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

router.get("/", async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (status && typeof status === "string") {
      conditions.push(eq(ordersTable.orderStatus, status));
    }
    if (search && typeof search === "string") {
      conditions.push(
        or(
          ilike(ordersTable.orderId, `%${search}%`),
          ilike(ordersTable.customerName, `%${search}%`),
          ilike(ordersTable.phone, `%${search}%`)
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [orders, totalResult] = await Promise.all([
      db.select().from(ordersTable).where(where).orderBy(desc(ordersTable.createdAt)).limit(limitNum).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(where),
    ]);

    const total = Number(totalResult[0]?.count || 0);

    res.json({
      orders: orders.map(o => ({
        ...o,
        subtotal: Number(o.subtotal),
        deliveryCharge: Number(o.deliveryCharge),
        total: Number(o.total),
        discount: Number(o.discount),
      })),
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    req.log.error({ err }, "Error listing orders");
    res.status(500).json({ error: "Failed to list orders" });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const orderId = generateOrderId();

    const [order] = await db.insert(ordersTable).values({
      ...data,
      orderId,
      subtotal: String(data.subtotal),
      deliveryCharge: String(data.deliveryCharge),
      total: String(data.total),
      discount: String(data.discount || 0),
      orderStatus: "pending",
    }).returning();

    res.status(201).json({
      ...order,
      subtotal: Number(order.subtotal),
      deliveryCharge: Number(order.deliveryCharge),
      total: Number(order.total),
      discount: Number(order.discount),
    });
  } catch (err) {
    req.log.error({ err }, "Error creating order");
    res.status(500).json({ error: "Failed to create order" });
  }
});

router.get("/track/:orderId", async (req, res) => {
  try {
    const normalized = req.params.orderId
      .trim()
      .replace(/[\r\n\s]+/g, "")
      .replace(/^#+/, "")
      .toUpperCase();

    const [order] = await db.select().from(ordersTable)
      .where(ilike(ordersTable.orderId, normalized))
      .limit(1);

    if (!order) return res.status(404).json({ error: "Order not found" });

    return res.json({
      ...order,
      subtotal: Number(order.subtotal),
      deliveryCharge: Number(order.deliveryCharge),
      total: Number(order.total),
      discount: Number(order.discount),
    });
  } catch (err) {
    req.log.error({ err }, "Error tracking order");
    return res.status(500).json({ error: "Failed to track order" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [order] = await db.select().from(ordersTable)
      .where(eq(ordersTable.id, Number(req.params.id)))
      .limit(1);

    if (!order) return res.status(404).json({ error: "Order not found" });

    return res.json({
      ...order,
      subtotal: Number(order.subtotal),
      deliveryCharge: Number(order.deliveryCharge),
      total: Number(order.total),
      discount: Number(order.discount),
    });
  } catch (err) {
    req.log.error({ err }, "Error getting order");
    return res.status(500).json({ error: "Failed to get order" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const [order] = await db.update(ordersTable)
      .set({ orderStatus, updatedAt: new Date() })
      .where(eq(ordersTable.id, Number(req.params.id)))
      .returning();

    if (!order) return res.status(404).json({ error: "Order not found" });

    return res.json({
      ...order,
      subtotal: Number(order.subtotal),
      deliveryCharge: Number(order.deliveryCharge),
      total: Number(order.total),
      discount: Number(order.discount),
    });
  } catch (err) {
    req.log.error({ err }, "Error updating order status");
    return res.status(500).json({ error: "Failed to update order" });
  }
});

export default router;

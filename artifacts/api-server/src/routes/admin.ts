import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { adminsTable, ordersTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import type { Request, Response, NextFunction } from "express";

const router: IRouter = Router();

declare module "express-serve-static-core" {
  interface Request {
    session?: {
      adminId?: number;
    };
  }
}

async function ensureDefaultAdmin() {
  const existing = await db.select().from(adminsTable).limit(1);
  if (existing.length === 0) {
    const hash = await bcrypt.hash("admin123", 10);
    await db.insert(adminsTable).values({
      email: "admin@sundarbonorganic.com",
      password: hash,
      name: "Admin",
      role: "admin",
    });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.adminId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  return next();
}

router.post("/login", async (req, res) => {
  try {
    await ensureDefaultAdmin();
    const { email, password } = req.body;

    const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.email, email)).limit(1);

    if (!admin || !admin.active) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (req.session) {
      req.session.adminId = admin.id;
    }

    return res.json({
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Error during login");
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (req, res) => {
  if (req.session) {
    req.session.adminId = undefined;
  }
  res.json({ success: true, message: "Logged out" });
});

router.get("/me", async (req, res) => {
  try {
    if (!req.session?.adminId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, req.session.adminId)).limit(1);

    if (!admin) return res.status(401).json({ error: "Admin not found" });

    return res.json({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting admin me");
    return res.status(500).json({ error: "Failed" });
  }
});

router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const [
      totalProductsResult,
      totalOrdersResult,
      statusCountsResult,
      revenueResult,
      recentOrders,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(productsTable),
      db.select({ count: sql<number>`count(*)::int` }).from(ordersTable),
      db.select({
        status: ordersTable.orderStatus,
        count: sql<number>`count(*)::int`,
      }).from(ordersTable).groupBy(ordersTable.orderStatus),
      db.select({
        total: sql<number>`coalesce(sum(total::numeric), 0)::float`,
      }).from(ordersTable).where(sql`order_status != 'cancelled'`),
      db.select().from(ordersTable).orderBy(sql`created_at desc`).limit(5),
    ]);

    const statusMap: Record<string, number> = {};
    for (const row of statusCountsResult) {
      statusMap[row.status] = row.count;
    }

    res.json({
      totalProducts: totalProductsResult[0]?.count || 0,
      totalOrders: totalOrdersResult[0]?.count || 0,
      pendingOrders: statusMap["pending"] || 0,
      confirmedOrders: statusMap["confirmed"] || 0,
      processingOrders: statusMap["processing"] || 0,
      shippedOrders: statusMap["shipped"] || 0,
      deliveredOrders: statusMap["delivered"] || 0,
      cancelledOrders: statusMap["cancelled"] || 0,
      totalRevenue: revenueResult[0]?.total || 0,
      recentOrders: recentOrders.map(o => ({
        ...o,
        subtotal: Number(o.subtotal),
        deliveryCharge: Number(o.deliveryCharge),
        total: Number(o.total),
        discount: Number(o.discount),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Error getting stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function getOrCreateSettings() {
  const existing = await db.select().from(settingsTable).limit(1);
  if (existing.length > 0) return existing[0];

  const [settings] = await db.insert(settingsTable).values({
    brandName: "সুন্দরবন অর্গানিক",
    phone: "+880 1700-000000",
    whatsapp: "8801700000000",
    email: "info@sundarbonorganic.com",
    address: "Dhaka, Bangladesh",
    announcementText: "বিশেষ অফার: ৫০০ টাকার উপরে অর্ডারে ফ্রি ডেলিভারি!",
    announcementActive: true,
    deliveryChargeDhaka: "60",
    deliveryChargeOutside: "120",
    freeDeliveryAbove: "1000",
  }).returning();
  return settings;
}

router.get("/", async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({
      ...settings,
      deliveryChargeDhaka: Number(settings.deliveryChargeDhaka),
      deliveryChargeOutside: Number(settings.deliveryChargeOutside),
      freeDeliveryAbove: settings.freeDeliveryAbove ? Number(settings.freeDeliveryAbove) : null,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting settings");
    res.status(500).json({ error: "Failed to get settings" });
  }
});

router.put("/", async (req, res) => {
  try {
    const existing = await db.select().from(settingsTable).limit(1);
    const data = req.body;
    const updates = {
      ...data,
      deliveryChargeDhaka: String(data.deliveryChargeDhaka),
      deliveryChargeOutside: String(data.deliveryChargeOutside),
      freeDeliveryAbove: data.freeDeliveryAbove != null ? String(data.freeDeliveryAbove) : null,
    };

    let settings;
    if (existing.length > 0) {
      [settings] = await db.update(settingsTable).set(updates).where(eq(settingsTable.id, existing[0].id)).returning();
    } else {
      [settings] = await db.insert(settingsTable).values(updates).returning();
    }

    res.json({
      ...settings,
      deliveryChargeDhaka: Number(settings.deliveryChargeDhaka),
      deliveryChargeOutside: Number(settings.deliveryChargeOutside),
      freeDeliveryAbove: settings.freeDeliveryAbove ? Number(settings.freeDeliveryAbove) : null,
    });
  } catch (err) {
    req.log.error({ err }, "Error updating settings");
    res.status(500).json({ error: "Failed to update settings" });
  }
});

export default router;

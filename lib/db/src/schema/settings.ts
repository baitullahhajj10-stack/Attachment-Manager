import { pgTable, serial, text, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  brandName: text("brand_name").notNull().default("সুন্দরবন অর্গানিক"),
  phone: text("phone").notNull().default("+880 1700-000000"),
  whatsapp: text("whatsapp").notNull().default("8801700000000"),
  email: text("email").notNull().default("info@sundarbonorganic.com"),
  address: text("address").notNull().default("Dhaka, Bangladesh"),
  logoUrl: text("logo_url"),
  heroBannerUrl: text("hero_banner_url"),
  facebookUrl: text("facebook_url"),
  instagramUrl: text("instagram_url"),
  youtubeUrl: text("youtube_url"),
  announcementText: text("announcement_text"),
  announcementActive: boolean("announcement_active").notNull().default(false),
  deliveryChargeDhaka: numeric("delivery_charge_dhaka", { precision: 10, scale: 2 }).notNull().default("60"),
  deliveryChargeOutside: numeric("delivery_charge_outside", { precision: 10, scale: 2 }).notNull().default("120"),
  freeDeliveryAbove: numeric("free_delivery_above", { precision: 10, scale: 2 }),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({
  id: true,
});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;

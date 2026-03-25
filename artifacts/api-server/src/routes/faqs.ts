import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { faqsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { active } = req.query;
    const results = active === "true"
      ? await db.select().from(faqsTable).where(eq(faqsTable.active, true)).orderBy(asc(faqsTable.order))
      : await db.select().from(faqsTable).orderBy(asc(faqsTable.order));
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Error listing FAQs");
    res.status(500).json({ error: "Failed to list FAQs" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [faq] = await db.insert(faqsTable).values(req.body).returning();
    res.status(201).json(faq);
  } catch (err) {
    req.log.error({ err }, "Error creating FAQ");
    res.status(500).json({ error: "Failed to create FAQ" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const [faq] = await db.update(faqsTable)
      .set(req.body)
      .where(eq(faqsTable.id, Number(req.params.id)))
      .returning();

    if (!faq) return res.status(404).json({ error: "FAQ not found" });
    return res.json(faq);
  } catch (err) {
    req.log.error({ err }, "Error updating FAQ");
    return res.status(500).json({ error: "Failed to update FAQ" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(faqsTable).where(eq(faqsTable.id, Number(req.params.id)));
    res.json({ success: true, message: "FAQ deleted" });
  } catch (err) {
    req.log.error({ err }, "Error deleting FAQ");
    res.status(500).json({ error: "Failed to delete FAQ" });
  }
});

export default router;

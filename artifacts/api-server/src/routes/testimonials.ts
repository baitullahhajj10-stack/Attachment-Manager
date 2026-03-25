import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { testimonialsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { active } = req.query;
    let query = db.select().from(testimonialsTable).orderBy(desc(testimonialsTable.createdAt));
    const results = active === "true"
      ? await db.select().from(testimonialsTable).where(eq(testimonialsTable.active, true)).orderBy(desc(testimonialsTable.createdAt))
      : await query;
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Error listing testimonials");
    res.status(500).json({ error: "Failed to list testimonials" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [testimonial] = await db.insert(testimonialsTable).values(req.body).returning();
    res.status(201).json(testimonial);
  } catch (err) {
    req.log.error({ err }, "Error creating testimonial");
    res.status(500).json({ error: "Failed to create testimonial" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const [testimonial] = await db.update(testimonialsTable)
      .set(req.body)
      .where(eq(testimonialsTable.id, Number(req.params.id)))
      .returning();

    if (!testimonial) return res.status(404).json({ error: "Testimonial not found" });
    return res.json(testimonial);
  } catch (err) {
    req.log.error({ err }, "Error updating testimonial");
    return res.status(500).json({ error: "Failed to update testimonial" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(testimonialsTable).where(eq(testimonialsTable.id, Number(req.params.id)));
    res.json({ success: true, message: "Testimonial deleted" });
  } catch (err) {
    req.log.error({ err }, "Error deleting testimonial");
    res.status(500).json({ error: "Failed to delete testimonial" });
  }
});

export default router;

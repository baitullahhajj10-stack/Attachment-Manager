import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { categoriesTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const categories = await db.select({
      category: categoriesTable,
      productCount: sql<number>`count(${productsTable.id})::int`,
    })
      .from(categoriesTable)
      .leftJoin(productsTable, eq(productsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id)
      .orderBy(categoriesTable.name);

    res.json(categories.map(({ category, productCount }) => ({
      ...category,
      productCount: productCount || 0,
    })));
  } catch (err) {
    req.log.error({ err }, "Error listing categories");
    res.status(500).json({ error: "Failed to list categories" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [category] = await db.insert(categoriesTable).values(req.body).returning();
    res.status(201).json({ ...category, productCount: 0 });
  } catch (err) {
    req.log.error({ err }, "Error creating category");
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const [category] = await db.update(categoriesTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(categoriesTable.id, Number(req.params.id)))
      .returning();

    if (!category) return res.status(404).json({ error: "Category not found" });
    return res.json({ ...category, productCount: 0 });
  } catch (err) {
    req.log.error({ err }, "Error updating category");
    return res.status(500).json({ error: "Failed to update category" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(categoriesTable).where(eq(categoriesTable.id, Number(req.params.id)));
    res.json({ success: true, message: "Category deleted" });
  } catch (err) {
    req.log.error({ err }, "Error deleting category");
    res.status(500).json({ error: "Failed to delete category" });
  }
});

export default router;

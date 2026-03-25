import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, desc, asc, sql, inArray } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { category, search, featured, bestSeller, active, sort, page = 1, limit = 12 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions: ReturnType<typeof eq>[] = [];

    if (active !== undefined) {
      conditions.push(eq(productsTable.active, active === "true"));
    } else {
      conditions.push(eq(productsTable.active, true));
    }

    if (featured === "true") conditions.push(eq(productsTable.featured, true));
    if (bestSeller === "true") conditions.push(eq(productsTable.bestSeller, true));

    if (search && typeof search === "string") {
      conditions.push(
        sql`(${productsTable.englishName} ILIKE ${"%" + search + "%"} OR ${productsTable.banglaName} ILIKE ${"%" + search + "%"})`
      );
    }

    if (category && typeof category === "string") {
      const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, category)).limit(1);
      if (cat.length > 0) {
        conditions.push(eq(productsTable.categoryId, cat[0].id));
      }
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    let orderBy;
    switch (sort) {
      case "price_asc":
        orderBy = asc(sql`${productsTable.price}::numeric`);
        break;
      case "price_desc":
        orderBy = desc(sql`${productsTable.price}::numeric`);
        break;
      case "popular":
        orderBy = desc(productsTable.bestSeller);
        break;
      default:
        orderBy = desc(productsTable.createdAt);
    }

    const [products, totalResult] = await Promise.all([
      db.select({
        product: productsTable,
        categoryName: categoriesTable.name,
      })
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(where)
        .orderBy(orderBy)
        .limit(limitNum)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(productsTable).where(where),
    ]);

    const total = Number(totalResult[0]?.count || 0);

    res.json({
      products: products.map(({ product, categoryName }) => ({
        ...product,
        price: Number(product.price),
        discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
        categoryName: categoryName ?? null,
      })),
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    req.log.error({ err }, "Error listing products");
    res.status(500).json({ error: "Failed to list products" });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const [product] = await db.insert(productsTable).values({
      ...data,
      price: String(data.price),
      discountPrice: data.discountPrice ? String(data.discountPrice) : null,
    }).returning();
    res.status(201).json({ ...product, price: Number(product.price), discountPrice: product.discountPrice ? Number(product.discountPrice) : null });
  } catch (err) {
    req.log.error({ err }, "Error creating product");
    res.status(500).json({ error: "Failed to create product" });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const result = await db.select({
      product: productsTable,
      categoryName: categoriesTable.name,
    })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.slug, req.params.slug))
      .limit(1);

    if (result.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const { product, categoryName } = result[0];
    return res.json({
      ...product,
      price: Number(product.price),
      discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
      categoryName: categoryName ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting product");
    return res.status(500).json({ error: "Failed to get product" });
  }
});

router.put("/:slug", async (req, res) => {
  try {
    const data = req.body;
    const updates: Record<string, unknown> = { ...data, updatedAt: new Date() };
    if (data.price !== undefined) updates.price = String(data.price);
    if (data.discountPrice !== undefined) updates.discountPrice = data.discountPrice ? String(data.discountPrice) : null;

    const [product] = await db.update(productsTable)
      .set(updates)
      .where(eq(productsTable.slug, req.params.slug))
      .returning();

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    return res.json({ ...product, price: Number(product.price), discountPrice: product.discountPrice ? Number(product.discountPrice) : null });
  } catch (err) {
    req.log.error({ err }, "Error updating product");
    return res.status(500).json({ error: "Failed to update product" });
  }
});

router.delete("/:slug", async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.slug, req.params.slug));
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    req.log.error({ err }, "Error deleting product");
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;

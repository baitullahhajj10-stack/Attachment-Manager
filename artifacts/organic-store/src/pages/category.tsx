import { useRoute } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function CategoryPage() {
  const [match, params] = useRoute("/category/:slug");
  const slug = params?.slug || "";

  const { data: categories } = useListCategories();
  const { data: productsData, isLoading } = useListProducts({ category: slug, limit: 24 });

  const category = categories?.find((c) => c.slug === slug);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/shop" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">
            <span className="bangla">{category?.banglaName || slug}</span>
            {category && <span className="text-muted-foreground text-xl ml-2">({category.name})</span>}
          </h1>
          {category?.description && <p className="text-muted-foreground mt-2">{category.description}</p>}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : productsData?.products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No products in this category yet.</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {productsData?.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  );
}

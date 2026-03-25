import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Gift, Star, Percent } from "lucide-react";

export default function ComboOffersPage() {
  const { data, isLoading } = useListProducts({ category: "combo-packs", limit: 20 });

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <section className="bg-gradient-to-br from-accent/20 to-primary/10 py-16">
          <div className="container mx-auto px-4 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="inline-flex items-center gap-2 bg-accent/20 text-accent-foreground rounded-full px-4 py-2 text-sm font-medium mb-4">
                <Gift className="w-4 h-4" />
                Special Combo Deals
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4"><span className="bangla">কম্বো অফার</span></h1>
              <p className="text-xl text-muted-foreground">Save more with our curated combo packs</p>
              <div className="flex justify-center gap-8 mt-8">
                <div className="text-center">
                  <Percent className="w-6 h-6 text-primary mx-auto mb-1" />
                  <p className="text-sm font-medium">Up to 20% Off</p>
                </div>
                <div className="text-center">
                  <Gift className="w-6 h-6 text-primary mx-auto mb-1" />
                  <p className="text-sm font-medium">Gift Ready Packs</p>
                </div>
                <div className="text-center">
                  <Star className="w-6 h-6 text-primary mx-auto mb-1" />
                  <p className="text-sm font-medium">Premium Quality</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-16 container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
            </div>
          ) : data?.products.length === 0 ? (
            <div className="text-center py-20">
              <Gift className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground text-lg">No combo offers available right now. Check back soon!</p>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {data?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

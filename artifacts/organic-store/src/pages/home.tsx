import { Link } from "wouter";
import { motion } from "framer-motion";
import { useListProducts, useListCategories, useListTestimonials, useGetSettings } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ShieldCheck, Leaf, Truck, Star, PackageOpen } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featuredData, isLoading: loadingFeatured, isError: featuredError } = useListProducts({ featured: true, limit: 8 });
  const { data: allProductsData, isLoading: loadingAll } = useListProducts(
    { active: true, limit: 8, sort: "newest" },
    { query: { enabled: (featuredData?.products?.length ?? 1) === 0 } }
  );
  const { data: categories, isLoading: loadingCategories, isError: categoriesError } = useListCategories();
  const { data: testimonials } = useListTestimonials({ active: true });
  const { data: settings } = useGetSettings();

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  // Use featured products; fall back to recent active products if no featured exist
  const featuredProducts = featuredData?.products ?? [];
  const showingFallback = !loadingFeatured && !featuredError && featuredProducts.length === 0;
  const displayProducts = showingFallback
    ? (allProductsData?.products ?? [])
    : featuredProducts;
  const productSectionTitle = showingFallback ? "Our Products" : "Featured Products";
  const isLoadingProducts = loadingFeatured || (showingFallback && loadingAll);

  // Only show active categories
  const activeCategories = (categories ?? []).filter(c => c.active).slice(0, 6);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={settings?.heroBannerUrl || `${import.meta.env.BASE_URL}images/hero-bg.png`}
              alt="Organic products banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
          </div>
          
          <div className="container relative z-10 px-4 text-left">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl text-white"
            >
              <Badge className="bg-primary/80 text-primary-foreground border-none mb-6 px-4 py-1.5 text-sm backdrop-blur-sm">
                100% Natural & Organic
              </Badge>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                Pure Goodness <br/>
                <span className="text-accent font-serif italic font-normal">From Nature</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-xl leading-relaxed">
                Discover the finest organic honey, pure ghee, cold-pressed oils, and natural herbs sourced directly from trusted farmers across Bangladesh.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/shop">
                  <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg shadow-primary/20">
                    Shop Now <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/combo-offers">
                  <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-white/10 border-white/30 backdrop-blur-md text-white hover:bg-white hover:text-black transition-all">
                    View Combos
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-12 bg-card border-b border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: Leaf, title: "100% Organic", desc: "Certified pure and natural products" },
                { icon: ShieldCheck, title: "Quality Assured", desc: "Rigorous testing for best quality" },
                { icon: Truck, title: "Fast Delivery", desc: "Delivery across all Bangladesh" }
              ].map((feature, i) => (
                <motion.div 
                  key={i} 
                  {...fadeInUp} transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex items-center gap-4 p-6 rounded-2xl bg-background border border-border"
                >
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Shop by Category</h2>
              <div className="w-24 h-1 bg-accent mx-auto rounded-full" />
            </div>

            {loadingCategories ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
              </div>
            ) : categoriesError || activeCategories.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                {categoriesError ? "Failed to load categories." : "No categories available yet."}
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                {activeCategories.map((category, i) => (
                  <motion.div key={category.id} {...fadeInUp} transition={{ duration: 0.5, delay: i * 0.05 }}>
                    <Link href={`/category/${category.slug}`}>
                      <div className="group text-center cursor-pointer">
                        <div className="aspect-square rounded-full overflow-hidden bg-secondary mb-4 border-4 border-card shadow-lg group-hover:border-primary transition-all duration-300 mx-auto w-[120px] md:w-[150px]">
                          <img 
                            src={category.image || `https://placehold.co/200x200/e8f5e9/2d6a4f?text=${encodeURIComponent(category.name)}`}
                            alt={category.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.dataset.fallback) {
                                target.dataset.fallback = "1";
                                target.src = `https://placehold.co/200x200/e8f5e9/2d6a4f?text=${encodeURIComponent(category.name)}`;
                              }
                            }}
                          />
                        </div>
                        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{category.name}</h3>
                        <p className="text-sm text-muted-foreground font-sans">{category.banglaName}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured / All Products */}
        <section className="py-24 bg-card border-y border-border">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{productSectionTitle}</h2>
                <div className="w-24 h-1 bg-primary rounded-full" />
                {showingFallback && (
                  <p className="text-sm text-muted-foreground mt-2">Browse our full collection of natural products.</p>
                )}
              </div>
              <Link href="/shop">
                <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
                  View All <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {isLoadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-[400px] rounded-2xl" />)}
              </div>
            ) : featuredError && !showingFallback ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground">Failed to load products. Please refresh the page.</p>
                <Link href="/shop" className="mt-4 inline-block">
                  <Button variant="outline">Browse Shop</Button>
                </Link>
              </div>
            ) : displayProducts.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center gap-4">
                <PackageOpen className="w-16 h-16 text-muted-foreground/40" />
                <p className="text-muted-foreground text-lg">No products available yet.</p>
                <Link href="/shop">
                  <Button variant="outline">Visit Shop</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayProducts.map((product, i) => (
                  <motion.div key={product.id} {...fadeInUp} transition={{ duration: 0.5, delay: i * 0.08 }}>
                    <ProductCard product={product} whatsappNumber={settings?.whatsapp} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Testimonials */}
        {testimonials && testimonials.length > 0 && (
          <section className="py-24 bg-background">
            <div className="container mx-auto px-4 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Happy Customers</h2>
              <div className="w-24 h-1 bg-accent mx-auto rounded-full mb-16" />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {testimonials.slice(0, 3).map((t, i) => (
                  <motion.div key={t.id} {...fadeInUp} transition={{ duration: 0.5, delay: i * 0.1 }} className="bg-card p-8 rounded-3xl shadow-lg border border-border text-left relative">
                    <div className="absolute top-8 right-8 text-accent opacity-20 text-6xl font-serif">"</div>
                    <div className="flex items-center gap-1 mb-6">
                      {[...Array(5)].map((_, star) => (
                        <Star key={star} className={`w-5 h-5 ${star < t.rating ? "text-accent fill-accent" : "text-muted"}`} />
                      ))}
                    </div>
                    <p className="text-muted-foreground text-lg mb-8 italic">"{t.review}"</p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center font-bold text-primary text-xl">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground">{t.name}</h4>
                        <p className="text-sm text-muted-foreground">{t.location}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

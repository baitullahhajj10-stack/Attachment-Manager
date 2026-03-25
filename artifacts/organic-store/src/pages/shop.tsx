import { useState } from "react";
import { useLocation } from "wouter";
import { useListProducts, useListCategories, useGetSettings } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, SlidersHorizontal } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Shop() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";
  
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [page, setPage] = useState(1);

  const { data: settings } = useGetSettings();
  const { data: categories } = useListCategories();
  
  const { data: productsData, isLoading } = useListProducts({
    search: search || undefined,
    category: category !== "all" ? category : undefined,
    sort: sort as any,
    page,
    limit: 12,
    active: true
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  const Sidebar = () => (
    <div className="space-y-8">
      <div>
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Filter className="w-5 h-5"/> Categories</h3>
        <div className="flex flex-col gap-2">
          <button 
            onClick={() => { setCategory("all"); setPage(1); }}
            className={`text-left px-4 py-2 rounded-lg transition-colors ${category === "all" ? "bg-primary text-primary-foreground font-medium shadow-md" : "hover:bg-secondary text-foreground"}`}
          >
            All Products
          </button>
          {categories?.filter(c => c.active).map(c => (
            <button 
              key={c.id}
              onClick={() => { setCategory(c.slug); setPage(1); }}
              className={`text-left px-4 py-2 rounded-lg transition-colors flex justify-between items-center ${category === c.slug ? "bg-primary text-primary-foreground font-medium shadow-md" : "hover:bg-secondary text-foreground"}`}
            >
              <span>{c.name}</span>
              <span className="text-xs bg-black/10 px-2 py-0.5 rounded-full">{c.productCount}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      
      <div className="bg-card border-b border-border py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold text-foreground mb-4">Our Products</h1>
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <form onSubmit={handleSearch} className="relative w-full max-w-md">
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="pl-10 h-12 rounded-xl"
              />
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </form>
            
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden h-12 flex-1"><SlidersHorizontal className="w-4 h-4 mr-2"/> Filters</Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader className="mb-6">
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <Sidebar />
                </SheetContent>
              </Sheet>

              <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
                <SelectTrigger className="w-[180px] h-12 rounded-xl">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest Arrivals</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 flex gap-8 flex-grow">
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-28">
            <Sidebar />
          </div>
        </aside>

        <div className="flex-grow">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[400px] rounded-2xl" />)}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="text-center py-24 bg-card rounded-2xl border border-border">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">No products found</h2>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or search query.</p>
              <Button onClick={() => { setSearch(""); setCategory("all"); setPage(1); }}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-12">
                {productsData?.products.map((product) => (
                  <ProductCard key={product.id} product={product} whatsappNumber={settings?.whatsapp} />
                ))}
              </div>
              
              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <Button 
                    variant="outline" 
                    disabled={page === 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center px-4 font-medium">
                    Page {page} of {productsData.totalPages}
                  </div>
                  <Button 
                    variant="outline" 
                    disabled={page === productsData.totalPages}
                    onClick={() => setPage(p => Math.min(productsData.totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

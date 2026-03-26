import { Link, useLocation } from "wouter";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, Menu, Search, X, Leaf } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetSettings } from "@workspace/api-client-react";

export function Navbar() {
  const { totalItems } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [_, setLocation] = useLocation();
  const { data: settings } = useGetSettings();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      {settings?.announcementActive && settings.announcementText && (
        <div className="bg-primary text-primary-foreground text-center py-2 px-4 text-sm font-medium">
          {settings.announcementText}
        </div>
      )}
      <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
            <Link href="/" className="flex items-center gap-2 hover-elevate rounded-lg p-1">
              {settings?.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.brandName || "Pure Valley BD"}
                  className="w-10 h-10 rounded-xl object-cover shadow-lg"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-lg">
                  <Leaf className="w-6 h-6" />
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-bold text-xl leading-tight text-foreground">
                  {settings?.brandName || "Pure Valley BD"}
                </span>
                <span className="text-xs text-primary font-semibold tracking-wider uppercase">
                  Organic
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8 font-medium">
            <Link href="/" className="text-foreground hover:text-primary transition-colors">Home</Link>
            <Link href="/shop" className="text-foreground hover:text-primary transition-colors">Shop</Link>
            <Link href="/combo-offers" className="text-foreground hover:text-primary transition-colors flex items-center gap-1">
              Combos <Badge variant="secondary" className="bg-accent text-accent-foreground border-none">Sale</Badge>
            </Link>
            <Link href="/about" className="text-foreground hover:text-primary transition-colors">About Us</Link>
            <Link href="/contact" className="text-foreground hover:text-primary transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-3 md:gap-6">
            <form onSubmit={handleSearch} className="hidden md:flex relative">
              <Input
                type="search"
                placeholder="Search organic products..."
                className="w-64 pl-10 pr-4 py-2 rounded-full border-2 bg-background focus-visible:ring-primary/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </form>
            
            <Link href="/cart" className="relative p-2 hover:bg-secondary rounded-full transition-colors">
              <ShoppingCart className="w-6 h-6 text-foreground" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 px-1.5 min-w-[20px] h-5 flex items-center justify-center rounded-full bg-accent text-accent-foreground border-none">
                  {totalItems}
                </Badge>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-[100%] left-0 w-full bg-card border-b border-border shadow-lg p-4 flex flex-col gap-4">
            <form onSubmit={handleSearch} className="relative w-full">
              <Input
                type="search"
                placeholder="Search products..."
                className="w-full pl-10 bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </form>
            <nav className="flex flex-col gap-2">
              {[
                { name: "Home", path: "/" },
                { name: "Shop", path: "/shop" },
                { name: "Combo Offers", path: "/combo-offers" },
                { name: "Track Order", path: "/track-order" },
                { name: "About Us", path: "/about" },
                { name: "Contact", path: "/contact" },
              ].map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className="px-4 py-3 text-lg font-medium text-foreground hover:bg-secondary rounded-xl transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

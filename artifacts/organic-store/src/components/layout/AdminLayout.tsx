import { Link, useLocation } from "wouter";
import { ProtectedAdminRoute, useAdminAuth } from "@/contexts/AdminAuthContext";
import { 
  LayoutDashboard, Package, ShoppingCart, MessageSquare, 
  HelpCircle, Settings, LogOut, Tags, Menu, X, Leaf
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedAdminRoute>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </ProtectedAdminRoute>
  );
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { admin, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/categories", label: "Categories", icon: Tags },
    { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare },
    { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-secondary/20 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between bg-sidebar p-4 border-b border-border sticky top-0 z-50">
        <div className="flex items-center gap-2 text-primary font-bold text-xl">
          <Leaf className="w-6 h-6" /> Sundarban Admin
        </div>
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 left-0 h-screen w-64 bg-sidebar border-r border-border 
        flex flex-col z-40 transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="p-6 hidden md:flex items-center gap-3 border-b border-border">
          <div className="bg-primary p-2 rounded-lg text-white">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-none text-foreground">Sundarban</h2>
            <span className="text-xs font-semibold text-primary uppercase">Admin Panel</span>
          </div>
        </div>
        
        <div className="flex-grow py-6 px-4 overflow-y-auto">
          <nav className="space-y-1">
            {links.map((link) => {
              const active = link.exact ? location === link.href : location.startsWith(link.href);
              return (
                <Link key={link.href} href={link.href} onClick={() => setSidebarOpen(false)}>
                  <div className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all
                    ${active 
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }
                  `}>
                    <link.icon className="w-5 h-5" />
                    {link.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-background rounded-xl border border-border">
            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
              {admin?.name.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground truncate">{admin?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{admin?.email}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full text-destructive border-destructive/20 hover:bg-destructive hover:text-destructive-foreground" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        <div className="p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

import React, { createContext, useContext, useEffect } from 'react';
import { useAdminMe, useAdminLogout, type AdminInfo } from '@workspace/api-client-react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface AdminAuthContextType {
  admin: AdminInfo | null;
  isLoading: boolean;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: adminData, isLoading, refetch } = useAdminMe({
    query: {
      retry: false,
      staleTime: 5 * 60 * 1000,
    }
  });

  const logoutMutation = useAdminLogout({
    mutation: {
      onSuccess: () => {
        refetch();
        setLocation('/admin/login');
        toast({ title: 'Logged out successfully' });
      }
    }
  });

  return (
    <AdminAuthContext.Provider
      value={{
        admin: adminData ?? null,
        isLoading,
        logout: () => logoutMutation.mutate()
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return context;
}

export function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { admin, isLoading } = useAdminAuth();
  const [_, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !admin) {
      setLocation('/admin/login');
    }
  }, [admin, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!admin) return null;

  return <>{children}</>;
}

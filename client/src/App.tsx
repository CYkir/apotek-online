import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/hooks/use-auth";

// Auth
import LoginPage from "@/pages/auth/login";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import AdminObat from "@/pages/admin/obat";
import AdminKategori from "@/pages/admin/kategori";
import AdminSupplier from "@/pages/admin/supplier";
import AdminStokMasuk from "@/pages/admin/stok-masuk";
import AdminLaporan from "@/pages/admin/laporan";

// Kasir Pages
import KasirPOS from "@/pages/kasir/pos";

// Loader Component
function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );
}

// Protected Route Component
function ProtectedRoute({ 
  component: Component, 
  allowedRoles 
}: { 
  component: React.ComponentType<any>, 
  allowedRoles: ('admin' | 'kasir')[] 
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Loader />;

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (!allowedRoles.includes(user.role as any)) {
    // Redirect to appropriate home based on role
    return <Redirect to={user.role === 'admin' ? '/admin' : '/kasir'} />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={() => <Redirect to="/auth" />} />
      <Route path="/auth" component={LoginPage} />

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} allowedRoles={['admin']} />
      </Route>
      <Route path="/admin/obat">
        <ProtectedRoute component={AdminObat} allowedRoles={['admin']} />
      </Route>
      <Route path="/admin/kategori">
        <ProtectedRoute component={AdminKategori} allowedRoles={['admin']} />
      </Route>
      <Route path="/admin/supplier">
        <ProtectedRoute component={AdminSupplier} allowedRoles={['admin']} />
      </Route>
      <Route path="/admin/stok-masuk">
        <ProtectedRoute component={AdminStokMasuk} allowedRoles={['admin']} />
      </Route>
      <Route path="/admin/laporan">
        <ProtectedRoute component={AdminLaporan} allowedRoles={['admin']} />
      </Route>

      {/* Kasir Routes */}
      <Route path="/kasir">
        <ProtectedRoute component={KasirPOS} allowedRoles={['kasir']} />
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

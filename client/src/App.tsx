import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import CruiseSearch from "@/pages/cruise-search";
import CruiseDetail from "@/pages/cruise-detail";
import AdminDashboard from "@/pages/admin";
import AdminCruiseLines from "@/pages/admin-cruise-lines";
import AdminCruiseImport from "@/pages/admin-cruise-import";
import AdminLogin from "@/pages/admin-login";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/search" component={CruiseSearch} />
          <Route path="/cruise/:id" component={CruiseDetail} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/search" component={CruiseSearch} />
          <Route path="/cruise/:id" component={CruiseDetail} />
        </>
      )}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/cruise-lines" component={AdminCruiseLines} />
      <Route path="/admin/cruise-import" component={AdminCruiseImport} />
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

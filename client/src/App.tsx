import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import FloatingChatbot from "@/components/floating-chatbot";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import CruiseSearch from "@/pages/cruise-search";
import CruiseDetail from "@/pages/cruise-detail";
import AdminDashboard from "@/pages/admin";
import AdminCruiseLines from "@/pages/admin-cruise-lines";
import AdminCruiseImport from "@/pages/admin-cruise-import";
import AdminLogin from "@/pages/admin-login";
import AdminShips from "@/pages/admin-ships";
import AdminDestinations from "@/pages/admin-destinations";
import AdminItineraries from "@/pages/admin-itineraries";
import AdminSailings from "@/pages/admin-sailings";
import AdminSailingsEdit from "@/pages/admin-sailings-edit";
import AdminBookings from "@/pages/admin-bookings";
import AdminBloggers from "@/pages/admin-bloggers";
import AdminChatbotQA from "@/pages/admin-chatbot-qa";
import BloggerProfile from "@/pages/blogger-profile";
import MyBookings from "@/pages/my-bookings";
import Chatbot from "@/pages/chatbot";
import Payment from "@/pages/payment";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/search" component={CruiseSearch} />
          <Route path="/cruise/:id" component={CruiseDetail} />
          <Route path="/bookings" component={MyBookings} />
          <Route path="/chatbot" component={Chatbot} />
          <Route path="/payment" component={Payment} />
          <Route path="/blogger/:id" component={BloggerProfile} />
        </>
      ) : !isAuthenticated ? (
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
          <Route path="/blogger/:id" component={BloggerProfile} />
          <Route path="/bookings" component={MyBookings} />
          <Route path="/chatbot" component={Chatbot} />
          <Route path="/payment" component={Payment} />
        </>
      )}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/cruise-lines" component={AdminCruiseLines} />
      <Route path="/admin/cruise-import" component={AdminCruiseImport} />
      <Route path="/admin/ships" component={AdminShips} />
      <Route path="/admin/destinations" component={AdminDestinations} />
      <Route path="/admin/itineraries" component={AdminItineraries} />
      <Route path="/admin/sailings" component={AdminSailings} />
      <Route path="/admin/sailings/:id/edit" component={AdminSailingsEdit} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/bloggers" component={AdminBloggers} />
      <Route path="/admin/chatbot-qa" component={AdminChatbotQA} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <div className="relative">
          <Router />
          <FloatingChatbot />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

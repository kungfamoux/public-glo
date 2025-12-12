import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { useEffect } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Properties from "./pages/Properties";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DashboardProperties from "./pages/DashboardProperties";
import PropertyUpload from "./pages/PropertyUpload";
import PropertyDetails from "./pages/PropertyDetails";
import RealtorPage from "./pages/RealtorPage";
import PersonalProfile from "./pages/PersonalProfile";
import CompanyProfile from "./pages/CompanyProfile";
import ProfileView from "./pages/ProfileView";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminProperties from "./pages/AdminProperties";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Scroll to top and handle page transitions
const ScrollToTop = () => {
  const location = useLocation();
  
  useEffect(() => {
    // Smooth scroll to top on route change
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Add a slight delay for smooth transition feel
    const pageElement = document.querySelector('.page-transition') as HTMLElement;
    if (pageElement) {
      pageElement.classList.remove('page-transition');
      // Trigger reflow
      void pageElement.offsetWidth;
      pageElement.classList.add('page-transition');
    }
  }, [location.pathname]);
  
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <div className="page-transition">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/properties" element={<DashboardProperties />} />
              <Route path="/dashboard/properties/:type" element={<DashboardProperties />} />
              <Route path="/dashboard/upload" element={<PropertyUpload />} />
              <Route path="/property/:id" element={<PropertyDetails />} />
              <Route path="/realtor/:ownerUsername" element={<RealtorPage />} />
              <Route path="/profile/personal" element={<PersonalProfile />} />
              <Route path="/profile/company" element={<CompanyProfile />} />
              <Route path="/user/:username" element={<ProfileView />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/properties" element={<AdminProperties />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

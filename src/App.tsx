import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Properties from "./pages/Properties.tsx";
import PropertyDetail from "./pages/PropertyDetail.tsx";
import ListProperty from "./pages/ListProperty.tsx";
import Marketplace from "./pages/Marketplace.tsx";
import MarketplaceDetail from "./pages/MarketplaceDetail.tsx";
import PostMarketplace from "./pages/PostMarketplace.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Verify from "./pages/Verify.tsx";
import ForRenters from "./pages/ForRenters.tsx";
import ForSellers from "./pages/ForSellers.tsx";
import ForAgents from "./pages/ForAgents.tsx";
import Agents from "./pages/Agents.tsx";
import Admin from "./pages/Admin.tsx";
import Auth from "./pages/Auth.tsx";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RequireVerified } from "@/components/RequireVerified";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/:id" element={<PropertyDetail />} />
            <Route path="/list-property" element={<ProtectedRoute><RequireVerified><ListProperty /></RequireVerified></ProtectedRoute>} />
            <Route path="/post-marketplace" element={<ProtectedRoute><RequireVerified><PostMarketplace /></RequireVerified></ProtectedRoute>} />
            <Route path="/verify" element={<ProtectedRoute><Verify /></ProtectedRoute>} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/marketplace/:id" element={<MarketplaceDetail />} />
            <Route path="/post-marketplace" element={<PostMarketplace />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/for-renters" element={<ForRenters />} />
            <Route path="/for-sellers" element={<ForSellers />} />
            <Route path="/for-agents" element={<ForAgents />} />
            <Route path="/agents" element={<Agents />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/auth" element={<Auth />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;

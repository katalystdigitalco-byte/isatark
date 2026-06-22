import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import UnifiedAuth from "./pages/auth/UnifiedAuth";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRegistrationAction from "./pages/AdminRegistrationAction";
import LawyerDashboard from "./pages/LawyerDashboard";
import CounsellorDashboard from "./pages/CounsellorDashboard";
import PoliceDashboard from "./pages/PoliceDashboard";
import LoggedOut from "./pages/LoggedOut";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<UnifiedAuth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="/admin/registration/:action" element={<AdminRegistrationAction />} />
            <Route path="/lawyer" element={<LawyerDashboard />} />
            <Route path="/lawyer/*" element={<LawyerDashboard />} />
            <Route path="/counsellor" element={<CounsellorDashboard />} />
            <Route path="/counsellor/*" element={<CounsellorDashboard />} />
            <Route path="/police" element={<PoliceDashboard />} />
            <Route path="/police/*" element={<PoliceDashboard />} />
            <Route path="/logged-out" element={<LoggedOut />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { LawyerManager } from "@/components/admin/LawyerManager";
import { CounsellorManager } from "@/components/admin/CounsellorManager";
import { RoleManager } from "@/components/admin/RoleManager";
import { ChatbotConfig } from "@/components/admin/ChatbotConfig";
import { CourtCaseManager } from "@/components/admin/CourtCaseManager";
import { SosAlertsManager } from "@/components/admin/SosAlertsManager";
import { DataExplorer } from "@/components/admin/DataExplorer";
import { PoliceRequestManager } from "@/components/admin/PoliceRequestManager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Shield, Users, Stethoscope, UserCog, Bot, Gavel, Menu, 
  AlertTriangle, Scale, Activity, Bell, TrendingUp, 
  FileText, Search, BarChart3 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const { isAdmin, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth/admin");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && !rolesLoading && user && !isAdmin) {
      navigate("/dashboard");
    }
  }, [user, loading, rolesLoading, isAdmin, navigate]);

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [usersRes, lawyersRes, counsellorsRes, casesRes, appointmentsRes, pendingLawyersRes, pendingCounsellorsRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact" }),
        supabase.from("lawyers").select("id", { count: "exact" }).eq("verified", true),
        supabase.from("medical_counsellors").select("id", { count: "exact" }).eq("verified", true),
        supabase.from("court_cases").select("id", { count: "exact" }),
        supabase.from("appointments").select("id", { count: "exact" }).eq("status", "pending"),
        supabase.from("lawyers").select("id", { count: "exact" }).eq("verified", false),
        supabase.from("medical_counsellors").select("id", { count: "exact" }).eq("verified", false),
      ]);
      return {
        users: usersRes.count || 0,
        lawyers: lawyersRes.count || 0,
        counsellors: counsellorsRes.count || 0,
        cases: casesRes.count || 0,
        pendingAppointments: appointmentsRes.count || 0,
        pendingLawyers: pendingLawyersRes.count || 0,
        pendingCounsellors: pendingCounsellorsRes.count || 0,
      };
    },
    enabled: !!user && isAdmin,
  });

  if (loading || rolesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md p-8">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  const currentPath = location.pathname;

  const renderContent = () => {
    switch (currentPath) {
      case "/admin/lawyers":
        return <LawyerManager />;
      case "/admin/counsellors":
        return <CounsellorManager />;
      case "/admin/roles":
        return <RoleManager />;
      case "/admin/chatbot":
        return <ChatbotConfig />;
      case "/admin/court-cases":
        return <CourtCaseManager />;
      case "/admin/sos-alerts":
        return <SosAlertsManager />;
      case "/admin/data-explorer":
        return <DataExplorer />;
      case "/admin/police-requests":
        return <PoliceRequestManager />;
      case "/admin/users":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Users className="h-5 w-5 text-primary" />
                Manage Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">User management interface - View all registered users, their activity, and manage accounts.</p>
            </CardContent>
          </Card>
        );
      case "/admin/reports":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <BarChart3 className="h-5 w-5 text-secondary" />
                Reports & Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Analytics dashboard with charts and statistics coming soon.</p>
            </CardContent>
          </Card>
        );
      default:
        return (
          <div className="space-y-6">
            {/* Welcome Header */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-card to-secondary/10 border border-border">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Shield className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Admin Control Center</h2>
                  <p className="text-muted-foreground text-sm">
                    Manage platform users, lawyers, counsellors, cases, and system configurations
                  </p>
                </div>
              </div>
            </div>

            {/* Pending Approvals Alert */}
            {((stats?.pendingLawyers || 0) > 0 || (stats?.pendingCounsellors || 0) > 0) && (
              <Card className="bg-yellow-500/5 border-yellow-500/30">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                      <AlertTriangle className="h-5 w-5 text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground">Pending Verification Requests</h3>
                      <p className="text-sm text-muted-foreground">
                        {stats?.pendingLawyers || 0} lawyer(s) and {stats?.pendingCounsellors || 0} counsellor(s) awaiting approval
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {(stats?.pendingLawyers || 0) > 0 && (
                        <Button size="sm" variant="outline" className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10" onClick={() => navigate("/admin/lawyers")}>
                          Review Lawyers
                        </Button>
                      )}
                      {(stats?.pendingCounsellors || 0) > 0 && (
                        <Button size="sm" variant="outline" className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10" onClick={() => navigate("/admin/counsellors")}>
                          Review Counsellors
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stats?.users || 0}</div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3 text-secondary" />
                    Registered accounts
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Lawyers</CardTitle>
                  <Scale className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stats?.lawyers || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    Verified
                    {(stats?.pendingLawyers || 0) > 0 && (
                      <span className="text-yellow-400 ml-1">• {stats?.pendingLawyers} pending</span>
                    )}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Counsellors</CardTitle>
                  <Stethoscope className="h-4 w-4 text-trust-blue" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stats?.counsellors || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    Verified
                    {(stats?.pendingCounsellors || 0) > 0 && (
                      <span className="text-yellow-400 ml-1">• {stats?.pendingCounsellors} pending</span>
                    )}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Court Cases</CardTitle>
                  <Gavel className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stats?.cases || 0}</div>
                  <p className="text-xs text-muted-foreground">In database</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover border-primary/30">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">SOS Alerts</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">0</div>
                  <p className="text-xs text-muted-foreground">Today</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card 
                className="bg-card border-border cursor-pointer card-hover group" 
                onClick={() => navigate("/admin/lawyers")}
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Users className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base flex items-center gap-2">
                      Manage Lawyers
                      {(stats?.pendingLawyers || 0) > 0 && (
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                          {stats?.pendingLawyers} pending
                        </Badge>
                      )}
                    </CardTitle>
                    <p className="text-muted-foreground text-xs">Add, edit, verify lawyer profiles</p>
                  </div>
                </CardHeader>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group" 
                onClick={() => navigate("/admin/counsellors")}
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-trust-blue/10 flex items-center justify-center group-hover:bg-trust-blue/20 transition-colors">
                    <Stethoscope className="h-5 w-5 text-trust-blue" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base flex items-center gap-2">
                      Medical Counsellors
                      {(stats?.pendingCounsellors || 0) > 0 && (
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                          {stats?.pendingCounsellors} pending
                        </Badge>
                      )}
                    </CardTitle>
                    <p className="text-muted-foreground text-xs">Manage counsellor network</p>
                  </div>
                </CardHeader>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group" 
                onClick={() => navigate("/admin/roles")}
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <UserCog className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base">User Roles</CardTitle>
                    <p className="text-muted-foreground text-xs">Assign roles & permissions</p>
                  </div>
                </CardHeader>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group" 
                onClick={() => navigate("/admin/chatbot")}
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center group-hover:bg-accent/80 transition-colors">
                    <Bot className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base">Chatbot Config</CardTitle>
                    <p className="text-muted-foreground text-xs">AI assistant settings</p>
                  </div>
                </CardHeader>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group" 
                onClick={() => navigate("/admin/court-cases")}
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center group-hover:bg-accent/80 transition-colors">
                    <Gavel className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base">Court Cases</CardTitle>
                    <p className="text-muted-foreground text-xs">Public case database</p>
                  </div>
                </CardHeader>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group" 
                onClick={() => navigate("/admin/reports")}
              >
                <CardHeader className="flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center group-hover:bg-accent/80 transition-colors">
                    <BarChart3 className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base">Reports & Analytics</CardTitle>
                    <p className="text-muted-foreground text-xs">Platform statistics</p>
                  </div>
                </CardHeader>
              </Card>
            </div>

            {/* System Activity */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Activity className="h-5 w-5 text-secondary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-secondary/20 flex items-center justify-center">
                        <Users className="h-4 w-4 text-secondary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">New lawyer registration</p>
                        <p className="text-xs text-muted-foreground">Pending verification</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                      Pending
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <AlertTriangle className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">System status</p>
                        <p className="text-xs text-muted-foreground">All services operational</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/30">
                      Active
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <DashboardSidebar variant="admin" />
        <SidebarInset className="flex-1">
          <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-6">
            <SidebarTrigger className="-ml-2">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-foreground">Admin Panel</h1>
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 text-xs">
                Administrator
              </Badge>
            </div>
          </header>
          <main className="flex-1 p-6">
            {renderContent()}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

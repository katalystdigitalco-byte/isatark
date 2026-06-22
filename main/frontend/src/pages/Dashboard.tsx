import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useSosAlert } from "@/hooks/useSosAlert";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { CaseTracker } from "@/components/dashboard/CaseTracker";
import { LawyerDirectory } from "@/components/dashboard/LawyerDirectory";
import { DocumentManager } from "@/components/dashboard/DocumentManager";
import { CourtCaseSearch } from "@/components/dashboard/CourtCaseSearch";
import { CourtPortalsDirectory } from "@/components/dashboard/CourtPortalsDirectory";
import { CounsellorDirectory } from "@/components/dashboard/CounsellorDirectory";
import { LegalAssistant } from "@/components/chat/LegalAssistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Shield, Menu, Calendar, Scale, AlertTriangle, MapPin, Users, Stethoscope, Bell, FileText, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const { isAdmin, isLawyer, isCounsellor } = useUserRole();
  const { triggerSos, isSending } = useSosAlert();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/logged-out");
    }
  }, [user, loading, navigate]);

  const { data: appointments = [] } = useQuery({
    queryKey: ["user-appointments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("appointments")
        .select("*, lawyers(name, specialization)")
        .eq("user_id", user!.id)
        .order("appointment_date", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: cases = [] } = useQuery({
    queryKey: ["user-cases", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const handleEmergencySOS = async () => {
    if (isSending) return;
    await triggerSos(user?.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md p-8">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const currentPath = location.pathname;
  const upcomingAppointments = appointments.filter((a) => new Date(a.appointment_date) > new Date());
  const activeCases = cases.filter((c) => c.status === "open" || c.status === "pending");

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    confirmed: "bg-green-500/20 text-green-400 border-green-500/30",
    cancelled: "bg-destructive/20 text-destructive border-destructive/30",
    completed: "bg-muted text-muted-foreground border-muted",
    open: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  };

  const renderContent = () => {
    switch (currentPath) {
      case "/dashboard/court-search":
        return <CourtCaseSearch />;
      case "/dashboard/court-portals":
        return <CourtPortalsDirectory />;
      case "/dashboard/lawyers":
        return <LawyerDirectory />;
      case "/dashboard/counsellors":
        return <CounsellorDirectory />;
      case "/dashboard/documents":
        return <DocumentManager />;
      case "/dashboard/sos":
        return (
          <div className="space-y-6">
            <Card className="bg-card border-primary/30">
              <CardContent className="p-8 text-center">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                  <AlertTriangle className="h-16 w-16 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Emergency SOS</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Activate emergency alert to notify your contacts and authorities with your live location
                </p>
                <Button 
                  size="lg" 
                  onClick={handleEmergencySOS}
                  disabled={isSending}
                  className="bg-primary hover:bg-primary/90 glow-emergency h-14 px-12 text-lg font-semibold"
                >
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  {isSending ? "SENDING..." : "ACTIVATE SOS"}
                </Button>
                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>Location sharing will be enabled</span>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case "/dashboard/appointments":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Calendar className="h-5 w-5 text-secondary" />
                My Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No appointments booked yet</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => navigate("/dashboard/lawyers")}
                  >
                    Find a Lawyer
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {appointments.map((appointment: { id: string; appointment_date: string; status: string; notes: string | null; lawyers: { name: string; specialization: string } | null }) => (
                    <div key={appointment.id} className="p-4 rounded-lg bg-accent/50 border border-border">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Scale className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium text-foreground">
                              {appointment.lawyers?.name || "Lawyer"}
                            </span>
                            <Badge variant="outline" className={statusColors[appointment.status]}>
                              {appointment.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {appointment.lawyers?.specialization}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(new Date(appointment.appointment_date), "PPpp")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case "/dashboard/cases":
        return <CaseTracker />;
      default:
        return (
          <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-secondary/10 via-card to-primary/10 border border-border">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-secondary/20 flex items-center justify-center">
                  <Shield className="h-7 w-7 text-secondary" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-foreground">Welcome to iSatark</h2>
                  <p className="text-muted-foreground text-sm">
                    Your safety and legal assistance platform
                  </p>
                </div>
                <Button 
                  onClick={handleEmergencySOS}
                  className="bg-primary hover:bg-primary/90 glow-emergency hidden sm:flex"
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Emergency SOS
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="bg-card border-border card-hover" onClick={() => navigate("/dashboard/cases")}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 cursor-pointer">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Cases</CardTitle>
                  <Scale className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{activeCases.length}</div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover" onClick={() => navigate("/dashboard/appointments")}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 cursor-pointer">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Appointments</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{upcomingAppointments.length}</div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover" onClick={() => navigate("/dashboard/documents")}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 cursor-pointer">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Documents</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">0</div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover" onClick={() => navigate("/dashboard/notifications")}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 cursor-pointer">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Notifications</CardTitle>
                  <Bell className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">0</div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card 
                className="bg-card border-border cursor-pointer card-hover group"
                onClick={() => navigate("/dashboard/court-search")}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Search className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">Court Case Search</p>
                    <p className="text-xs text-muted-foreground">Track any case</p>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group"
                onClick={() => navigate("/dashboard/lawyers")}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Users className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">Find Lawyers</p>
                    <p className="text-xs text-muted-foreground">Verified directory</p>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-card border-border cursor-pointer card-hover group"
                onClick={() => navigate("/dashboard/counsellors")}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-trust-blue/10 flex items-center justify-center group-hover:bg-trust-blue/20 transition-colors">
                    <Stethoscope className="h-5 w-5 text-trust-blue" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">Counsellors</p>
                    <p className="text-xs text-muted-foreground">Mental health support</p>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-card border-primary/30 cursor-pointer card-hover group"
                onClick={() => navigate("/dashboard/sos")}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-primary text-sm">Emergency SOS</p>
                    <p className="text-xs text-muted-foreground">Quick alert</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="grid gap-6 lg:grid-cols-2">
              <CaseTracker />
              <LawyerDirectory />
            </div>
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <DashboardSidebar variant="user" />
        <SidebarInset className="flex-1">
          <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-6">
            <SidebarTrigger className="-ml-2">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <h1 className="font-semibold text-foreground">Dashboard</h1>
            {(isAdmin || isLawyer || isCounsellor) && (
              <div className="ml-auto flex gap-2">
                {isAdmin && (
                  <Badge 
                    variant="outline" 
                    className="bg-primary/20 text-primary border-primary/30 cursor-pointer hover:bg-primary/30" 
                    onClick={() => navigate("/admin")}
                  >
                    Admin
                  </Badge>
                )}
                {isLawyer && (
                  <Badge 
                    variant="outline" 
                    className="bg-secondary/20 text-secondary border-secondary/30 cursor-pointer hover:bg-secondary/30" 
                    onClick={() => navigate("/lawyer")}
                  >
                    Lawyer
                  </Badge>
                )}
                {isCounsellor && (
                  <Badge 
                    variant="outline" 
                    className="bg-trust-blue/20 text-trust-blue border-trust-blue/30 cursor-pointer hover:bg-trust-blue/30" 
                    onClick={() => navigate("/counsellor")}
                  >
                    Counsellor
                  </Badge>
                )}
              </div>
            )}
          </header>
          <main className="flex-1 p-6">
            {renderContent()}
          </main>
        </SidebarInset>
      </div>

      <LegalAssistant />
    </SidebarProvider>
  );
}

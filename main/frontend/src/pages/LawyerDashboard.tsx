import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Scale, Calendar, Users, FileText, Menu, Clock, User, CheckCircle, XCircle, MessageSquare, Briefcase } from "lucide-react";
import { format } from "date-fns";

type Appointment = {
  id: string;
  user_id: string;
  case_id: string | null;
  appointment_date: string;
  status: string;
  notes: string | null;
  created_at: string;
};

export default function LawyerDashboard() {
  const { user, loading } = useAuth();
  const { isLawyer, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth/lawyer");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && !rolesLoading && user && !isLawyer) {
      navigate("/dashboard");
    }
  }, [user, loading, rolesLoading, isLawyer, navigate]);

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ["lawyer-appointments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .order("appointment_date", { ascending: true });
      if (error) throw error;
      return data as Appointment[];
    },
    enabled: !!user && isLawyer,
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["lawyer-client-profiles"],
    queryFn: async () => {
      const userIds = [...new Set(appointments.map((a) => a.user_id))];
      if (userIds.length === 0) return [];
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", userIds);
      if (error) throw error;
      return data;
    },
    enabled: appointments.length > 0,
  });

  const getClientName = (userId: string) => {
    const profile = profiles.find((p) => p.user_id === userId);
    return profile?.full_name || "Client";
  };

  const getClientPhone = (userId: string) => {
    const profile = profiles.find((p) => p.user_id === userId);
    return profile?.phone || "N/A";
  };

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

  if (!user || !isLawyer) return null;

  const currentPath = location.pathname;
  const upcomingAppointments = appointments.filter((a) => new Date(a.appointment_date) > new Date());
  const pendingAppointments = appointments.filter((a) => a.status === "pending");
  const todayAppointments = appointments.filter((a) => {
    const today = new Date();
    const apptDate = new Date(a.appointment_date);
    return apptDate.toDateString() === today.toDateString();
  });

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    confirmed: "bg-green-500/20 text-green-400 border-green-500/30",
    cancelled: "bg-destructive/20 text-destructive border-destructive/30",
    completed: "bg-muted text-muted-foreground border-muted",
  };

  const renderContent = () => {
    switch (currentPath) {
      case "/lawyer/appointments":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Calendar className="h-5 w-5 text-secondary" />
                All Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appointmentsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No appointments yet</div>
              ) : (
                <div className="space-y-3">
                  {appointments.map((appointment) => (
                    <div key={appointment.id} className="p-4 rounded-lg bg-accent/50 border border-border">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium text-foreground">{getClientName(appointment.user_id)}</span>
                            <Badge variant="outline" className={statusColors[appointment.status]}>
                              {appointment.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(appointment.appointment_date), "PPpp")}
                            </span>
                            <span>📞 {getClientPhone(appointment.user_id)}</span>
                          </div>
                          {appointment.notes && (
                            <p className="text-sm text-muted-foreground mt-2">{appointment.notes}</p>
                          )}
                        </div>
                        {appointment.status === "pending" && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-green-400 border-green-500/30 hover:bg-green-500/10">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Accept
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10">
                              <XCircle className="h-3 w-3 mr-1" />
                              Decline
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case "/lawyer/clients":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Users className="h-5 w-5 text-secondary" />
                Client Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profiles.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No clients yet</div>
              ) : (
                <div className="space-y-3">
                  {profiles.map((profile) => (
                    <div key={profile.id} className="p-4 rounded-lg bg-accent/50 border border-border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center">
                            <User className="h-5 w-5 text-secondary" />
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground">{profile.full_name || "Unnamed"}</h4>
                            <p className="text-sm text-muted-foreground">{profile.phone || "No phone"}</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Contact
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case "/lawyer/cases":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <FileText className="h-5 w-5 text-secondary" />
                My Cases
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                <p>Case assignments will appear here when clients book appointments with linked cases.</p>
              </div>
            </CardContent>
          </Card>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-r from-secondary/10 to-primary/10 border border-border">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-secondary/20 flex items-center justify-center">
                  <Scale className="h-7 w-7 text-secondary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Lawyer Dashboard</h2>
                  <p className="text-muted-foreground text-sm">
                    Manage your cases, appointments, and connect with clients
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Today</CardTitle>
                  <Calendar className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{todayAppointments.length}</div>
                  <p className="text-xs text-muted-foreground">appointments</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{upcomingAppointments.length}</div>
                  <p className="text-xs text-muted-foreground">scheduled</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{pendingAppointments.length}</div>
                  <p className="text-xs text-muted-foreground">to confirm</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border card-hover">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Clients</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{profiles.length}</div>
                  <p className="text-xs text-muted-foreground">total</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Calendar className="h-5 w-5 text-secondary" />
                    Today's Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {todayAppointments.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">No appointments today</div>
                  ) : (
                    <div className="space-y-2">
                      {todayAppointments.map((appointment) => (
                        <div key={appointment.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-secondary/20 flex items-center justify-center">
                              <User className="h-4 w-4 text-secondary" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">{getClientName(appointment.user_id)}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(appointment.appointment_date), "h:mm a")}
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline" className={statusColors[appointment.status]}>
                            {appointment.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Users className="h-5 w-5 text-secondary" />
                    Recent Clients
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {profiles.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">No clients yet</div>
                  ) : (
                    <div className="space-y-2">
                      {profiles.slice(0, 5).map((profile) => (
                        <div key={profile.id} className="flex items-center gap-3 p-3 rounded-lg bg-accent/50">
                          <div className="h-8 w-8 rounded-full bg-secondary/20 flex items-center justify-center">
                            <User className="h-4 w-4 text-secondary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{profile.full_name || "Unnamed"}</p>
                            <p className="text-xs text-muted-foreground">{profile.phone || "No phone"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <DashboardSidebar variant="lawyer" />
        <SidebarInset className="flex-1">
          <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-6">
            <SidebarTrigger className="-ml-2">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-foreground">Lawyer Panel</h1>
              <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30 text-xs">
                Legal Professional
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

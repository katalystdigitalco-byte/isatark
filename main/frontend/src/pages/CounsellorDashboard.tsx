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
import { Stethoscope, Calendar, Users, MessageSquare, Menu, Clock, User, Video, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

export default function CounsellorDashboard() {
  const { user, loading } = useAuth();
  const { isCounsellor, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth/counsellor");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && !rolesLoading && user && !isCounsellor) {
      navigate("/dashboard");
    }
  }, [user, loading, rolesLoading, isCounsellor, navigate]);

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ["counsellor-appointments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .not("counsellor_id", "is", null)
        .order("appointment_date", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!user && isCounsellor,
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

  if (!user || !isCounsellor) return null;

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
      case "/counsellor/appointments":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Calendar className="h-5 w-5 text-trust-blue" />
                All Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appointmentsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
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
                            <span className="font-medium text-foreground">Client Session</span>
                            <Badge variant="outline" className={statusColors[appointment.status]}>
                              {appointment.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {format(new Date(appointment.appointment_date), "PPpp")}
                          </div>
                          {appointment.notes && (
                            <p className="text-sm text-muted-foreground mt-2">{appointment.notes}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="text-trust-blue border-trust-blue/30">
                            <Video className="h-3 w-3 mr-1" />
                            Join
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case "/counsellor/sessions":
        return (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <MessageSquare className="h-5 w-5 text-trust-blue" />
                Session History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                Session records will appear here after completing consultations.
              </div>
            </CardContent>
          </Card>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-r from-trust-blue/10 to-secondary/10 border border-border">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-trust-blue/20 flex items-center justify-center">
                  <Stethoscope className="h-7 w-7 text-trust-blue" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Counsellor Dashboard</h2>
                  <p className="text-muted-foreground">
                    Manage appointments, sessions, and provide mental health support
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Today</CardTitle>
                  <Calendar className="h-4 w-4 text-trust-blue" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{todayAppointments.length}</div>
                  <p className="text-xs text-muted-foreground">sessions</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{upcomingAppointments.length}</div>
                  <p className="text-xs text-muted-foreground">scheduled</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{pendingAppointments.length}</div>
                  <p className="text-xs text-muted-foreground">to confirm</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
                  <CheckCircle className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {appointments.filter((a) => a.status === "completed").length}
                  </div>
                  <p className="text-xs text-muted-foreground">sessions</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Calendar className="h-5 w-5 text-trust-blue" />
                  Today's Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todayAppointments.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">No sessions scheduled for today</div>
                ) : (
                  <div className="space-y-2">
                    {todayAppointments.map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-trust-blue/20 flex items-center justify-center">
                            <User className="h-4 w-4 text-trust-blue" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">Counselling Session</p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(appointment.appointment_date), "h:mm a")}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" className="bg-trust-blue hover:bg-trust-blue/90">
                          <Video className="h-3 w-3 mr-1" />
                          Start
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <DashboardSidebar variant="counsellor" />
        <SidebarInset className="flex-1">
          <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-6">
            <SidebarTrigger className="-ml-2">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <h1 className="font-semibold text-foreground">Counsellor Panel</h1>
          </header>
          <main className="flex-1 p-6">
            {renderContent()}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

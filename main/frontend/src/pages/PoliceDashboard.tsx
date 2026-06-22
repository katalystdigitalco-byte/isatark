import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield, AlertTriangle, FileText, MapPin, Menu, Activity,
  TrendingUp, Clock, Plus, Eye, Loader2, Building2, Phone, ChevronDown, ChevronRight, Search, Navigation,
  Trash2, CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { toast as sonnerToast } from "sonner";
import { useNearbyPoliceStations, type NearbyPoliceStation } from "@/hooks/useNearbyPoliceStations";

function PoliceOverview() {
  const { user } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ["police-stats"],
    queryFn: async () => {
      const [sosRes, firRes] = await Promise.all([
        supabase.from("sos_alerts").select("id", { count: "exact" }).eq("forwarded_to_police", true),
        supabase.from("fir_reports").select("id", { count: "exact" }),
      ]);
      return {
        sosAlerts: sosRes.count || 0,
        firReports: firRes.count || 0,
      };
    },
    enabled: !!user,
  });

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900/20 via-card to-blue-700/10 border border-border">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-blue-700/20 flex items-center justify-center">
            <Shield className="h-7 w-7 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Police Control Center</h2>
            <p className="text-muted-foreground text-sm">Monitor SOS alerts, manage FIRs, and coordinate emergency response</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active SOS Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats?.sosAlerts || 0}</div>
            <p className="text-xs text-muted-foreground">Forwarded to police</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">FIR Reports</CardTitle>
            <FileText className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats?.firReports || 0}</div>
            <p className="text-xs text-muted-foreground">Total registered</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Response Status</CardTitle>
            <Activity className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">Active</div>
            <p className="text-xs text-muted-foreground">On duty</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PoliceSosAlerts() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { fetchStations, loadingId } = useNearbyPoliceStations();

  const { data: alerts, isLoading } = useQuery({
    queryKey: ["police-sos-alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sos_alerts")
        .select("*")
        .eq("forwarded_to_police", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const handleFindStations = async (alert: { id: string; latitude: number; longitude: number }) => {
    const stations = await fetchStations(alert.latitude, alert.longitude, {
      alertId: alert.id,
      radius: 5000,
    });
    if (stations) {
      queryClient.invalidateQueries({ queryKey: ["police-sos-alerts"] });
      setExpanded(alert.id);
    }
  };

  const handleResolve = async (alertId: string) => {
    const { error } = await supabase
      .from("sos_alerts")
      .update({ status: "resolved" })
      .eq("id", alertId);
    if (error) {
      sonnerToast.error("Failed to mark resolved", { description: error.message });
    } else {
      sonnerToast.success("Alert marked as resolved");
      queryClient.invalidateQueries({ queryKey: ["police-sos-alerts"] });
    }
  };

  const handleDelete = async (alertId: string) => {
    if (!confirm("Remove this resolved SOS alert from your dashboard? This cannot be undone.")) return;
    const { error } = await supabase.from("sos_alerts").delete().eq("id", alertId);
    if (error) {
      sonnerToast.error("Failed to remove alert", { description: error.message });
    } else {
      sonnerToast.success("SOS alert removed");
      queryClient.invalidateQueries({ queryKey: ["police-sos-alerts"] });
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          SOS Alerts (Live + Admin Forwarded)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!alerts?.length ? (
          <p className="text-muted-foreground text-sm">No SOS alerts forwarded to police yet.</p>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => {
              const stations = ((alert.nearby_police_stations as unknown) as NearbyPoliceStation[] | null) || [];
              const wasForwardedByAdmin = !!alert.admin_notes || alert.status === "forwarded";
              const isOpen = expanded === alert.id;

              return (
                <div
                  key={alert.id}
                  className={`rounded-lg border p-4 ${
                    alert.status === "active"
                      ? "border-destructive/40 bg-destructive/5"
                      : "border-border bg-accent/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-[220px] space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={alert.status === "active" ? "destructive" : "secondary"}>
                          {alert.status}
                        </Badge>
                        {wasForwardedByAdmin ? (
                          <Badge variant="outline" className="border-blue-500/40 text-blue-400">
                            Admin Forwarded
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-amber-500/40 text-amber-400">
                            Auto from User SOS
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(alert.created_at).toLocaleString()}
                        </span>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2 text-sm">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">GPS</p>
                            <a
                              href={`https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.preventDefault();
                                window.open(
                                  `https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`,
                                  "_blank",
                                  "noopener,noreferrer",
                                );
                              }}
                              className="text-blue-400 hover:underline font-mono text-xs"
                            >
                              {alert.latitude.toFixed(5)}, {alert.longitude.toFixed(5)}
                            </a>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">DIGIPIN</p>
                          <p className="font-mono text-xs text-foreground">{alert.digipin || "—"}</p>
                        </div>
                      </div>

                      {alert.address && (
                        <div>
                          <p className="text-xs text-muted-foreground">Address</p>
                          <p className="text-sm text-foreground">{alert.address}</p>
                        </div>
                      )}

                      {alert.admin_notes && (
                        <div className="rounded-md bg-blue-500/10 border border-blue-500/20 p-2">
                          <p className="text-xs font-medium text-blue-400 mb-1">Admin Comment</p>
                          <p className="text-sm italic text-foreground/90">"{alert.admin_notes}"</p>
                        </div>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setExpanded(isOpen ? null : alert.id)}
                      className="shrink-0"
                    >
                      {isOpen ? <ChevronDown className="h-4 w-4 mr-1" /> : <ChevronRight className="h-4 w-4 mr-1" />}
                      <Building2 className="h-4 w-4 mr-1" />
                      Nearest Stations ({stations.length})
                    </Button>
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-border space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-blue-400" />
                          Nearby Police Stations
                        </h4>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleFindStations({
                              id: alert.id,
                              latitude: alert.latitude,
                              longitude: alert.longitude,
                            })
                          }
                          disabled={loadingId === alert.id}
                          className="h-8"
                        >
                          {loadingId === alert.id ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Search className="h-3.5 w-3.5 mr-1.5" />
                          )}
                          {stations.length > 0 ? "Refresh" : "Find via Google Maps"}
                        </Button>
                      </div>
                      {stations.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No nearby police stations on file. Tap{" "}
                          <span className="font-medium text-foreground">"Find via Google Maps"</span> to search now.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {stations.map((station, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-3 rounded-lg bg-accent/40 border border-border/50"
                            >
                              <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                                  <Building2 className="h-4 w-4 text-blue-400" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-foreground">{station.name}</p>
                                  {station.address && (
                                    <p className="text-xs text-muted-foreground">{station.address}</p>
                                  )}
                                  {station.phone && (
                                    <a
                                      href={`tel:${station.phone}`}
                                      className="text-xs text-blue-400 hover:underline flex items-center gap-1 mt-1"
                                    >
                                      <Phone className="h-3 w-3" />
                                      {station.phone}
                                    </a>
                                  )}
                                  <a
                                    href={
                                      (station as NearbyPoliceStation).maps_url ||
                                      `https://www.google.com/maps/dir/?api=1&origin=${alert.latitude},${alert.longitude}&destination=${station.latitude},${station.longitude}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      const url =
                                        (station as NearbyPoliceStation).maps_url ||
                                        `https://www.google.com/maps/dir/?api=1&origin=${alert.latitude},${alert.longitude}&destination=${station.latitude},${station.longitude}`;
                                      window.open(url, "_blank", "noopener,noreferrer");
                                    }}
                                    className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
                                  >
                                    <Navigation className="h-3 w-3" />
                                    Directions
                                  </a>
                                </div>
                              </div>
                              <Badge variant="outline" className="text-xs shrink-0">
                                {station.distance_meters < 1000
                                  ? `${station.distance_meters}m`
                                  : `${(station.distance_meters / 1000).toFixed(1)}km`}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap gap-2">
                    {alert.status !== "resolved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleResolve(alert.id)}
                        className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1.5" />
                        Mark Resolved
                      </Button>
                    )}
                    {alert.status === "resolved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(alert.id)}
                        className="border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4 mr-1.5" />
                        Remove SOS Alert
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CreateFIR() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    complainant_name: "",
    complainant_phone: "",
    complainant_address: "",
    offense_type: "",
    offense_description: "",
    incident_date: "",
    incident_location: "",
    accused_name: "",
    accused_description: "",
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.complainant_name || !form.offense_type || !form.offense_description) {
      toast({ title: "Error", description: "Please fill required fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const firNumber = `FIR-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const { error } = await supabase.from("fir_reports").insert({
        fir_number: firNumber,
        complainant_name: form.complainant_name,
        complainant_phone: form.complainant_phone || null,
        complainant_address: form.complainant_address || null,
        offense_type: form.offense_type,
        offense_description: form.offense_description,
        incident_date: form.incident_date || null,
        incident_location: form.incident_location || null,
        accused_name: form.accused_name || null,
        accused_description: form.accused_description || null,
        officer_id: user!.id,
      });
      if (error) throw error;
      toast({ title: "FIR Registered", description: `FIR Number: ${firNumber}` });
      setForm({
        complainant_name: "", complainant_phone: "", complainant_address: "",
        offense_type: "", offense_description: "", incident_date: "",
        incident_location: "", accused_name: "", accused_description: "",
      });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-blue-400" />
          Register New FIR
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Complainant Name *</Label>
              <Input value={form.complainant_name} onChange={(e) => handleChange("complainant_name", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Complainant Phone</Label>
              <Input value={form.complainant_phone} onChange={(e) => handleChange("complainant_phone", e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Complainant Address</Label>
            <Input value={form.complainant_address} onChange={(e) => handleChange("complainant_address", e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Offense Type *</Label>
              <Input value={form.offense_type} onChange={(e) => handleChange("offense_type", e.target.value)} placeholder="e.g. Theft, Assault" required />
            </div>
            <div className="space-y-2">
              <Label>Incident Date</Label>
              <Input type="datetime-local" value={form.incident_date} onChange={(e) => handleChange("incident_date", e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Offense Description *</Label>
            <Textarea value={form.offense_description} onChange={(e) => handleChange("offense_description", e.target.value)} rows={3} required />
          </div>
          <div className="space-y-2">
            <Label>Incident Location</Label>
            <Input value={form.incident_location} onChange={(e) => handleChange("incident_location", e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Accused Name</Label>
              <Input value={form.accused_name} onChange={(e) => handleChange("accused_name", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Accused Description</Label>
              <Input value={form.accused_description} onChange={(e) => handleChange("accused_description", e.target.value)} />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="bg-blue-700 hover:bg-blue-800">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Register FIR
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function FIRList() {
  const { data: firs, isLoading } = useQuery({
    queryKey: ["police-firs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fir_reports")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-400" />
          FIR Records
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!firs?.length ? (
          <p className="text-muted-foreground text-sm">No FIR reports registered yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>FIR Number</TableHead>
                <TableHead>Complainant</TableHead>
                <TableHead>Offense</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {firs.map((fir) => (
                <TableRow key={fir.id}>
                  <TableCell className="font-mono text-sm">{fir.fir_number}</TableCell>
                  <TableCell>{fir.complainant_name}</TableCell>
                  <TableCell>{fir.offense_type}</TableCell>
                  <TableCell>
                    <Badge variant={fir.status === "registered" ? "default" : "secondary"}>
                      {fir.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{new Date(fir.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default function PoliceDashboard() {
  const { user, loading } = useAuth();
  const { hasRole, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const location = useLocation();

  const isPolice = hasRole("police" as any);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?tab=police");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && !rolesLoading && user && !isPolice) navigate("/dashboard");
  }, [user, loading, rolesLoading, isPolice, navigate]);

  if (loading || rolesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (!user || !isPolice) return null;

  const currentPath = location.pathname;

  const renderContent = () => {
    switch (currentPath) {
      case "/police/sos-alerts": return <PoliceSosAlerts />;
      case "/police/create-fir": return <CreateFIR />;
      case "/police/fir-records": return <FIRList />;
      case "/police/reports": return (
        <div className="space-y-4">
          <CreateFIR />
          <FIRList />
        </div>
      );
      default: return <PoliceOverview />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <DashboardSidebar variant="police" />
        <SidebarInset>
          <header className="flex h-14 items-center gap-4 border-b border-border bg-card/50 backdrop-blur-sm px-6">
            <SidebarTrigger>
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <h1 className="font-semibold text-foreground">Police Dashboard</h1>
          </header>
          <main className="flex-1 p-6">{renderContent()}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

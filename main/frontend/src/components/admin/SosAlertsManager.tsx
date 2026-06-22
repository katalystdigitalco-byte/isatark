import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  AlertTriangle,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  Send,
  Navigation,
  Building2,
  RefreshCw,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useNearbyPoliceStations, type NearbyPoliceStation } from "@/hooks/useNearbyPoliceStations";

type PoliceStation = NearbyPoliceStation;

interface SosAlert {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  digipin: string | null;
  address: string | null;
  status: string;
  forwarded_to_police: boolean;
  forwarded_at: string | null;
  admin_notes: string | null;
  nearby_police_stations: PoliceStation[] | null;
  created_at: string;
}

export function SosAlertsManager() {
  const queryClient = useQueryClient();
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const { fetchStations, loadingId } = useNearbyPoliceStations();

  const { data: alerts, isLoading } = useQuery({
    queryKey: ["admin-sos-alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sos_alerts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as SosAlert[];
    },
  });

  const handleFindStations = async (alert: SosAlert) => {
    const stations = await fetchStations(alert.latitude, alert.longitude, {
      alertId: alert.id,
      radius: 5000,
    });
    if (stations) {
      queryClient.invalidateQueries({ queryKey: ["admin-sos-alerts"] });
      setExpandedAlert(alert.id);
    }
  };

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("admin-sos-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "sos_alerts" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["admin-sos-alerts"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const handleForwardToPolice = async (alertId: string) => {
    const notes = adminNotes[alertId] || "";
    const { error } = await supabase
      .from("sos_alerts")
      .update({
        forwarded_to_police: true,
        forwarded_at: new Date().toISOString(),
        status: "forwarded",
        admin_notes: notes || null,
      })
      .eq("id", alertId);

    if (error) {
      toast.error("Failed to forward alert");
    } else {
      toast.success("✅ Alert forwarded to police headquarters", {
        description: "Status updated and user will be notified.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin-sos-alerts"] });
    }
  };

  const handleResolve = async (alertId: string) => {
    const { error } = await supabase
      .from("sos_alerts")
      .update({ status: "resolved" })
      .eq("id", alertId);

    if (error) {
      toast.error("Failed to resolve alert");
    } else {
      toast.success("Alert marked as resolved");
      queryClient.invalidateQueries({ queryKey: ["admin-sos-alerts"] });
    }
  };

  const handleDelete = async (alertId: string) => {
    if (!confirm("Permanently remove this resolved SOS alert? This cannot be undone.")) return;
    const { error } = await supabase.from("sos_alerts").delete().eq("id", alertId);
    if (error) {
      toast.error("Failed to remove alert", { description: error.message });
    } else {
      toast.success("SOS alert removed");
      queryClient.invalidateQueries({ queryKey: ["admin-sos-alerts"] });
    }
  };

  const getStatusBadge = (alert: SosAlert) => {
    if (alert.status === "resolved") {
      return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Resolved</Badge>;
    }
    if (alert.forwarded_to_police) {
      return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Forwarded to Police</Badge>;
    }
    return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse">🚨 Active</Badge>;
  };

  const activeCount = alerts?.filter((a) => a.status === "active").length || 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-red-500/20 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">SOS Emergency Alerts</h2>
            <p className="text-sm text-muted-foreground">
              {activeCount > 0
                ? `${activeCount} active alert${activeCount > 1 ? "s" : ""} requiring attention`
                : "No active alerts"}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-sos-alerts"] })}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Alert List */}
      {alerts && alerts.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">No SOS alerts have been triggered yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {alerts?.map((alert) => (
            <Card
              key={alert.id}
              className={`bg-card border-border transition-all ${
                alert.status === "active" ? "border-red-500/50 shadow-red-500/10 shadow-lg" : ""
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusBadge(alert)}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setExpandedAlert(expandedAlert === alert.id ? null : alert.id)
                    }
                  >
                    {expandedAlert === alert.id ? "Collapse" : "Details"}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Location Info */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/50">
                    <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">DigiPIN Location</p>
                      <p className="text-sm font-mono font-bold text-foreground">
                        {alert.digipin || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/50">
                    <Navigation className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">GPS Coordinates</p>
                      <p className="text-sm font-mono text-foreground">
                        {alert.latitude.toFixed(6)}, {alert.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                </div>

                {alert.address && (
                  <div className="p-3 rounded-lg bg-accent/50">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Full Address</p>
                    <p className="text-sm text-foreground">{alert.address}</p>
                  </div>
                )}

                {/* Map Link — force a new top-level window so the Lovable preview iframe doesn't block it */}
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
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <MapPin className="h-4 w-4" />
                  Open in Google Maps
                </a>

                {/* Expanded Details */}
                {expandedAlert === alert.id && (
                  <div className="space-y-4 pt-2 border-t border-border">
                    {/* Nearby Police Stations */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-blue-400" />
                          Nearby Police Stations
                        </h4>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleFindStations(alert)}
                          disabled={loadingId === alert.id}
                          className="h-8"
                        >
                          {loadingId === alert.id ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Search className="h-3.5 w-3.5 mr-1.5" />
                          )}
                          {alert.nearby_police_stations &&
                          (alert.nearby_police_stations as PoliceStation[]).length > 0
                            ? "Refresh"
                            : "Find via Google Maps"}
                        </Button>
                      </div>
                      {alert.nearby_police_stations &&
                      (alert.nearby_police_stations as PoliceStation[]).length > 0 ? (
                        <div className="space-y-2">
                          {(alert.nearby_police_stations as PoliceStation[]).map(
                            (station, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between p-3 rounded-lg bg-accent/30 border border-border/50"
                              >
                                <div className="flex items-start gap-3">
                                  <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                                    <Building2 className="h-4 w-4 text-blue-400" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-foreground">
                                      {station.name}
                                    </p>
                                    {station.address && (
                                      <p className="text-xs text-muted-foreground">
                                        {station.address}
                                      </p>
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
                                        station.maps_url ||
                                        `https://www.google.com/maps/dir/?api=1&origin=${alert.latitude},${alert.longitude}&destination=${station.latitude},${station.longitude}`
                                      }
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        const url =
                                          station.maps_url ||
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
                            )
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          No police stations data on file. Click <span className="font-medium text-foreground">"Find via Google Maps"</span> above to search now.
                        </p>
                      )}
                    </div>

                    {/* Admin Notes */}
                    {alert.status === "active" && (
                      <div>
                        <p className="text-sm font-medium text-foreground mb-2">Admin Notes</p>
                        <Textarea
                          placeholder="Add notes before forwarding (optional)..."
                          value={adminNotes[alert.id] || ""}
                          onChange={(e) =>
                            setAdminNotes((prev) => ({ ...prev, [alert.id]: e.target.value }))
                          }
                          className="bg-accent/30 border-border"
                          rows={3}
                        />
                      </div>
                    )}

                    {alert.admin_notes && alert.status !== "active" && (
                      <div className="p-3 rounded-lg bg-accent/30">
                        <p className="text-xs font-medium text-muted-foreground mb-1">
                          Admin Notes
                        </p>
                        <p className="text-sm text-foreground">{alert.admin_notes}</p>
                      </div>
                    )}

                    {alert.forwarded_at && (
                      <p className="text-xs text-muted-foreground">
                        Forwarded at:{" "}
                        {new Date(alert.forwarded_at).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                {alert.status === "active" && (
                  <div className="flex gap-3 pt-2">
                    <Button
                      onClick={() => handleForwardToPolice(alert.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Forward to Police HQ (112)
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleResolve(alert.id)}
                      className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Mark Resolved
                    </Button>
                  </div>
                )}

                {alert.status === "forwarded" && (
                  <Button
                    variant="outline"
                    onClick={() => handleResolve(alert.id)}
                    className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark Resolved
                  </Button>
                )}

                {alert.status === "resolved" && (
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleDelete(alert.id)}
                      className="border-destructive/40 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove SOS Alert
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

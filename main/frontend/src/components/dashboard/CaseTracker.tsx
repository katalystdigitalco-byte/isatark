import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Calendar,
  Scale,
  Trash2,
  FileText,
  ExternalLink,
  Eye,
  Info,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  buildEcourtsUrl,
  ecourtsButtonLabel,
  INDIAN_STATES,
  HIGH_COURTS,
} from "@/lib/ecourts";

type Case = {
  id: string;
  title: string;
  case_number: string | null;
  case_type: string;
  status: string;
  court_name: string | null;
  court_type: string | null;
  state: string | null;
  next_hearing_date: string | null;
  description: string | null;
  created_at: string;
};

const CASE_TYPES = ["Criminal", "Civil", "Family", "Consumer", "Labor", "Property", "Cyber", "Other"];
const CASE_STATUSES = ["open", "in_progress", "hearing_scheduled", "resolved", "closed"];
const COURT_TYPE_OPTIONS = [
  { value: "supreme_court", label: "Supreme Court of India" },
  { value: "high_court", label: "High Court" },
  { value: "district", label: "District / Subordinate Court" },
  { value: "consumer", label: "Consumer Forum (NCDRC / State / District)" },
  { value: "nclt", label: "NCLT (Company / Insolvency)" },
  { value: "tribunal", label: "Other Tribunal" },
];

const statusColors: Record<string, string> = {
  open: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  in_progress: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hearing_scheduled: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  resolved: "bg-green-500/20 text-green-400 border-green-500/30",
  closed: "bg-muted text-muted-foreground border-muted",
};

export function CaseTracker() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [previewCase, setPreviewCase] = useState<Case | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    case_number: "",
    case_type: "",
    court_type: "",
    state: "",
    court_name: "",
    next_hearing_date: "",
    description: "",
  });

  const { data: cases = [], isLoading } = useQuery({
    queryKey: ["cases", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Case[];
    },
    enabled: !!user,
  });

  const createCase = useMutation({
    mutationFn: async (newCase: typeof formData) => {
      const { error } = await supabase.from("cases").insert({
        user_id: user!.id,
        title: newCase.title,
        case_number: newCase.case_number || null,
        case_type: newCase.case_type,
        court_type: newCase.court_type || null,
        state: newCase.state || null,
        court_name: newCase.court_name || null,
        next_hearing_date: newCase.next_hearing_date || null,
        description: newCase.description || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      setIsDialogOpen(false);
      setFormData({
        title: "",
        case_number: "",
        case_type: "",
        court_type: "",
        state: "",
        court_name: "",
        next_hearing_date: "",
        description: "",
      });
      toast({ title: "Case added successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to add case", description: error.message, variant: "destructive" });
    },
  });

  const deleteCase = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cases").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast({ title: "Case deleted" });
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("cases").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast({ title: "Status updated" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.case_type) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    createCase.mutate(formData);
  };

  const showHighCourtState =
    formData.court_type === "high_court" || formData.court_type === "district";

  // Suggest the right HC based on selected state
  const suggestedHC =
    formData.court_type === "high_court" && formData.state
      ? HIGH_COURTS.find((c) => c.states.includes(formData.state))
      : null;

  const openPreview = (c: Case) => {
    setPreviewCase(c);
  };

  const openInNewTab = (url: string) => {
    if (!url) return;
    // Force a top-level new window — works even when our app is inside a sandboxed iframe.
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      // Pop-up blocked — fall back to same-tab navigation.
      window.location.href = url;
    }
  };

  const previewUrl = previewCase
    ? buildEcourtsUrl({
        caseNumber: previewCase.case_number,
        courtType: previewCase.court_type,
        state: previewCase.state,
      })
    : "";

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Scale className="h-5 w-5 text-secondary" />
            My Cases
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Plus className="h-4 w-4 mr-1" />
                Add Case
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-foreground">Add New Case</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Property Dispute with Neighbor"
                    className="bg-accent border-border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Case Type *</Label>
                    <Select
                      value={formData.case_type}
                      onValueChange={(v) => setFormData({ ...formData, case_type: v })}
                    >
                      <SelectTrigger className="bg-accent border-border">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {CASE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Court Type</Label>
                    <Select
                      value={formData.court_type}
                      onValueChange={(v) => setFormData({ ...formData, court_type: v, state: "" })}
                    >
                      <SelectTrigger className="bg-accent border-border">
                        <SelectValue placeholder="Select court" />
                      </SelectTrigger>
                      <SelectContent>
                        {COURT_TYPE_OPTIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {showHighCourtState && (
                  <div className="space-y-2">
                    <Label>State / UT</Label>
                    <Select
                      value={formData.state}
                      onValueChange={(v) => setFormData({ ...formData, state: v })}
                    >
                      <SelectTrigger className="bg-accent border-border">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {suggestedHC && (
                      <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <Info className="h-3 w-3 mt-0.5 shrink-0" />
                        We'll link this case to <span className="font-medium text-foreground">{suggestedHC.name}</span>.
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Case Number / CNR</Label>
                    <Input
                      value={formData.case_number}
                      onChange={(e) => setFormData({ ...formData, case_number: e.target.value })}
                      placeholder="e.g., CRL/2024/1234 or 16-char CNR"
                      className="bg-accent border-border"
                    />
                    <p className="text-xs text-muted-foreground">
                      Tip: 16-character CNR (e.g. <span className="font-mono">DLHC010123452024</span>) gives the most accurate live status.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Court Name (optional)</Label>
                    <Input
                      value={formData.court_name}
                      onChange={(e) => setFormData({ ...formData, court_name: e.target.value })}
                      placeholder="e.g., Saket District Court"
                      className="bg-accent border-border"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Next Hearing Date</Label>
                  <Input
                    type="date"
                    value={formData.next_hearing_date}
                    onChange={(e) => setFormData({ ...formData, next_hearing_date: e.target.value })}
                    className="bg-accent border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the case..."
                    className="bg-accent border-border"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  disabled={createCase.isPending}
                >
                  {createCase.isPending ? "Adding..." : "Add Case"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading cases...</div>
          ) : cases.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No cases added yet</p>
              <p className="text-sm text-muted-foreground">Click "Add Case" to track your first case</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cases.map((caseItem) => {
                const linkInput = {
                  caseNumber: caseItem.case_number,
                  courtType: caseItem.court_type,
                  state: caseItem.state,
                };
                return (
                  <div
                    key={caseItem.id}
                    className="p-4 rounded-lg bg-accent/50 border border-border hover:border-secondary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="font-medium text-foreground truncate">{caseItem.title}</h4>
                          <Badge variant="outline" className={statusColors[caseItem.status]}>
                            {caseItem.status.replace("_", " ")}
                          </Badge>
                          {caseItem.court_type && (
                            <Badge variant="outline" className="capitalize text-xs">
                              {caseItem.court_type.replace("_", " ")}
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Scale className="h-3 w-3" />
                            {caseItem.case_type}
                          </span>
                          {caseItem.case_number && (
                            <span className="font-mono">#{caseItem.case_number}</span>
                          )}
                          {caseItem.court_name && <span>{caseItem.court_name}</span>}
                          {caseItem.state && <span>{caseItem.state}</span>}
                          {caseItem.next_hearing_date && (
                            <span className="flex items-center gap-1 text-orange-400">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(caseItem.next_hearing_date), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>
                        {caseItem.description && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {caseItem.description}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-3 flex-wrap">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8"
                            onClick={() => openPreview(caseItem)}
                          >
                            <Eye className="h-3.5 w-3.5 mr-1.5" />
                            View Status
                          </Button>
                          <a
                            href={buildEcourtsUrl(linkInput)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {ecourtsButtonLabel(linkInput)}
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Select
                          value={caseItem.status}
                          onValueChange={(status) => updateStatus.mutate({ id: caseItem.id, status })}
                        >
                          <SelectTrigger className="w-[140px] bg-accent border-border text-xs h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CASE_STATUSES.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status.replace("_", " ")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => deleteCase.mutate(caseItem.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Case status preview — info card with deep-link.
          Indian eCourts / SCI / High Court portals send X-Frame-Options: DENY,
          so they cannot be embedded in an iframe. We surface the resolved URL
          and open it in a new top-level window instead. */}
      <Dialog open={!!previewCase} onOpenChange={(o) => !o && setPreviewCase(null)}>
        <DialogContent className="bg-card border-border max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Scale className="h-5 w-5 text-secondary" />
              {previewCase?.title}
            </DialogTitle>
            <DialogDescription>
              Track this case on the official court portal. Status is fetched live from the government website.
            </DialogDescription>
          </DialogHeader>

          {previewCase && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-accent/40 border border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Case Number / CNR</p>
                  <p className="text-sm font-mono text-foreground">
                    {previewCase.case_number || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Court</p>
                  <p className="text-sm text-foreground">
                    {previewCase.court_name ||
                      (previewCase.court_type
                        ? previewCase.court_type.replace("_", " ")
                        : "—")}
                  </p>
                </div>
                {previewCase.state && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">State</p>
                    <p className="text-sm text-foreground">{previewCase.state}</p>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-secondary/30 bg-secondary/5 p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    The Indian judiciary's official portals don't allow embedded previews for security
                    reasons. Click below to open the case lookup page in a new tab — your case details
                    will be pre-filled where supported.
                  </p>
                </div>
                <p className="text-xs text-muted-foreground break-all">
                  <span className="text-foreground font-medium">Destination:</span>{" "}
                  <span className="font-mono">{previewUrl}</span>
                </p>
                <Button
                  type="button"
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  onClick={() => openInNewTab(previewUrl)}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Official Court Portal
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

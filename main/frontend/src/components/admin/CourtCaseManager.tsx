import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Gavel, Edit, Building2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

type CourtCase = {
  id: string;
  case_number: string;
  case_title: string;
  court_type: string;
  court_name: string;
  state: string;
  district: string | null;
  status: string;
  filing_date: string | null;
  next_hearing_date: string | null;
  petitioner: string | null;
  respondent: string | null;
  judge_name: string | null;
  case_category: string | null;
};

const STATES = [
  "Andhra Pradesh", "Delhi", "Gujarat", "Karnataka", "Kerala",
  "Maharashtra", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal"
];

const COURT_TYPES = ["district", "high_court", "supreme_court"];
const STATUSES = ["pending", "hearing", "reserved", "disposed"];

export function CourtCaseManager() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<CourtCase | null>(null);
  const [formData, setFormData] = useState({
    case_number: "",
    case_title: "",
    court_type: "",
    court_name: "",
    state: "",
    district: "",
    status: "pending",
    filing_date: "",
    next_hearing_date: "",
    petitioner: "",
    respondent: "",
    judge_name: "",
    case_category: "",
  });

  const { data: cases = [], isLoading } = useQuery({
    queryKey: ["admin-court-cases"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("court_cases")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data as CourtCase[];
    },
  });

  const saveCase = useMutation({
    mutationFn: async (data: typeof formData & { id?: string }) => {
      const payload = {
        case_number: data.case_number,
        case_title: data.case_title,
        court_type: data.court_type,
        court_name: data.court_name,
        state: data.state,
        district: data.district || null,
        status: data.status,
        filing_date: data.filing_date || null,
        next_hearing_date: data.next_hearing_date || null,
        petitioner: data.petitioner || null,
        respondent: data.respondent || null,
        judge_name: data.judge_name || null,
        case_category: data.case_category || null,
      };

      if (data.id) {
        const { error } = await supabase.from("court_cases").update(payload).eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("court_cases").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-court-cases"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: editingCase ? "Court case updated" : "Court case added" });
    },
    onError: (error) => {
      toast({ title: "Error saving court case", description: error.message, variant: "destructive" });
    },
  });

  const deleteCase = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("court_cases").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-court-cases"] });
      toast({ title: "Court case deleted" });
    },
  });

  const resetForm = () => {
    setFormData({
      case_number: "", case_title: "", court_type: "", court_name: "",
      state: "", district: "", status: "pending", filing_date: "",
      next_hearing_date: "", petitioner: "", respondent: "", judge_name: "", case_category: "",
    });
    setEditingCase(null);
  };

  const handleEdit = (caseItem: CourtCase) => {
    setEditingCase(caseItem);
    setFormData({
      case_number: caseItem.case_number,
      case_title: caseItem.case_title,
      court_type: caseItem.court_type,
      court_name: caseItem.court_name,
      state: caseItem.state,
      district: caseItem.district || "",
      status: caseItem.status,
      filing_date: caseItem.filing_date || "",
      next_hearing_date: caseItem.next_hearing_date || "",
      petitioner: caseItem.petitioner || "",
      respondent: caseItem.respondent || "",
      judge_name: caseItem.judge_name || "",
      case_category: caseItem.case_category || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.case_number || !formData.case_title || !formData.court_type || !formData.court_name || !formData.state) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    saveCase.mutate({ ...formData, id: editingCase?.id });
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Gavel className="h-5 w-5 text-secondary" />
          Manage Court Cases
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Plus className="h-4 w-4 mr-1" />
              Add Court Case
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">{editingCase ? "Edit Court Case" : "Add Court Case"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Case Number *</Label>
                  <Input
                    value={formData.case_number}
                    onChange={(e) => setFormData({ ...formData, case_number: e.target.value })}
                    placeholder="e.g., WP(C)/2024/1234"
                    className="bg-accent border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Court Type *</Label>
                  <Select value={formData.court_type} onValueChange={(v) => setFormData({ ...formData, court_type: v })}>
                    <SelectTrigger className="bg-accent border-border">
                      <SelectValue placeholder="Select court type" />
                    </SelectTrigger>
                    <SelectContent>
                      {COURT_TYPES.map((type) => (
                        <SelectItem key={type} value={type} className="capitalize">{type.replace("_", " ")}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Case Title *</Label>
                <Input
                  value={formData.case_title}
                  onChange={(e) => setFormData({ ...formData, case_title: e.target.value })}
                  className="bg-accent border-border"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Court Name *</Label>
                  <Input
                    value={formData.court_name}
                    onChange={(e) => setFormData({ ...formData, court_name: e.target.value })}
                    placeholder="e.g., Delhi High Court"
                    className="bg-accent border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>State *</Label>
                  <Select value={formData.state} onValueChange={(v) => setFormData({ ...formData, state: v })}>
                    <SelectTrigger className="bg-accent border-border">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES.map((state) => (
                        <SelectItem key={state} value={state}>{state}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>District</Label>
                  <Input
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="bg-accent border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger className="bg-accent border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((status) => (
                        <SelectItem key={status} value={status} className="capitalize">{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Petitioner</Label>
                  <Input
                    value={formData.petitioner}
                    onChange={(e) => setFormData({ ...formData, petitioner: e.target.value })}
                    className="bg-accent border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Respondent</Label>
                  <Input
                    value={formData.respondent}
                    onChange={(e) => setFormData({ ...formData, respondent: e.target.value })}
                    className="bg-accent border-border"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Filing Date</Label>
                  <Input
                    type="date"
                    value={formData.filing_date}
                    onChange={(e) => setFormData({ ...formData, filing_date: e.target.value })}
                    className="bg-accent border-border"
                  />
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Judge Name</Label>
                  <Input
                    value={formData.judge_name}
                    onChange={(e) => setFormData({ ...formData, judge_name: e.target.value })}
                    className="bg-accent border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Case Category</Label>
                  <Input
                    value={formData.case_category}
                    onChange={(e) => setFormData({ ...formData, case_category: e.target.value })}
                    placeholder="e.g., Criminal, Civil, Writ"
                    className="bg-accent border-border"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-secondary text-secondary-foreground" disabled={saveCase.isPending}>
                {saveCase.isPending ? "Saving..." : editingCase ? "Update Case" : "Add Case"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading court cases...</div>
        ) : cases.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No court cases added yet</div>
        ) : (
          <div className="space-y-3">
            {cases.map((caseItem) => (
              <div key={caseItem.id} className="p-4 rounded-lg bg-accent/50 border border-border">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">{caseItem.case_title}</h4>
                      <Badge variant="outline" className="capitalize">{caseItem.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground font-mono mb-2">{caseItem.case_number}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {caseItem.court_name}
                      </span>
                      <span>{caseItem.state}</span>
                      <span className="capitalize">{caseItem.court_type.replace("_", " ")}</span>
                      {caseItem.next_hearing_date && (
                        <span className="text-orange-400">
                          Next: {format(new Date(caseItem.next_hearing_date), "MMM d, yyyy")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(caseItem)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deleteCase.mutate(caseItem.id)}
                    >
                      <Trash2 className="h-4 w-4" />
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
}

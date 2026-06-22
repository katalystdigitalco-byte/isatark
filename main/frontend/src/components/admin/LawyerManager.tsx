import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Users, Edit, Star, CheckCircle, XCircle, Clock, ShieldCheck } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ReviewDecisionDialog, ReviewDecision } from "./ReviewDecisionDialog";

type Lawyer = {
  id: string;
  name: string;
  specialization: string;
  location: string;
  phone: string | null;
  email: string | null;
  bio: string | null;
  experience_years: number | null;
  rating: number | null;
  verified: boolean | null;
  user_id: string | null;
  created_at: string;
};

const SPECIALIZATIONS = ["Criminal", "Civil", "Family", "Corporate", "Property", "Labor", "Tax", "Cyber", "Constitutional", "Consumer"];

export function LawyerManager() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLawyer, setEditingLawyer] = useState<Lawyer | null>(null);
  const [reviewState, setReviewState] = useState<{
    open: boolean; decision: ReviewDecision; lawyer: Lawyer;
  } | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    specialization: "",
    location: "",
    phone: "",
    email: "",
    bio: "",
    experience_years: "",
    verified: false,
  });

  const { data: lawyers = [], isLoading } = useQuery({
    queryKey: ["admin-lawyers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lawyers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Lawyer[];
    },
  });

  const pendingLawyers = lawyers.filter((l) => !l.verified);
  const verifiedLawyers = lawyers.filter((l) => l.verified);

  const approveLawyer = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from("lawyers")
        .update({
          verified: true,
          review_notes: notes || null,
          reviewed_by: user?.id || null,
          reviewed_at: new Date().toISOString(),
        } as any)
        .eq("id", id);
      if (error) throw error;

      const lawyer = lawyers.find((l) => l.id === id);
      if (lawyer?.user_id) {
        const { data: existing } = await supabase
          .from("user_roles")
          .select("id")
          .eq("user_id", lawyer.user_id)
          .eq("role", "lawyer");

        if (!existing || existing.length === 0) {
          await supabase.from("user_roles").insert({
            user_id: lawyer.user_id,
            role: "lawyer",
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-lawyers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-user-roles"] });
      toast({ title: "Lawyer approved", description: "Approval comment recorded. The lawyer can now access the portal." });
      setReviewState(null);
    },
    onError: (error) => {
      toast({ title: "Error approving lawyer", description: error.message, variant: "destructive" });
    },
  });

  const rejectLawyer = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      // Soft-reject: keep the row but record rejection comment so the applicant can see why
      const { error } = await supabase
        .from("lawyers")
        .update({
          verified: false,
          review_notes: notes,
          reviewed_by: user?.id || null,
          reviewed_at: new Date().toISOString(),
        } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-lawyers"] });
      toast({ title: "Registration rejected", description: "Rejection reason has been recorded." });
      setReviewState(null);
    },
    onError: (error) => {
      toast({ title: "Error rejecting", description: error.message, variant: "destructive" });
    },
  });

  const saveLawyer = useMutation({
    mutationFn: async (data: typeof formData & { id?: string }) => {
      const payload = {
        name: data.name,
        specialization: data.specialization,
        location: data.location,
        phone: data.phone || null,
        email: data.email || null,
        bio: data.bio || null,
        experience_years: data.experience_years ? parseInt(data.experience_years) : null,
        verified: data.verified,
      };

      if (data.id) {
        const { error } = await supabase.from("lawyers").update(payload).eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("lawyers").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-lawyers"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: editingLawyer ? "Lawyer updated" : "Lawyer added successfully" });
    },
    onError: (error) => {
      toast({ title: "Error saving lawyer", description: error.message, variant: "destructive" });
    },
  });

  const deleteLawyer = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("lawyers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-lawyers"] });
      toast({ title: "Lawyer deleted" });
    },
  });

  const resetForm = () => {
    setFormData({ name: "", specialization: "", location: "", phone: "", email: "", bio: "", experience_years: "", verified: false });
    setEditingLawyer(null);
  };

  const handleEdit = (lawyer: Lawyer) => {
    setEditingLawyer(lawyer);
    setFormData({
      name: lawyer.name,
      specialization: lawyer.specialization,
      location: lawyer.location,
      phone: lawyer.phone || "",
      email: lawyer.email || "",
      bio: lawyer.bio || "",
      experience_years: lawyer.experience_years?.toString() || "",
      verified: lawyer.verified || false,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.specialization || !formData.location) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    saveLawyer.mutate({ ...formData, id: editingLawyer?.id });
  };

  return (
    <div className="space-y-6">
      {/* Pending Verification Requests */}
      {pendingLawyers.length > 0 && (
        <Card className="bg-card border-yellow-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Clock className="h-5 w-5 text-yellow-400" />
              Pending Verification Requests
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 ml-2">
                {pendingLawyers.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingLawyers.map((lawyer) => (
                <div key={lawyer.id} className="p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-foreground">{lawyer.name}</h4>
                        <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mb-2">
                        <span>{lawyer.specialization}</span>
                        <span>{lawyer.location}</span>
                        {lawyer.experience_years && <span>{lawyer.experience_years} yrs exp</span>}
                      </div>
                      {lawyer.email && (
                        <p className="text-xs text-muted-foreground">📧 {lawyer.email}</p>
                      )}
                      {lawyer.phone && (
                        <p className="text-xs text-muted-foreground">📱 {lawyer.phone}</p>
                      )}
                      {lawyer.bio && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{lawyer.bio}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Applied: {new Date(lawyer.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => setReviewState({ open: true, decision: "approve", lawyer })}
                        disabled={approveLawyer.isPending}
                      >
                        <ShieldCheck className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-destructive/50 text-destructive hover:bg-destructive/10"
                        onClick={() => setReviewState({ open: true, decision: "reject", lawyer })}
                        disabled={rejectLawyer.isPending}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Verified Lawyers Management */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Users className="h-5 w-5 text-secondary" />
            Verified Lawyers
            {verifiedLawyers.length > 0 && (
              <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30 ml-2">
                {verifiedLawyers.length}
              </Badge>
            )}
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Plus className="h-4 w-4 mr-1" />
                Add Lawyer
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-foreground">{editingLawyer ? "Edit Lawyer" : "Add New Lawyer"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="bg-accent border-border" />
                  </div>
                  <div className="space-y-2">
                    <Label>Specialization *</Label>
                    <select value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })} className="w-full h-10 px-3 rounded-md bg-accent border border-border text-foreground">
                      <option value="">Select...</option>
                      {SPECIALIZATIONS.map((s) => (<option key={s} value={s}>{s}</option>))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Location *</Label>
                    <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="e.g., Mumbai, Maharashtra" className="bg-accent border-border" />
                  </div>
                  <div className="space-y-2">
                    <Label>Experience (years)</Label>
                    <Input type="number" value={formData.experience_years} onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })} className="bg-accent border-border" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="bg-accent border-border" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="bg-accent border-border" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <Textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} className="bg-accent border-border" rows={3} />
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={formData.verified} onCheckedChange={(checked) => setFormData({ ...formData, verified: checked })} />
                  <Label>Verified Lawyer</Label>
                </div>
                <Button type="submit" className="w-full bg-secondary text-secondary-foreground" disabled={saveLawyer.isPending}>
                  {saveLawyer.isPending ? "Saving..." : editingLawyer ? "Update Lawyer" : "Add Lawyer"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading lawyers...</div>
          ) : verifiedLawyers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No verified lawyers yet</div>
          ) : (
            <div className="space-y-3">
              {verifiedLawyers.map((lawyer) => (
                <div key={lawyer.id} className="p-4 rounded-lg bg-accent/50 border border-border flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">{lawyer.name}</h4>
                      <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span>{lawyer.specialization}</span>
                      <span>{lawyer.location}</span>
                      {lawyer.experience_years && <span>{lawyer.experience_years} yrs exp</span>}
                      {lawyer.rating && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                          {lawyer.rating}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(lawyer)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteLawyer.mutate(lawyer.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {reviewState && (
        <ReviewDecisionDialog
          open={reviewState.open}
          decision={reviewState.decision}
          title={reviewState.decision === "approve" ? "Approve Lawyer Registration" : "Reject Lawyer Registration"}
          subjectName={reviewState.lawyer.name}
          isPending={approveLawyer.isPending || rejectLawyer.isPending}
          onCancel={() => setReviewState(null)}
          onConfirm={(notes) => {
            const id = reviewState.lawyer.id;
            if (reviewState.decision === "approve") approveLawyer.mutate({ id, notes });
            else rejectLawyer.mutate({ id, notes });
          }}
        />
      )}
    </div>
  );
}

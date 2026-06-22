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
import { Plus, Trash2, Stethoscope, Edit, Star, CheckCircle, XCircle, Clock, ShieldCheck } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ReviewDecisionDialog, ReviewDecision } from "./ReviewDecisionDialog";

type Counsellor = {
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
  created_at: string;
};

const SPECIALIZATIONS = ["Trauma", "PTSD", "Anxiety", "Depression", "Grief", "Relationship", "Addiction", "Women's Health", "Child Psychology", "General"];

export function CounsellorManager() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCounsellor, setEditingCounsellor] = useState<Counsellor | null>(null);
  const [reviewState, setReviewState] = useState<{
    open: boolean; decision: ReviewDecision; counsellor: Counsellor;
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

  const { data: counsellors = [], isLoading } = useQuery({
    queryKey: ["admin-counsellors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("medical_counsellors")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Counsellor[];
    },
  });

  const pendingCounsellors = counsellors.filter((c) => !c.verified);
  const verifiedCounsellors = counsellors.filter((c) => c.verified);

  const approveCounsellor = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from("medical_counsellors")
        .update({
          verified: true,
          review_notes: notes || null,
          reviewed_by: user?.id || null,
          reviewed_at: new Date().toISOString(),
        } as any)
        .eq("id", id);
      if (error) throw error;

      // Assign counsellor role if linked to a user
      const c = counsellors.find((x) => x.id === id) as any;
      if (c?.user_id) {
        const { data: existing } = await supabase
          .from("user_roles")
          .select("id")
          .eq("user_id", c.user_id)
          .eq("role", "counsellor");
        if (!existing || existing.length === 0) {
          await supabase.from("user_roles").insert({ user_id: c.user_id, role: "counsellor" });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-counsellors"] });
      queryClient.invalidateQueries({ queryKey: ["admin-user-roles"] });
      toast({ title: "Counsellor approved", description: "Approval comment recorded. The counsellor can now access the portal." });
      setReviewState(null);
    },
    onError: (error) => {
      toast({ title: "Error approving counsellor", description: error.message, variant: "destructive" });
    },
  });

  const rejectCounsellor = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from("medical_counsellors")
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
      queryClient.invalidateQueries({ queryKey: ["admin-counsellors"] });
      toast({ title: "Registration rejected", description: "Rejection reason has been recorded." });
      setReviewState(null);
    },
    onError: (error) => {
      toast({ title: "Error rejecting", description: error.message, variant: "destructive" });
    },
  });

  const saveCounsellor = useMutation({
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
        const { error } = await supabase.from("medical_counsellors").update(payload).eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("medical_counsellors").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-counsellors"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: editingCounsellor ? "Counsellor updated" : "Counsellor added successfully" });
    },
    onError: (error) => {
      toast({ title: "Error saving counsellor", description: error.message, variant: "destructive" });
    },
  });

  const deleteCounsellor = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("medical_counsellors").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-counsellors"] });
      toast({ title: "Counsellor deleted" });
    },
  });

  const resetForm = () => {
    setFormData({ name: "", specialization: "", location: "", phone: "", email: "", bio: "", experience_years: "", verified: false });
    setEditingCounsellor(null);
  };

  const handleEdit = (counsellor: Counsellor) => {
    setEditingCounsellor(counsellor);
    setFormData({
      name: counsellor.name,
      specialization: counsellor.specialization,
      location: counsellor.location,
      phone: counsellor.phone || "",
      email: counsellor.email || "",
      bio: counsellor.bio || "",
      experience_years: counsellor.experience_years?.toString() || "",
      verified: counsellor.verified || false,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.specialization || !formData.location) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    saveCounsellor.mutate({ ...formData, id: editingCounsellor?.id });
  };

  return (
    <div className="space-y-6">
      {/* Pending Verification Requests */}
      {pendingCounsellors.length > 0 && (
        <Card className="bg-card border-yellow-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Clock className="h-5 w-5 text-yellow-400" />
              Pending Verification Requests
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 ml-2">
                {pendingCounsellors.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingCounsellors.map((counsellor) => (
                <div key={counsellor.id} className="p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-foreground">{counsellor.name}</h4>
                        <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mb-2">
                        <span>{counsellor.specialization}</span>
                        <span>{counsellor.location}</span>
                        {counsellor.experience_years && <span>{counsellor.experience_years} yrs exp</span>}
                      </div>
                      {counsellor.email && (
                        <p className="text-xs text-muted-foreground">📧 {counsellor.email}</p>
                      )}
                      {counsellor.phone && (
                        <p className="text-xs text-muted-foreground">📱 {counsellor.phone}</p>
                      )}
                      {counsellor.bio && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{counsellor.bio}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Applied: {new Date(counsellor.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => setReviewState({ open: true, decision: "approve", counsellor })}
                        disabled={approveCounsellor.isPending}
                      >
                        <ShieldCheck className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-destructive/50 text-destructive hover:bg-destructive/10"
                        onClick={() => setReviewState({ open: true, decision: "reject", counsellor })}
                        disabled={rejectCounsellor.isPending}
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

      {/* Verified Counsellors Management */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Stethoscope className="h-5 w-5 text-secondary" />
            Verified Counsellors
            {verifiedCounsellors.length > 0 && (
              <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30 ml-2">
                {verifiedCounsellors.length}
              </Badge>
            )}
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Plus className="h-4 w-4 mr-1" />
                Add Counsellor
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-foreground">{editingCounsellor ? "Edit Counsellor" : "Add New Counsellor"}</DialogTitle>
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
                    <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="e.g., Delhi" className="bg-accent border-border" />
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
                  <Label>Verified Counsellor</Label>
                </div>
                <Button type="submit" className="w-full bg-secondary text-secondary-foreground" disabled={saveCounsellor.isPending}>
                  {saveCounsellor.isPending ? "Saving..." : editingCounsellor ? "Update Counsellor" : "Add Counsellor"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading counsellors...</div>
          ) : verifiedCounsellors.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No verified counsellors yet</div>
          ) : (
            <div className="space-y-3">
              {verifiedCounsellors.map((counsellor) => (
                <div key={counsellor.id} className="p-4 rounded-lg bg-accent/50 border border-border flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">{counsellor.name}</h4>
                      <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span>{counsellor.specialization}</span>
                      <span>{counsellor.location}</span>
                      {counsellor.experience_years && <span>{counsellor.experience_years} yrs exp</span>}
                      {counsellor.rating && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                          {counsellor.rating}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(counsellor)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteCounsellor.mutate(counsellor.id)}>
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
          title={reviewState.decision === "approve" ? "Approve Counsellor Registration" : "Reject Counsellor Registration"}
          subjectName={reviewState.counsellor.name}
          isPending={approveCounsellor.isPending || rejectCounsellor.isPending}
          onCancel={() => setReviewState(null)}
          onConfirm={(notes) => {
            const id = reviewState.counsellor.id;
            if (reviewState.decision === "approve") approveCounsellor.mutate({ id, notes });
            else rejectCounsellor.mutate({ id, notes });
          }}
        />
      )}
    </div>
  );
}

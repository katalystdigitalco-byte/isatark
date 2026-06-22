import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ReviewDecisionDialog, ReviewDecision } from "./ReviewDecisionDialog";

export function PoliceRequestManager() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reviewState, setReviewState] = useState<{
    open: boolean;
    decision: ReviewDecision;
    id: string;
    userId: string;
    name: string;
  } | null>(null);

  const { data: requests, isLoading } = useQuery({
    queryKey: ["police-signup-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("police_signup_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({
      id, userId, status, notes,
    }: { id: string; userId: string; status: "approved" | "rejected"; notes: string }) => {
      const { error } = await supabase
        .from("police_signup_requests")
        .update({
          status,
          reviewed_by: user!.id,
          reviewed_at: new Date().toISOString(),
          review_notes: notes || null,
        } as any)
        .eq("id", id);
      if (error) throw error;

      if (status === "approved") {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({ user_id: userId, role: "police" as any });
        if (roleError && !roleError.message.includes("duplicate")) throw roleError;
      }
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["police-signup-requests"] });
      toast({ title: `Request ${status}`, description: `Police signup request has been ${status}.` });
      setReviewState(null);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-400" />
          Police Signup Requests
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!requests?.length ? (
          <p className="text-muted-foreground text-sm">No police signup requests.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Badge #</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Area / District</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Review Comment</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((req: any) => (
                <TableRow key={req.id}>
                  <TableCell className="font-medium">{req.full_name}</TableCell>
                  <TableCell className="font-mono">{req.badge_number}</TableCell>
                  <TableCell>{req.designation}</TableCell>
                  <TableCell>{req.station_name}</TableCell>
                  <TableCell>{req.area}, {req.district}</TableCell>
                  <TableCell>{req.state}</TableCell>
                  <TableCell>{req.phone}</TableCell>
                  <TableCell>
                    <Badge variant={req.status === "approved" ? "default" : req.status === "rejected" ? "destructive" : "secondary"}>
                      {req.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm max-w-[220px]">
                    {req.review_notes ? (
                      <span className="italic text-foreground/90">"{req.review_notes}"</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {req.status === "pending" && (
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-400 border-green-500/30 hover:bg-green-500/10"
                          onClick={() => setReviewState({ open: true, decision: "approve", id: req.id, userId: req.user_id, name: req.full_name })}
                          disabled={reviewMutation.isPending}
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-400 border-red-500/30 hover:bg-red-500/10"
                          onClick={() => setReviewState({ open: true, decision: "reject", id: req.id, userId: req.user_id, name: req.full_name })}
                          disabled={reviewMutation.isPending}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {reviewState && (
        <ReviewDecisionDialog
          open={reviewState.open}
          decision={reviewState.decision}
          title={reviewState.decision === "approve" ? "Approve Police Signup" : "Reject Police Signup"}
          subjectName={reviewState.name}
          isPending={reviewMutation.isPending}
          onCancel={() => setReviewState(null)}
          onConfirm={(notes) =>
            reviewMutation.mutate({
              id: reviewState.id,
              userId: reviewState.userId,
              status: reviewState.decision === "approve" ? "approved" : "rejected",
              notes,
            })
          }
        />
      )}
    </Card>
  );
}

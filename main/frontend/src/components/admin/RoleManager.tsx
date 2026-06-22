import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, UserCog, Shield, Scale, Stethoscope, User, Search, Mail, Loader2, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type UserRole = {
  id: string;
  user_id: string;
  role: "admin" | "moderator" | "user" | "lawyer" | "counsellor";
  created_at: string;
};

type Profile = {
  id: string;
  user_id: string;
  full_name: string | null;
};

type LookedUpUser = {
  user_id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  roles: string[];
  created_at: string;
};

const ROLES = ["admin", "moderator", "user", "lawyer", "counsellor"] as const;

const roleIcons: Record<string, React.ReactNode> = {
  admin: <Shield className="h-3 w-3" />,
  moderator: <UserCog className="h-3 w-3" />,
  user: <User className="h-3 w-3" />,
  lawyer: <Scale className="h-3 w-3" />,
  counsellor: <Stethoscope className="h-3 w-3" />,
};

const roleColors: Record<string, string> = {
  admin: "bg-primary/20 text-primary border-primary/30",
  moderator: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  user: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  lawyer: "bg-secondary/20 text-secondary border-secondary/30",
  counsellor: "bg-purple-500/20 text-purple-400 border-purple-500/30",
};

export function RoleManager() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState<typeof ROLES[number] | "">("");
  const [lookedUpUser, setLookedUpUser] = useState<LookedUpUser | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState("");

  const { data: userRoles = [], isLoading } = useQuery({
    queryKey: ["admin-user-roles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as UserRole[];
    },
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["admin-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, user_id, full_name");
      if (error) throw error;
      return data as Profile[];
    },
  });

  const getProfileName = (userId: string) => {
    const profile = profiles.find((p) => p.user_id === userId);
    return profile?.full_name || "Unknown User";
  };

  const lookupUser = async () => {
    if (!email) {
      setLookupError("Please enter an email address");
      return;
    }

    setIsLookingUp(true);
    setLookupError("");
    setLookedUpUser(null);

    try {
      const { data, error } = await supabase.functions.invoke("admin-lookup-user", {
        body: { email },
      });

      if (error) {
        setLookupError("Failed to look up user. Make sure you have admin access.");
        return;
      }

      if (data?.error) {
        setLookupError(data.error);
        return;
      }

      setLookedUpUser(data as LookedUpUser);
    } catch {
      setLookupError("An error occurred during lookup");
    } finally {
      setIsLookingUp(false);
    }
  };

  const addRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: typeof ROLES[number] }) => {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-roles"] });
      setIsDialogOpen(false);
      setEmail("");
      setSelectedRole("");
      setLookedUpUser(null);
      toast({ title: "Role assigned successfully" });
    },
    onError: (error) => {
      toast({ title: "Error assigning role", description: error.message, variant: "destructive" });
    },
  });

  const deleteRole = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("user_roles").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-roles"] });
      toast({ title: "Role removed" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookedUpUser || !selectedRole) {
      toast({ title: "Please look up a user and select a role", variant: "destructive" });
      return;
    }
    addRole.mutate({ userId: lookedUpUser.user_id, role: selectedRole });
  };

  const resetDialog = () => {
    setEmail("");
    setSelectedRole("");
    setLookedUpUser(null);
    setLookupError("");
  };

  // Group roles by user
  const rolesByUser = userRoles.reduce((acc, role) => {
    if (!acc[role.user_id]) {
      acc[role.user_id] = [];
    }
    acc[role.user_id].push(role);
    return acc;
  }, {} as Record<string, UserRole[]>);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <UserCog className="h-5 w-5 text-secondary" />
          User Roles Management
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetDialog(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Plus className="h-4 w-4 mr-1" />
              Assign Role
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-foreground">Assign Role to User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Lookup */}
              <div className="space-y-2">
                <Label>User Email</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setLookedUpUser(null); setLookupError(""); }}
                      placeholder="Enter user's email address"
                      className="pl-10 bg-accent border-border"
                      type="email"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={lookupUser}
                    disabled={isLookingUp || !email}
                    className="border-border"
                  >
                    {isLookingUp ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {lookupError && (
                  <p className="text-xs text-destructive">{lookupError}</p>
                )}
              </div>

              {/* Looked Up User Info */}
              {lookedUpUser && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <span className="text-sm font-medium text-foreground">User Found</span>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p><strong>Name:</strong> {lookedUpUser.full_name || "Not set"}</p>
                    <p><strong>Email:</strong> {lookedUpUser.email}</p>
                    {lookedUpUser.phone && <p><strong>Phone:</strong> {lookedUpUser.phone}</p>}
                    {lookedUpUser.roles.length > 0 && (
                      <p><strong>Current Roles:</strong> {lookedUpUser.roles.join(", ")}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as typeof ROLES[number])}>
                  <SelectTrigger className="bg-accent border-border">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((role) => (
                      <SelectItem key={role} value={role} className="capitalize">
                        <div className="flex items-center gap-2">
                          {roleIcons[role]}
                          {role}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                className="w-full bg-secondary text-secondary-foreground"
                disabled={addRole.isPending || !lookedUpUser || !selectedRole}
              >
                {addRole.isPending ? "Assigning..." : "Assign Role"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading roles...</div>
        ) : Object.keys(rolesByUser).length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No roles assigned yet</div>
        ) : (
          <div className="space-y-3">
            {Object.entries(rolesByUser).map(([uid, roles]) => (
              <div key={uid} className="p-4 rounded-lg bg-accent/50 border border-border">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-medium text-foreground mb-1">{getProfileName(uid)}</h4>
                    <div className="flex flex-wrap gap-2">
                      {roles.map((role) => (
                        <Badge
                          key={role.id}
                          variant="outline"
                          className={`${roleColors[role.role]} flex items-center gap-1`}
                        >
                          {roleIcons[role.role]}
                          <span className="capitalize">{role.role}</span>
                          <button
                            onClick={() => deleteRole.mutate(role.id)}
                            className="ml-1 hover:text-destructive"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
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

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type AppRole = "admin" | "moderator" | "user" | "lawyer" | "counsellor" | "police";

export function useUserRole() {
  const { user } = useAuth();

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ["user-roles", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      if (error) throw error;
      return data.map((r) => r.role as AppRole);
    },
    enabled: !!user,
  });

  const hasRole = (role: AppRole) => roles.includes(role);
  const isAdmin = hasRole("admin");
  const isLawyer = hasRole("lawyer");
  const isCounsellor = hasRole("counsellor");
  const isModerator = hasRole("moderator");
  const isPolice = hasRole("police");

  return {
    roles,
    isLoading,
    hasRole,
    isAdmin,
    isLawyer,
    isCounsellor,
    isModerator,
    isPolice,
  };
}

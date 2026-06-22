import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Stethoscope, Search, MapPin, Star, Phone, Mail, BadgeCheck, Briefcase } from "lucide-react";

type Counsellor = {
  id: string;
  name: string;
  specialization: string;
  experience_years: number | null;
  location: string;
  phone: string | null;
  email: string | null;
  rating: number | null;
  verified: boolean;
  avatar_url: string | null;
  bio: string | null;
};

const SPECIALIZATIONS = ["All", "Clinical Psychology", "Counseling Psychology", "Trauma Counseling", "Child Psychology", "Family Therapy", "Addiction Counseling", "Crisis Intervention"];

export function CounsellorDirectory() {
  const [search, setSearch] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("All");

  const { data: counsellors = [], isLoading } = useQuery({
    queryKey: ["counsellors-verified"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("medical_counsellors")
        .select("*")
        .eq("verified", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Counsellor[];
    },
  });

  const filteredCounsellors = counsellors.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase()) ||
      c.specialization.toLowerCase().includes(search.toLowerCase());
    const matchesSpecialization =
      selectedSpecialization === "All" || c.specialization === selectedSpecialization;
    return matchesSearch && matchesSpecialization;
  });

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Stethoscope className="h-5 w-5 text-trust-blue" />
          Counsellor Directory
        </CardTitle>
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, location..."
              className="pl-9 bg-accent border-border"
            />
          </div>
          <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
            <SelectTrigger className="w-full sm:w-[200px] bg-accent border-border">
              <SelectValue placeholder="Specialization" />
            </SelectTrigger>
            <SelectContent>
              {SPECIALIZATIONS.map((spec) => (
                <SelectItem key={spec} value={spec}>{spec}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading counsellors...</div>
        ) : filteredCounsellors.length === 0 ? (
          <div className="text-center py-8">
            <Stethoscope className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No verified counsellors found</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredCounsellors.map((counsellor) => (
              <div
                key={counsellor.id}
                className="p-4 rounded-lg bg-accent/50 border border-border hover:border-trust-blue/30 transition-colors"
              >
                <div className="flex gap-4">
                  <Avatar className="h-14 w-14 border-2 border-trust-blue/20">
                    <AvatarFallback className="bg-trust-blue/10 text-trust-blue text-lg">
                      {counsellor.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground truncate">{counsellor.name}</h4>
                      {counsellor.verified && (
                        <BadgeCheck className="h-4 w-4 text-trust-blue flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge variant="outline" className="bg-trust-blue/10 text-trust-blue border-trust-blue/20 text-xs">
                        {counsellor.specialization}
                      </Badge>
                      {counsellor.rating !== null && counsellor.rating > 0 && (
                        <span className="flex items-center gap-1 text-xs text-yellow-400">
                          <Star className="h-3 w-3 fill-current" />
                          {counsellor.rating}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {counsellor.location}
                      </span>
                      {counsellor.experience_years && (
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          {counsellor.experience_years} yrs
                        </span>
                      )}
                    </div>
                    {counsellor.bio && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{counsellor.bio}</p>
                    )}
                    <div className="flex gap-2 mt-3">
                      {counsellor.phone && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs bg-accent border-border hover:bg-trust-blue/10 hover:text-trust-blue"
                          asChild
                        >
                          <a href={`tel:${counsellor.phone}`}>
                            <Phone className="h-3 w-3 mr-1" />
                            Call
                          </a>
                        </Button>
                      )}
                      {counsellor.email && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs bg-accent border-border hover:bg-trust-blue/10 hover:text-trust-blue"
                          asChild
                        >
                          <a href={`mailto:${counsellor.email}`}>
                            <Mail className="h-3 w-3 mr-1" />
                            Email
                          </a>
                        </Button>
                      )}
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

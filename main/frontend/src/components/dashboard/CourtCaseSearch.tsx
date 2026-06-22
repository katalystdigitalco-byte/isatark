import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Scale, MapPin, Calendar, Building2, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { buildEcourtsUrl, ecourtsButtonLabel } from "@/lib/ecourts";

const STATES = [
  "All States",
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal"
];

const COURT_TYPES = ["all", "district", "high_court", "supreme_court"];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hearing: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  disposed: "bg-green-500/20 text-green-400 border-green-500/30",
  reserved: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

export function CourtCaseSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All States");
  const [courtType, setCourtType] = useState("all");

  const { data: cases = [], isLoading, refetch } = useQuery({
    queryKey: ["court-cases", searchQuery, selectedState, courtType],
    queryFn: async () => {
      let query = supabase
        .from("court_cases")
        .select("*")
        .order("next_hearing_date", { ascending: true });

      if (searchQuery) {
        query = query.or(`case_number.ilike.%${searchQuery}%,case_title.ilike.%${searchQuery}%,petitioner.ilike.%${searchQuery}%,respondent.ilike.%${searchQuery}%`);
      }
      if (selectedState !== "All States") {
        query = query.eq("state", selectedState);
      }
      if (courtType !== "all") {
        query = query.eq("court_type", courtType);
      }

      const { data, error } = await query.limit(50);
      if (error) throw error;
      return data;
    },
    enabled: true,
  });

  const handleSearch = () => {
    refetch();
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Search className="h-5 w-5 text-secondary" />
          Court Case Search
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Search cases from District Courts, High Courts, and Supreme Court across India
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search Filters */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <Input
              placeholder="Search by case number, title, petitioner, or respondent..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="bg-accent border-border"
            />
          </div>
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger className="bg-accent border-border">
              <SelectValue placeholder="Select State" />
            </SelectTrigger>
            <SelectContent>
              {STATES.map((state) => (
                <SelectItem key={state} value={state}>{state}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={courtType} onValueChange={setCourtType}>
            <SelectTrigger className="bg-accent border-border">
              <SelectValue placeholder="Court Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courts</SelectItem>
              <SelectItem value="district">District Court</SelectItem>
              <SelectItem value="high_court">High Court</SelectItem>
              <SelectItem value="supreme_court">Supreme Court</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSearch} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
          <Search className="h-4 w-4 mr-2" />
          Search Cases
        </Button>

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Searching cases...</div>
        ) : cases.length === 0 ? (
          <div className="text-center py-10 space-y-4">
            <Scale className="h-12 w-12 text-muted-foreground mx-auto" />
            <div>
              <p className="text-foreground font-medium">No cases in our local index</p>
              <p className="text-sm text-muted-foreground">
                Indian court records aren't aggregated in one API. Search directly on the
                official portal — we'll pre-fill what we can.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild variant="outline" size="sm">
                <a
                  href={buildEcourtsUrl({
                    caseNumber: searchQuery,
                    courtType: courtType !== "all" ? courtType : null,
                    state: selectedState !== "All States" ? selectedState : null,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                  {ecourtsButtonLabel({
                    caseNumber: searchQuery,
                    courtType: courtType !== "all" ? courtType : null,
                    state: selectedState !== "All States" ? selectedState : null,
                  })}
                </a>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <a href="/dashboard/court-portals">Browse all court portals →</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {cases.map((caseItem) => (
              <div key={caseItem.id} className="p-4 rounded-lg bg-accent/50 border border-border hover:border-secondary/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">{caseItem.case_title}</h4>
                      <Badge variant="outline" className={statusColors[caseItem.status] || "bg-muted"}>
                        {caseItem.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Case No: <span className="text-foreground font-mono">{caseItem.case_number}</span>
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {caseItem.court_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {caseItem.district ? `${caseItem.district}, ` : ""}{caseItem.state}
                      </span>
                      {caseItem.next_hearing_date && (
                        <span className="flex items-center gap-1 text-orange-400">
                          <Calendar className="h-3 w-3" />
                          Next: {format(new Date(caseItem.next_hearing_date), "MMM d, yyyy")}
                        </span>
                      )}
                    </div>
                    {(caseItem.petitioner || caseItem.respondent) && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {caseItem.petitioner} <span className="text-foreground">vs</span> {caseItem.respondent}
                      </p>
                    )}
                    <div className="mt-3">
                      <a
                        href={buildEcourtsUrl({
                          caseNumber: caseItem.case_number,
                          courtType: caseItem.court_type,
                          state: caseItem.state,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        {ecourtsButtonLabel({
                          caseNumber: caseItem.case_number,
                          courtType: caseItem.court_type,
                          state: caseItem.state,
                        })}
                      </a>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize shrink-0">
                    {caseItem.court_type.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

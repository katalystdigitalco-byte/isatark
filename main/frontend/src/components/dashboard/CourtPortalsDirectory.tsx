import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, ExternalLink, Building2, Gavel, Scale, ShieldCheck, Landmark } from "lucide-react";
import {
  ALL_COURT_PORTALS,
  HIGH_COURTS,
  TRIBUNALS,
  CONSUMER_FORUMS,
  SUPREME_COURT,
  ECOURTS_DISTRICT,
  INDIAN_STATES,
  type CourtPortal,
} from "@/lib/ecourts";

const CATEGORIES = ["All", "Supreme", "District", "High Court", "Tribunal", "Consumer"] as const;

const categoryIcon: Record<CourtPortal["category"], typeof Scale> = {
  Supreme: Landmark,
  "High Court": Gavel,
  District: Building2,
  Tribunal: ShieldCheck,
  Consumer: Scale,
};

const categoryColor: Record<CourtPortal["category"], string> = {
  Supreme: "bg-primary/15 text-primary border-primary/30",
  "High Court": "bg-secondary/15 text-secondary border-secondary/30",
  District: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Tribunal: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  Consumer: "bg-purple-500/15 text-purple-300 border-purple-500/30",
};

export function CourtPortalsDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [stateFilter, setStateFilter] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_COURT_PORTALS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (stateFilter !== "All") {
        // pan-India portals (states === []) match every state filter
        if (p.states.length > 0 && !p.states.includes(stateFilter)) return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.states.some((s) => s.toLowerCase().includes(q)) ||
        (p.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, category, stateFilter]);

  const stats = [
    { label: "Supreme Court", value: 1, color: "text-primary" },
    { label: "High Courts", value: HIGH_COURTS.length, color: "text-secondary" },
    { label: "Tribunals", value: TRIBUNALS.length, color: "text-orange-400" },
    { label: "Consumer Forums", value: CONSUMER_FORUMS.length, color: "text-purple-300" },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-secondary/15 flex items-center justify-center shrink-0">
              <Landmark className="h-6 w-6 text-secondary" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-foreground">Indian Court Portals</h2>
              <p className="text-sm text-muted-foreground">
                Direct, official links to every High Court, the Supreme Court, district
                eCourts services, tribunals and consumer forums across India.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {stats.map((s) => (
                <div key={s.label} className="px-3 py-2 rounded-lg bg-accent/50 border border-border min-w-[110px]">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className={`text-lg font-semibold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick access */}
      <div className="grid gap-4 md:grid-cols-2">
        <PortalCard portal={SUPREME_COURT} featured />
        <PortalCard portal={ECOURTS_DISTRICT} featured />
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Search className="h-5 w-5 text-secondary" />
            Browse Court Portals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <Input
              placeholder="Search by name, state or keyword…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-accent border-border md:col-span-1"
            />
            <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
              <SelectTrigger className="bg-accent border-border">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="bg-accent border-border">
                <SelectValue placeholder="State / UT" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All States &amp; UTs</SelectItem>
                {INDIAN_STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {ALL_COURT_PORTALS.length} portals
          </p>

          {filtered.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              No portals match your filters.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <PortalCard key={p.url} portal={p} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PortalCard({ portal, featured }: { portal: CourtPortal; featured?: boolean }) {
  const Icon = categoryIcon[portal.category];
  return (
    <a
      href={portal.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block p-4 rounded-lg border transition-colors ${
        featured
          ? "bg-gradient-to-br from-secondary/10 via-card to-primary/10 border-secondary/30 hover:border-secondary/60"
          : "bg-accent/40 border-border hover:border-secondary/30"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-lg bg-secondary/15 flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5 text-secondary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-foreground leading-tight">{portal.name}</h4>
            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-secondary shrink-0 mt-0.5" />
          </div>
          <Badge variant="outline" className={`mt-2 text-[10px] ${categoryColor[portal.category]}`}>
            {portal.category}
          </Badge>
          {portal.description && (
            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{portal.description}</p>
          )}
          {portal.states.length > 0 && (
            <p className="text-[11px] text-muted-foreground mt-2 truncate">
              {portal.states.join(", ")}
            </p>
          )}
        </div>
      </div>
    </a>
  );
}

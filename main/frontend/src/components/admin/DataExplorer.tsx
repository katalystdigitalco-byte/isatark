import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Database, Download, Search, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

const TABLES = [
  "profiles",
  "user_roles",
  "lawyers",
  "medical_counsellors",
  "cases",
  "court_cases",
  "appointments",
  "documents",
  "sos_alerts",
  "otp_verifications",
  "chatbot_config",
] as const;

type TableName = typeof TABLES[number];

const PAGE_SIZE = 20;

export function DataExplorer() {
  const [selectedTable, setSelectedTable] = useState<TableName>("profiles");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["data-explorer", selectedTable, page],
    queryFn: async () => {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data: rows, error, count } = await supabase
        .from(selectedTable)
        .select("*", { count: "exact" })
        .range(from, to)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return { rows: rows || [], count: count || 0 };
    },
  });

  const rows = data?.rows || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  const filteredRows = searchQuery
    ? rows.filter((row: Record<string, unknown>) =>
        Object.values(row).some((val) =>
          String(val ?? "").toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : rows;

  const handleExportCSV = () => {
    if (filteredRows.length === 0) return;
    const headers = columns.join(",");
    const csvRows = filteredRows.map((row: Record<string, unknown>) =>
      columns.map((col) => {
        const val = row[col];
        const str = val === null || val === undefined ? "" : typeof val === "object" ? JSON.stringify(val) : String(val);
        return `"${str.replace(/"/g, '""')}"`;
      }).join(",")
    );
    const csv = [headers, ...csvRows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedTable}_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatCellValue = (val: unknown): string => {
    if (val === null || val === undefined) return "—";
    if (typeof val === "boolean") return val ? "✓" : "✗";
    if (typeof val === "object") return JSON.stringify(val).slice(0, 80);
    const s = String(val);
    return s.length > 60 ? s.slice(0, 57) + "..." : s;
  };

  return (
    <div className="space-y-4">
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Database className="h-5 w-5 text-primary" />
            Data Explorer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={selectedTable}
              onValueChange={(v) => {
                setSelectedTable(v as TableName);
                setPage(0);
                setSearchQuery("");
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TABLES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter current page..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`h-4 w-4 mr-1 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>

            <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={filteredRows.length === 0}>
              <Download className="h-4 w-4 mr-1" />
              Export CSV
            </Button>

            <Badge variant="secondary" className="ml-auto">
              {totalCount} total rows
            </Badge>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {searchQuery ? "No matching rows found" : "No data in this table"}
            </div>
          ) : (
            <div className="border border-border rounded-lg overflow-auto max-h-[60vh]">
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((col) => (
                      <TableHead key={col} className="whitespace-nowrap text-xs font-semibold">
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row: Record<string, unknown>, i: number) => (
                    <TableRow key={i}>
                      {columns.map((col) => (
                        <TableCell key={col} className="text-xs whitespace-nowrap max-w-[200px] truncate">
                          {formatCellValue(row[col])}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {page + 1} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
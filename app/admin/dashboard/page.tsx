"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Database, Clock, Activity, AlertTriangle, ArrowUpRight, FileText, CheckCircle2, Search, Download, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import ExportModal from "@/components/admin/ExportModal";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const stats = [
  { label: "Total Materials", value: "12,450", change: "+5.2%", icon: Database, positive: true },
  { label: "Pending Reviews", value: "45", change: "Needs Action", icon: Clock, positive: false },
  { label: "Import Health", value: "98.2%", change: "Last 24h", icon: Activity, positive: true },
];

const integrityByFamily = [
  { family: "Polypropylene (PP)", records: "4,230", completeness: 92, gaps: "None", color: "hsl(142,76%,36%)", filterKey: "PP" },
  { family: "Polyamide (PA6, PA66)", records: "3,105", completeness: 78, gaps: "Viscosity, Impact", color: "hsl(38,92%,50%)", filterKey: "PA66" },
  { family: "ABS Standard", records: "2,890", completeness: 85, gaps: "Thermal", color: "hsl(217,91%,60%)", filterKey: "ABS" },
  { family: "Polycarbonate (PC)", records: "1,450", completeness: 95, gaps: "None", color: "hsl(142,76%,36%)", filterKey: "PC" },
];

const integrityBySource = [
  { family: "Supplier API", records: "6,200", completeness: 96, gaps: "None", color: "hsl(142,76%,36%)", filterKey: "" },
  { family: "Manual Entry", records: "3,800", completeness: 72, gaps: "Density, Thermal", color: "hsl(38,92%,50%)", filterKey: "" },
  { family: "Scraped Data", records: "2,450", completeness: 64, gaps: "Multiple fields", color: "hsl(0,84%,60%)", filterKey: "" },
];

const allImports = [
  { title: "Batch #2023-A4", desc: "Polypropylene dataset", status: "15% Gaps", time: "2h ago", statusColor: "text-[hsl(38,92%,50%)]", stats: { success: 3595, fail: 635, total: 4230 }, errors: ["Invalid Density at Row 45", "Missing Tensile Strength at Row 112", "Duplicate entry at Row 230"] },
  { title: "Supplier Feed: BASF", desc: "Automatic ingestion", status: "Complete", time: "5h ago", statusColor: "text-[hsl(142,76%,36%)]", stats: { success: 1200, fail: 0, total: 1200 }, errors: [] },
  { title: "Manual Entry: J. Doe", desc: "Updated 12 records", status: "Pending", time: "1d ago", statusColor: "text-[hsl(215,20%,65%)]", stats: { success: 10, fail: 2, total: 12 }, errors: ["Invalid polymer code at Row 3", "MFR out of range at Row 8"] },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [integrityView, setIntegrityView] = useState<"family" | "source">("family");
  const [exportOpen, setExportOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedImport, setSelectedImport] = useState<typeof allImports[0] | null>(null);

  // Debounced search (300ms)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const integrityData = integrityView === "family" ? integrityByFamily : integrityBySource;

  const filteredIntegrity = useMemo(() => {
    if (!debouncedQuery) return integrityData;
    const q = debouncedQuery.toLowerCase();
    return integrityData.filter((r) => r.family.toLowerCase().includes(q) || r.gaps.toLowerCase().includes(q));
  }, [debouncedQuery, integrityData]);

  const filteredImports = useMemo(() => {
    if (!debouncedQuery) return allImports;
    const q = debouncedQuery.toLowerCase();
    return allImports.filter((r) => r.title.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q));
  }, [debouncedQuery]);

  const handleManage = useCallback((filterKey: string) => {
    if (filterKey) {
      router.push(`/admin/materials?polymer=${filterKey}`);
      toast({ title: "Filter Applied", description: `Showing ${filterKey} materials.` });
    } else {
      router.push("/admin/materials");
    }
  }, [router]);

  const openImportDrawer = useCallback((item: typeof allImports[0]) => {
    setSelectedImport(item);
    setDrawerOpen(true);
  }, []);

  const handleGapClick = useCallback((gapType: string) => {
    router.push(`/admin/materials?status=Draft&gap=${gapType}`);
    toast({ title: "Filter Applied", description: `Showing materials with missing ${gapType} data.` });
  }, [router]);

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:h-14 border-b border-border bg-card shrink-0 gap-2">
        <h1 className="text-lg font-semibold text-foreground">Analytics Overview</h1>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Last 30 Days</span>
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search data..."
              className="h-8 pl-9 pr-8 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary w-48"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <button
            onClick={() => setExportOpen(true)}
            className="h-8 px-3 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-colors flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <s.icon className="h-5 w-5 text-primary" />
                <span className={`text-xs font-medium ${s.positive ? "text-[hsl(var(--success))]" : "text-[hsl(var(--warning))]"}`}>
                  {s.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Integrity Table */}
          <div className="lg:col-span-2 rounded-lg border border-border bg-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-5 py-4 border-b border-border gap-2">
              <h2 className="text-sm font-semibold text-foreground">Database Integrity Status</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setIntegrityView("family")}
                  className={cn("text-xs px-3 py-1 rounded-md font-medium transition-colors", integrityView === "family" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary")}
                >
                  By Family
                </button>
                <button
                  onClick={() => setIntegrityView("source")}
                  className={cn("text-xs px-3 py-1 rounded-md font-medium transition-colors", integrityView === "source" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary")}
                >
                  By Source
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              {filteredIntegrity.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-muted-foreground">No matching records</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold">{integrityView === "family" ? "Polymer Family" : "Data Source"}</th>
                      <th className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold">Records</th>
                      <th className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold">Completeness</th>
                      <th className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold hidden sm:table-cell">Gaps</th>
                      <th className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIntegrity.map((row) => (
                      <tr key={row.family} className="border-b border-border/50 hover:bg-secondary/30">
                        <td className="px-4 sm:px-5 py-3 font-medium text-foreground">{row.family}</td>
                        <td className="px-4 sm:px-5 py-3 text-muted-foreground">{row.records}</td>
                        <td className="px-4 sm:px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 rounded-full bg-secondary overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${row.completeness}%`, backgroundColor: row.color }} />
                            </div>
                            <span className="text-xs text-muted-foreground">{row.completeness}%</span>
                          </div>
                        </td>
                        <td className="px-4 sm:px-5 py-3 text-xs text-muted-foreground hidden sm:table-cell">{row.gaps}</td>
                        <td className="px-4 sm:px-5 py-3">
                          <button onClick={() => handleManage(row.filterKey)} className="text-xs text-primary hover:underline font-medium">Manage</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Recent Imports */}
          <div className="rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Recent Imports</h2>
            </div>
            <div className="divide-y divide-border/50">
              {filteredImports.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-muted-foreground">No matching records</div>
              ) : (
                filteredImports.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => openImportDrawer(item)}
                    className="w-full text-left px-4 sm:px-5 py-3.5 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <span className="text-[10px] text-muted-foreground">{item.time}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                      <span className={`text-xs font-medium ${item.statusColor}`}>{item.status}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
            <div className="px-4 sm:px-5 py-3 border-t border-border">
              <button onClick={() => router.push("/admin/import")} className="text-xs text-primary hover:underline font-medium">View All History</button>
            </div>
          </div>
        </div>

        {/* Data-Gap Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Data-Gap Analytics</h3>
              <button
                onClick={() => router.push("/admin/analytics")}
                className="text-xs text-primary hover:underline font-medium flex items-center gap-1"
              >
                View Full Report <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              <button onClick={() => handleGapClick("Thermal")} className="w-full flex items-center gap-3 text-left hover:bg-secondary/30 rounded-md p-1 -m-1 transition-colors">
                <AlertTriangle className="h-4 w-4 text-[hsl(var(--warning))]" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-foreground">Missing Thermal Data</p>
                  <div className="mt-1 w-full h-1.5 rounded-full bg-secondary">
                    <div className="h-full w-[35%] rounded-full bg-[hsl(var(--warning))]" />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">35%</span>
              </button>
              <button onClick={() => handleGapClick("Mechanical")} className="w-full flex items-center gap-3 text-left hover:bg-secondary/30 rounded-md p-1 -m-1 transition-colors">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-foreground">Missing Mechanical Data</p>
                  <div className="mt-1 w-full h-1.5 rounded-full bg-secondary">
                    <div className="h-full w-[22%] rounded-full bg-destructive" />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">22%</span>
              </button>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Review Queue</h3>
            <div className="flex items-center gap-3 text-muted-foreground">
              <FileText className="h-10 w-10 text-secondary" />
              <div>
                <p className="text-2xl font-bold text-foreground">45</p>
                <p className="text-xs">Requires admin approval</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      <ExportModal open={exportOpen} onOpenChange={setExportOpen} filteredCount={filteredIntegrity.length} selectedCount={0} totalCount={12450} />

      {/* Import Detail Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-base">{selectedImport?.title}</SheetTitle>
            <SheetDescription className="text-xs">{selectedImport?.desc} · {selectedImport?.time}</SheetDescription>
          </SheetHeader>
          {selectedImport && (
            <div className="mt-6 space-y-5">
              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-md border border-border p-3 text-center">
                  <p className="text-lg font-bold text-foreground">{selectedImport.stats.total}</p>
                  <p className="text-[10px] text-muted-foreground">Total</p>
                </div>
                <div className="rounded-md border border-border p-3 text-center">
                  <p className="text-lg font-bold text-[hsl(var(--success))]">{selectedImport.stats.success}</p>
                  <p className="text-[10px] text-muted-foreground">Success</p>
                </div>
                <div className="rounded-md border border-border p-3 text-center">
                  <p className="text-lg font-bold text-destructive">{selectedImport.stats.fail}</p>
                  <p className="text-[10px] text-muted-foreground">Failed</p>
                </div>
              </div>

              {/* Errors */}
              {selectedImport.errors.length > 0 ? (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Error Log</h4>
                  <div className="space-y-1.5">
                    {selectedImport.errors.map((err, i) => (
                      <div key={i} className="flex items-start gap-2 p-2.5 rounded-md bg-destructive/5 border border-destructive/20">
                        <AlertTriangle className="h-3.5 w-3.5 text-destructive shrink-0 mt-0.5" />
                        <p className="text-xs text-foreground">{err}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 rounded-md bg-[hsl(var(--success)/0.1)] border border-[hsl(var(--success)/0.2)]">
                  <CheckCircle2 className="h-4 w-4 text-[hsl(var(--success))]" />
                  <p className="text-xs text-foreground font-medium">All records imported successfully</p>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  const blob = new Blob([`Error Log for ${selectedImport.title}\n\n${selectedImport.errors.join("\n") || "No errors"}`], { type: "text/plain" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${selectedImport.title.replace(/\s+/g, "_")}_errors.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                  toast({ title: "Downloaded", description: "Error log saved." });
                }}
              >
                Download Error Log
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

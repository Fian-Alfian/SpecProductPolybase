"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Download, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import MaterialRowActions from "@/components/admin/MaterialRowActions";
import ExportModal from "@/components/admin/ExportModal";
import { Checkbox } from "@/components/ui/checkbox";
import { materials as materialData } from "@/data/materials";

interface Material {
  id: string; 
  name: string; 
  polymer: string; 
  density: string; 
  updated: string; 
  status: string; 
  note: string;
}

const initialMaterials: Material[] = materialData.map((m) => ({
  id: m.id,
  name: m.designation,
  polymer: m.category,
  density: `${m.density} g/cm³`,
  updated: "Just now",
  status: m.status,
  note: m.fillerContent || "",
}));

const polymerOptions = ["All Polymers", "PP", "PA66", "ABS", "PC", "HDPE", "LDPE", "PET"];
const statusOptions = ["All Status", "Published", "Draft"];

let nextId = 200;

function AdminMaterialsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [gapFilter, setGapFilter] = useState<string | null>(null);
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [polymerFilter, setPolymerFilter] = useState("All Polymers");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    const status = searchParams.get("status");
    const polymer = searchParams.get("polymer");
    const query = searchParams.get("search");
    const gap = searchParams.get("gap");

    if (status) setStatusFilter(status);
    if (polymer) setPolymerFilter(polymer);
    if (query) setSearch(query);
    if (gap) setGapFilter(gap);
  }, [searchParams]);

  const filtered = materials.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase()) ||
      m.polymer.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All Status" || m.status === statusFilter;

    const matchesPolymer =
      polymerFilter === "All Polymers" || m.polymer === polymerFilter;

    const matchesGap =
      !gapFilter ||
      (gapFilter === "Thermal" && !m.note.toLowerCase().includes("thermal")) ||
      (gapFilter === "Mechanical" && !m.note.toLowerCase().includes("mechanical"));

    return matchesSearch && matchesStatus && matchesPolymer && matchesGap;
  });

  const toggleSelect = (id: string) => setSelected((s) => {
    const next = new Set(s);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((m) => m.id)));
  };

  const handleDuplicate = useCallback((m: Material) => {
    const newId = `MAT-${nextId++}`;
    setMaterials((prev) => [...prev, { ...m, id: newId, name: `${m.name} (Copy)`, status: "Draft", updated: "Just now" }]);
  }, []);

  const handleDelete = useCallback((id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
    setSelected((s) => { const n = new Set(s); n.delete(id); return n; });
  }, []);

  const handleUpdate = useCallback((id: string, updates: Partial<Material>) => {
    setMaterials((prev) => prev.map((m) => m.id === id ? { ...m, ...updates } : m));
  }, []);

  return (
    <div className="flex-1 overflow-y-auto">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:h-14 border-b border-border bg-card shrink-0 gap-2">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Material Management</h1>
          <p className="text-xs text-muted-foreground">Manage, audit, and publish plastic material specifications.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setExportOpen(true)} className="h-8 px-3 text-xs font-medium rounded-md border border-border text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Export Report</span>
          </button>
          <button onClick={() => router.push("/admin/materials/new")} className="h-8 px-3 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-colors flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5" /> Add Material
          </button>
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, ID or polymer type..." className="w-full h-9 pl-9 pr-3 text-sm rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-9 px-3 text-xs rounded-md bg-background border border-border text-muted-foreground focus:outline-none">
            {statusOptions.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={polymerFilter} onChange={(e) => { setPolymerFilter(e.target.value); setPage(1); }} className="h-9 px-3 text-xs rounded-md bg-background border border-border text-muted-foreground focus:outline-none">
            {polymerOptions.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 w-10">
                    <Checkbox checked={filtered.length > 0 && selected.size === filtered.length} onCheckedChange={toggleAll} />
                  </th>
                  {["ID", "Material Name", "Polymer", "Density", "Updated", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-muted-foreground">No materials match your filters.</td></tr>
                ) : (
                  filtered.map((m) => (
                    <tr key={m.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-3">
                        <Checkbox checked={selected.has(m.id)} onCheckedChange={() => toggleSelect(m.id)} />
                      </td>
                      <td className="px-4 sm:px-5 py-3 text-primary font-mono text-xs">#{m.id}</td>
                      <td className="px-4 sm:px-5 py-3">
                        <p className="font-medium text-foreground">{m.name}</p>
                        {m.note && <p className="text-[10px] text-muted-foreground mt-0.5">{m.note}</p>}
                      </td>
                      <td className="px-4 sm:px-5 py-3">
                        <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">{m.polymer}</span>
                      </td>
                      <td className="px-4 sm:px-5 py-3 text-muted-foreground font-mono text-xs">{m.density}</td>
                      <td className="px-4 sm:px-5 py-3 text-xs text-muted-foreground">{m.updated}</td>
                      <td className="px-4 sm:px-5 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${m.status === "Published" ? "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))]" : "bg-muted text-muted-foreground"}`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="px-4 sm:px-5 py-3">
                        <MaterialRowActions material={m} onDuplicate={handleDuplicate} onDelete={handleDelete} onUpdate={handleUpdate} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-3 border-t border-border gap-2">
            <p className="text-xs text-muted-foreground">
              Showing {filtered.length} of {materials.length} results
              {selected.size > 0 && <span className="ml-2 text-primary font-medium">({selected.size} selected)</span>}
            </p>
            <div className="flex items-center gap-1">
              <button className="h-7 px-2.5 text-xs rounded-md text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1">
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              {[1, 2, 3].map((p) => (
                <button key={p} onClick={() => setPage(p)} className={`h-7 w-7 text-xs rounded-md transition-colors ${page === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}>{p}</button>
              ))}
              <button className="h-7 px-2.5 text-xs rounded-md text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1">
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ExportModal open={exportOpen} onOpenChange={setExportOpen} filteredCount={filtered.length} selectedCount={selected.size} totalCount={12450} />
    </div>
  );
}

export default function AdminMaterials() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading materials...</div>}>
      <AdminMaterialsContent />
    </Suspense>
  );
}

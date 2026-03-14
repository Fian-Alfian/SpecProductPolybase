import { useState, useEffect, useRef } from "react";
import { Download, FileSpreadsheet, FileText, Settings2, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { materials } from "@/data/materials";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  filteredCount: number;
  selectedCount: number;
  totalCount: number;
}

type Format = "csv" | "xlsx" | "pdf";
type Scope = "current" | "selected" | "full";

const formats: { id: Format; label: string; desc: string; icon: React.ElementType }[] = [
  { id: "csv", label: "CSV", desc: "Raw data for processing", icon: FileText },
  { id: "xlsx", label: "Excel (.xlsx)", desc: "Formatted spreadsheet", icon: FileSpreadsheet },
  { id: "pdf", label: "PDF Summary", desc: "Formal document with branding", icon: FileText },
];

const fieldGroups = [
  { id: "basic", label: "Basic Info", desc: "ID, Name, Polymer Type" },
  { id: "technical", label: "Technical Specs", desc: "Density, MFR, Tensile Strength" },
  { id: "regulatory", label: "Regulatory", desc: "RoHS, REACH, UL94" },
  { id: "metadata", label: "Internal Metadata", desc: "Created By, Updated, Status" },
];

const ExportModal = ({ open, onOpenChange, filteredCount, selectedCount, totalCount }: Props) => {
  const [format, setFormat] = useState<Format>("xlsx");
  const [scope, setScope] = useState<Scope>("current");
  const [fields, setFields] = useState<string[]>(["basic", "technical", "regulatory", "metadata"]);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastExport = useRef<number>(0);

  const toggleField = (id: string) => {
    setFields((f) => f.includes(id) ? f.filter((x) => x !== id) : [...f, id]);
  };

  const recordCount = scope === "current" ? filteredCount : scope === "selected" ? selectedCount : totalCount;
  
  const getExportData = () => {
    if (scope === "current") {
      return materials.slice(0, filteredCount);
    }

    if (scope === "selected") {
      return materials.slice(0, selectedCount);
    }

    return materials;
  };

  const handleExport = () => {
    if (scope === "full") {
      const now = Date.now();
      if (now - lastExport.current < 600000) {
        toast({ title: "Rate Limited", description: "Full database exports limited to once per 10 minutes.", variant: "destructive" });
        return;
      }
      lastExport.current = now;
    }
    if (fields.length === 0) {
      toast({ title: "No fields selected", description: "Select at least one field group.", variant: "destructive" });
      return;
    }

    setExporting(true);
    setProgress(0);

    const duration = scope === "full" ? 3000 : 1200;
    const interval = 50;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += interval;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setExporting(false);
        const filename = `Dutabudi_export_${new Date().toISOString().slice(0, 10)}.${format}`;
        toast({ title: "Export Complete!", description: `${filename} is ready (${recordCount} records).` });

        // Ambil data dari materials.ts
        let data = materials;

        if (scope === "current") {
          data = materials.slice(0, filteredCount);
        }

        if (scope === "selected") {
          data = materials.slice(0, selectedCount);
        }

        if (format === "csv") {
          exportCSV(data, filename);
        }

        if (format === "xlsx") {
          exportXLSX(data, filename);
        }

        if (format === "pdf") {
          exportPDF(data, filename);
        }
        onOpenChange(false);
      }
    }, interval);
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
  };

  const exportCSV = (data: any[], filename: string) => {
    const rows = data.map((m) => ({
      ID: m.id,
      Name: m.designation,
      Polymer: m.category,
      Density: m.density,
      Manufacturer: m.manufacturer,
      Status: m.status,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(ws);

    const blob = new Blob([csv], { type: "text/csv" });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportXLSX = (data: any[], filename: string) => {
    const rows = data.map((m) => ({
      ID: m.id,
      Name: m.designation,
      Polymer: m.category,
      Density: m.density,
      Manufacturer: m.manufacturer,
      Status: m.status,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Materials");

    XLSX.writeFile(wb, filename);
  };

  const exportPDF = (data: any[], filename: string) => {
    const doc = new jsPDF();

    const rows = data.map((m) => [
      m.id,
      m.designation,
      m.category,
      m.density,
      m.manufacturer,
    ]);

    autoTable(doc, {
      head: [["ID", "Name", "Polymer", "Density", "Manufacturer"]],
      body: rows,
    });

    doc.save(filename);
  };

  // Reset on close
  useEffect(() => {
    if (!open) { setExporting(false); setProgress(0); }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Settings2 className="h-4 w-4 text-primary" /> Configure Export
          </DialogTitle>
          <DialogDescription className="text-xs">
            Choose format, scope, and fields for your export report.
          </DialogDescription>
        </DialogHeader>

        {exporting ? (
          <div className="py-8 space-y-4">
            <p className="text-sm text-center text-foreground font-medium">Generating Report...</p>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">{Math.round(progress)}% — {recordCount} records</p>
          </div>
        ) : (
          <div className="space-y-5 py-2">
            {/* Format */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Format</Label>
              <div className="grid grid-cols-3 gap-2">
                {formats.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f.id)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-colors text-center",
                      format === f.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-muted-foreground/40 text-muted-foreground"
                    )}
                  >
                    <f.icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Scope */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data Scope</Label>
              <div className="space-y-1.5">
                {([
                  { id: "current" as Scope, label: "Current View", count: filteredCount },
                  { id: "selected" as Scope, label: "Selected Rows", count: selectedCount },
                  { id: "full" as Scope, label: "Full Database", count: totalCount },
                ]).map((s) => (
                  <label
                    key={s.id}
                    className={cn(
                      "flex items-center gap-3 p-2.5 rounded-md border cursor-pointer transition-colors",
                      scope === s.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/30"
                    )}
                  >
                    <input
                      type="radio"
                      name="scope"
                      checked={scope === s.id}
                      onChange={() => setScope(s.id)}
                      className="accent-[hsl(var(--primary))]"
                    />
                    <span className="text-xs font-medium text-foreground flex-1">{s.label}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{s.count.toLocaleString()} records</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Fields */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Include Fields</Label>
              <div className="grid grid-cols-2 gap-2">
                {fieldGroups.map((g) => (
                  <label
                    key={g.id}
                    className={cn(
                      "flex items-start gap-2 p-2.5 rounded-md border cursor-pointer transition-colors",
                      fields.includes(g.id) ? "border-primary/50 bg-primary/5" : "border-border"
                    )}
                  >
                    <Checkbox
                      checked={fields.includes(g.id)}
                      onCheckedChange={() => toggleField(g.id)}
                      className="mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-medium text-foreground">{g.label}</span>
                      <p className="text-[10px] text-muted-foreground">{g.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {!exporting && (
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button size="sm" onClick={handleExport} className="gap-1.5">
              <Download className="h-3.5 w-3.5" /> Start Export
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ExportModal;

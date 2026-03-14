"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { Upload, FileSpreadsheet, X, RefreshCw, Database, HelpCircle, Download, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

// --- Types ---
interface RowData {
  id: string;
  row: string;
  matId: string;
  polymer: string;
  grade: string;
  test: string;
  density: string;
}

type CellField = "matId" | "polymer" | "grade" | "test" | "density";

interface ValidatedRow extends RowData {
  status: "Ready" | "Invalid Data" | "Type Error";
  errors: Partial<Record<CellField, "missing" | "type_error">>;
}

// --- Validation ---
const validateRow = (row: RowData): ValidatedRow => {
  const errors: ValidatedRow["errors"] = {};

  if (!row.matId.trim()) errors.matId = "missing";
  if (!row.polymer.trim()) errors.polymer = "missing";
  if (!row.grade.trim()) errors.grade = "missing";
  if (!row.test.trim()) errors.test = "missing";

  const densityVal = row.density?.toString().trim().replace(/"/g, "");
  if (!densityVal) {
    errors.density = "missing";
  } else if (isNaN(Number(densityVal))) {
    errors.density = "type_error";
  }

  const hasMissing = Object.values(errors).includes("missing");
  const hasTypeError = Object.values(errors).includes("type_error");

  let status: ValidatedRow["status"] = "Ready";
  if (hasMissing) status = "Invalid Data";
  else if (hasTypeError) status = "Type Error";

  return { ...row, status, errors };
};

// --- CSV Parsing ---
const parseCSV = (csvText: string): RowData[] => {
  const lines = csvText.split('\n').filter(line => line.trim());
  const rows: RowData[] = [];
  for (let i = 1; i < lines.length; i++) { // skip header
    const line = lines[i];
    // Split on comma not inside quotes
    const fields = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(f => f.replace(/^"|"$/g, '').trim());
    if (fields.length >= 6) {
      rows.push({
        id: `row-${i}`,
        row: fields[0] || '',
        matId: fields[1] || '',
        polymer: fields[2] || '',
        grade: fields[3] || '',
        test: fields[4] || '',
        density: fields[5] || '',
      });
    }
  }
  return rows;
};

// --- Valid data types for help ---
const validDataTypes = [
  { code: "PP", name: "Polypropylene", density: "0.89–0.92 g/cm³" },
  { code: "PA66", name: "Polyamide 66 (Nylon)", density: "1.13–1.15 g/cm³" },
  { code: "ABS", name: "Acrylonitrile Butadiene Styrene", density: "1.03–1.07 g/cm³" },
  { code: "PC", name: "Polycarbonate", density: "1.20–1.22 g/cm³" },
  { code: "LDPE", name: "Low-Density Polyethylene", density: "0.91–0.94 g/cm³" },
  { code: "PET", name: "Polyethylene Terephthalate", density: "1.33–1.40 g/cm³" },
  { code: "PMMA", name: "Poly(methyl methacrylate)", density: "1.17–1.20 g/cm³" },
  { code: "HDPE", name: "High-Density Polyethylene", density: "0.94–0.97 g/cm³" },
];

// --- Editable Cell ---
const EditableCell = ({
  value,
  error,
  mono,
  onChange,
}: {
  value: string;
  error?: "missing" | "type_error";
  mono?: boolean;
  onChange: (val: string) => void;
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setDraft(value); }, [value]);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => { setEditing(false); onChange(draft); }}
        onKeyDown={(e) => { if (e.key === "Enter") { setEditing(false); onChange(draft); } }}
        className="h-7 w-full min-w-[80px] px-2 text-xs rounded border border-ring bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
      />
    );
  }

  const isMissing = error === "missing";
  const isTypeErr = error === "type_error";
  const displayVal = isMissing ? "Missing" : value;

  return (
    <span
      onClick={() => setEditing(true)}
      className={`cursor-pointer rounded px-1.5 py-0.5 transition-colors hover:bg-secondary/50 ${
        mono ? "font-mono" : ""
      } ${isMissing ? "text-destructive font-semibold" : ""} ${
        isTypeErr ? "text-[hsl(var(--warning))] font-semibold" : ""
      } ${!isMissing && !isTypeErr ? "text-foreground" : ""}`}
      title="Click to edit"
    >
      {displayVal}
    </span>
  );
};

// --- Main Component ---
export default function AdminImportPage() {
  const router = useRouter();
  const [hasFile, setHasFile] = useState(false);
  const [rows, setRows] = useState<ValidatedRow[]>([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [commitOpen, setCommitOpen] = useState(false);
  const [revalidating, setRevalidating] = useState(false);
  const [fileName, setFileName] = useState("import_file.csv");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const parsedRows = parseCSV(text);
        const validated = parsedRows.map(validateRow);
        setRows(validated);
        setHasFile(true);
        toast.success("File parsed successfully", { description: `${parsedRows.length} rows detected` });
      }
    };
    reader.readAsText(file);
  }, []);

  const handleClear = useCallback(() => {
    setHasFile(false);
    setRows([]);
    setFileName("import_file.csv");
    toast("Import cleared");
  }, []);

  const handleCellEdit = useCallback((rowId: string, field: CellField, value: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        const updated = { ...r, [field]: value };
        return validateRow(updated);
      })
    );
  }, []);

  const handleRevalidate = useCallback(() => {
    setRevalidating(true);
    setTimeout(() => {
      setRows((prev) => prev.map((r) => validateRow(r)));
      setRevalidating(false);
      toast.success("Validation complete");
    }, 1500);
  }, []);

  const handleCommit = useCallback(() => {
    setCommitOpen(false);
    toast.success(`${readyCount} records committed to database`);
    setTimeout(() => router.push("/admin/materials"), 600);
  }, [router]);

  const handleDownloadTemplate = useCallback(() => {
    const headers = "Row,Material ID,Polymer Type,Grade,Test Method,Density,Status";
    const blob = new Blob([headers + "\n"], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Dutabudi_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Template downloaded");
  }, []);

  const { readyCount, errorCount } = useMemo(() => {
    const ready = rows.filter((r) => r.status === "Ready").length;
    return { readyCount: ready, errorCount: rows.length - ready };
  }, [rows]);

  const hasErrors = errorCount > 0;
  const commitDisabled = hasErrors || rows.length === 0;

  const rowBg = (status: ValidatedRow["status"]) => {
    if (status === "Ready") return "bg-[hsl(142_76%_36%/0.06)]";
    if (status === "Invalid Data") return "bg-destructive/5";
    return "bg-[hsl(var(--warning)/0.06)]";
  };

  const statusBadge = (status: ValidatedRow["status"]) => {
    if (status === "Ready") return "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))]";
    if (status === "Invalid Data") return "bg-destructive/15 text-destructive";
    return "bg-[hsl(var(--warning)/0.15)] text-[hsl(var(--warning))]";
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:h-14 border-b border-border bg-card shrink-0 gap-2">
        <h1 className="text-lg font-semibold text-foreground">Batch Data Ingestion</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={handleDownloadTemplate}>
            <Download className="h-3.5 w-3.5" /> Download Template
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => setHelpOpen(true)}>
            <HelpCircle className="h-3.5 w-3.5" /> Help Guide
          </Button>
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Upload zone */}
        <div
          className="rounded-lg border border-dashed border-border bg-card p-6 sm:p-8 text-center hover:border-primary/50 transition-colors"
        >
          <Upload className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">Drag & drop your CSV or Excel file here</p>
          <p className="text-xs text-muted-foreground mt-1">Supports .csv, .xlsx (Max 50MB)</p>
          <Button variant="outline" size="sm" className="mt-4 h-8 text-xs" onClick={() => fileInputRef.current?.click()}>Browse Files</Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </div>

        {/* Validation Preview */}
        <AnimatePresence>
          {hasFile && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
              className="rounded-lg border border-border bg-card"
            >
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-5 py-4 border-b border-border gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-sm font-semibold text-foreground">Validation Preview</h2>
                  <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-secondary/50">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[hsl(var(--success))]" />
                    <span className="text-xs text-muted-foreground">{fileName}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs gap-1" onClick={handleClear}>
                    <X className="h-3 w-3" /> Clear
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs gap-1" onClick={handleRevalidate} disabled={revalidating}>
                    <RefreshCw className={`h-3 w-3 ${revalidating ? "animate-spin" : ""}`} /> Re-validate
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 px-3 text-xs gap-1"
                    disabled={commitDisabled}
                    onClick={() => setCommitOpen(true)}
                  >
                    <Database className="h-3 w-3" /> Commit
                  </Button>
                </div>
              </div>

              {/* Summary bar */}
              <div className="flex items-center gap-4 px-4 sm:px-5 py-2.5 border-b border-border bg-secondary/30 text-xs">
                <span className="text-muted-foreground">
                  Total: <span className="font-semibold text-foreground">{rows.length}</span>
                </span>
                <span className="text-muted-foreground flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-[hsl(var(--success))]" />
                  Ready: <span className="font-semibold text-[hsl(var(--success))]">{readyCount}</span>
                </span>
                <span className="text-muted-foreground flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3 text-destructive" />
                  Errors: <span className={`font-semibold ${hasErrors ? "text-destructive" : "text-[hsl(var(--success))]"}`}>{errorCount}</span>
                </span>
                {hasErrors && (
                  <span className="ml-auto text-[10px] text-muted-foreground/70 italic hidden sm:block">
                    Click any cell to edit inline — rows auto-revalidate on change
                  </span>
                )}
              </div>

              {/* Revalidation overlay */}
              {revalidating && (
                <div className="flex items-center justify-center py-12 gap-2 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-sm">Re-validating all rows…</span>
                </div>
              )}

              {/* Table */}
              {!revalidating && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        {["Row", "Material ID", "Polymer Type", "Grade", "Test Method", "Density", "Status"].map((h) => (
                          <th key={h} className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className={`border-b border-border/50 transition-colors ${rowBg(r.status)}`}>
                          <td className="px-4 sm:px-5 py-2.5 text-xs text-muted-foreground font-mono">{r.row}</td>
                          <td className="px-4 sm:px-5 py-2.5 text-xs">
                            <EditableCell value={r.matId} error={r.errors.matId} mono onChange={(v) => handleCellEdit(r.id, "matId", v)} />
                          </td>
                          <td className="px-4 sm:px-5 py-2.5 text-xs">
                            <EditableCell value={r.polymer} error={r.errors.polymer} onChange={(v) => handleCellEdit(r.id, "polymer", v)} />
                          </td>
                          <td className="px-4 sm:px-5 py-2.5 text-xs">
                            <EditableCell value={r.grade} error={r.errors.grade} onChange={(v) => handleCellEdit(r.id, "grade", v)} />
                          </td>
                          <td className="px-4 sm:px-5 py-2.5 text-xs">
                            <EditableCell value={r.test} error={r.errors.test} onChange={(v) => handleCellEdit(r.id, "test", v)} />
                          </td>
                          <td className="px-4 sm:px-5 py-2.5 text-xs">
                            <EditableCell value={r.density} error={r.errors.density} mono onChange={(v) => handleCellEdit(r.id, "density", v)} />
                          </td>
                          <td className="px-4 sm:px-5 py-2.5">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge(r.status)}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Help Guide Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Import Help Guide</DialogTitle>
            <DialogDescription>Valid polymer types and required density units for batch import.</DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground">Code</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground">Polymer Name</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground">Density Range</th>
                </tr>
              </thead>
              <tbody>
                {validDataTypes.map((t) => (
                  <tr key={t.code} className="border-b border-border/50">
                    <td className="py-2 px-3 font-mono text-xs text-primary font-medium">{t.code}</td>
                    <td className="py-2 px-3 text-xs text-foreground">{t.name}</td>
                    <td className="py-2 px-3 text-xs text-muted-foreground font-mono">{t.density}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setHelpOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Commit Confirmation */}
      <AlertDialog open={commitOpen} onOpenChange={setCommitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Commit Records</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to commit <span className="font-semibold text-foreground">{readyCount}</span> records to the database? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCommit}>
              <Database className="h-3.5 w-3.5 mr-1.5" /> Commit {readyCount} Records
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

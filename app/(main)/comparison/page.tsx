"use client";

import { useComparison } from "@/context/ComparisonContext";
import { useComparisonHistory } from "@/context/ComparisonHistoryContext";
import { useAuth } from "@/context/AuthContext";
import { Fragment, useState } from "react";
import Link from "next/link";
import { FileSpreadsheet, FileText, Eye, EyeOff, Plus, Lock, History, Trash2, RotateCcw, X, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import ComparisonMobileCards from "@/components/ComparisonMobileCards";

interface PropertyRow {
  section: string;
  property: string;
  unit: string;
  getValue: (m: typeof import("@/data/materials").materials[0]) => string | number;
}

const propertyRows: PropertyRow[] = [
  { section: "Mechanical Properties", property: "Tensile Modulus", unit: "MPa", getValue: (m) => m.tensileModulus.toLocaleString() },
  { section: "Mechanical Properties", property: "Stress at Break", unit: "MPa", getValue: (m) => m.tensileStrength },
  { section: "Mechanical Properties", property: "Strain at Break", unit: "%", getValue: (m) => m.elongation },
  { section: "Mechanical Properties", property: "Charpy Notched", unit: "kJ/m²", getValue: (m) => m.charpyImpact },
  { section: "Thermal Properties", property: "Melting Temp", unit: "°C", getValue: (m) => m.meltingTemp },
  { section: "Thermal Properties", property: "HDT @ 1.8 MPa", unit: "°C", getValue: (m) => m.hdt },
  { section: "Thermal Properties", property: "CTE Flow", unit: "E-6/K", getValue: (m) => m.cte },
  { section: "Electrical Properties", property: "Volume Resistivity", unit: "Ohm·cm", getValue: (m) => m.volumeResistivity },
  { section: "Electrical Properties", property: "Dielectric Strength", unit: "kV/mm", getValue: (m) => m.dielectricStrength },
  { section: "Cost", property: "Estimated Cost", unit: "USD/kg", getValue: (m) => m.costRange },
];

const Comparison = () => {
  const { selectedMaterials, removeMaterial, clearAll, addMaterial } = useComparison();
  const { isLoggedIn, userRole } = useAuth();
  const { history, saveSession, deleteSession } = useComparisonHistory();
  const [showDiffOnly, setShowDiffOnly] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const isMobile = useIsMobile();

  const maxMaterials = !isLoggedIn ? 2 : userRole === "member" ? 4 : 99;
  const limitReached = selectedMaterials.length >= maxMaterials;

  const hasDifference = (row: PropertyRow) => {
    if (selectedMaterials.length < 2) return true;
    const values = selectedMaterials.map((m) => String(row.getValue(m)));
    return new Set(values).size > 1;
  };

  const displayRows = showDiffOnly ? propertyRows.filter(hasDifference) : propertyRows;

  const groupedRows: Record<string, PropertyRow[]> = {};
  displayRows.forEach((row) => {
    if (!groupedRows[row.section]) groupedRows[row.section] = [];
    groupedRows[row.section].push(row);
  });

  const handleSaveSession = () => {
    if (selectedMaterials.length < 2) {
      toast({ title: "Need at least 2 materials", description: "Add more materials to save a comparison.", variant: "destructive" });
      return;
    }
    saveSession(selectedMaterials);
    toast({ title: "Session saved", description: "This comparison has been saved to your history." });
  };

  const handleRestoreSession = (session: typeof history[0]) => {
    clearAll();
    session.materials.forEach((m) => addMaterial(m));
    setShowHistory(false);
    toast({ title: "Restored", description: `Loaded comparison: ${session.label}` });
  };

  const formatTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen">
      <div className="section-container py-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Comparison Matrix</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-brand-navy">Advanced Comparison Matrix</h1>
            {selectedMaterials.length > 0 && (
              <p className="text-muted-foreground mt-1">
                Comparing {selectedMaterials.length} selected high-performance engineering plastics
                {!isLoggedIn && <span className="text-xs ml-2">(Guest limit: {maxMaterials} materials)</span>}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {isLoggedIn && (
              <>
                <button onClick={handleSaveSession} className="btn-outline text-sm">
                  <Save className="h-4 w-4" /> Save
                </button>
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`btn-outline text-sm ${showHistory ? "!bg-primary/10 !text-primary !border-primary/30" : ""}`}
                >
                  <History className="h-4 w-4" /> History
                </button>
              </>
            )}
            <button
              onClick={() => setShowDiffOnly(!showDiffOnly)}
              className={`btn-outline text-sm ${showDiffOnly ? "!bg-primary/10 !text-primary !border-primary/30" : ""}`}
            >
              {showDiffOnly ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showDiffOnly ? "Show All" : "Differences Only"}
            </button>
            <button className="btn-outline text-sm">
              <FileSpreadsheet className="h-4 w-4" /> Excel
            </button>
            <button className="btn-outline text-sm">
              <FileText className="h-4 w-4" /> PDF
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* History sidebar */}
          <AnimatePresence>
            {showHistory && (
              <motion.aside
                initial={{ opacity: 0, x: -20, width: 0 }}
                animate={{ opacity: 1, x: 0, width: 280 }}
                exit={{ opacity: 0, x: -20, width: 0 }}
                className="shrink-0 overflow-hidden"
              >
                <div className="card-surface p-4 sticky top-20 w-[280px]">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-sm text-brand-navy flex items-center gap-1.5">
                      <History className="h-4 w-4" /> Comparison History
                    </h3>
                    <button onClick={() => setShowHistory(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {!isLoggedIn ? (
                    <div className="text-center py-6">
                      <Lock className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-3">Log in to save your comparison history.</p>
                      <Link href="/login" className="btn-primary text-xs">Sign In</Link>
                    </div>
                  ) : history.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      No saved comparisons yet. Click &quot;Save&quot; to store the current comparison.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                      {history.map((session) => (
                        <div key={session.id} className="group rounded-lg border border-border p-3 hover:border-primary/30 transition-colors">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              onClick={() => handleRestoreSession(session)}
                              className="text-left flex-1"
                            >
                              <span className="text-sm font-medium text-brand-navy leading-tight block">
                                {session.label}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {session.materials.length} materials · {formatTimeAgo(session.createdAt)}
                              </span>
                            </button>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleRestoreSession(session)}
                                className="text-primary hover:text-primary/80 p-1"
                                title="Restore"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => deleteSession(session.id)}
                                className="text-destructive hover:text-destructive/80 p-1"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Guest history banner */}
            {!isLoggedIn && (
              <div className="card-surface p-3 mb-4 flex items-center gap-2 text-xs text-muted-foreground border-primary/20">
                <History className="h-4 w-4 text-primary shrink-0" />
                <span>Log in to save your comparison history and access it later.</span>
                <Link href="/login" className="text-primary font-medium hover:underline ml-auto shrink-0">Sign In</Link>
              </div>
            )}

            {selectedMaterials.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-surface p-16 text-center">
                <Plus className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-brand-navy mb-2">No materials selected</h3>
                <p className="text-muted-foreground mb-6">Add materials from the catalog to start comparing.</p>
                <Link href="/catalog" className="btn-primary">Browse Catalog</Link>
              </motion.div>
            ) : isMobile ? (
              <ComparisonMobileCards
                selectedMaterials={selectedMaterials}
                groupedRows={groupedRows}
                showDiffOnly={showDiffOnly}
                hasDifference={hasDifference}
                removeMaterial={removeMaterial}
              />
            ) : (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-surface overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="data-table w-full">
                    <thead className="sticky top-0 z-20">
                      <tr>
                        <th className="sticky left-0 z-30 bg-muted/95 backdrop-blur-sm min-w-[200px]">Properties</th>
                        {selectedMaterials.map((m) => (
                          <th key={m.id} className="min-w-[180px] text-center bg-muted/95 backdrop-blur-sm">
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-xs text-primary font-medium">{m.manufacturer}</span>
                              <span className="text-sm font-semibold text-brand-navy leading-tight">{m.designation}</span>
                              <span className="tag text-[10px]">{m.resinId}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(groupedRows).map(([section, rows]) => (
                        <Fragment key={section}>
                          <tr key={section}>
                            <td
                              colSpan={selectedMaterials.length + 1}
                              className="!bg-muted/40 !py-2 !px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground"
                            >
                              {section}
                            </td>
                          </tr>
                          {rows.map((row) => {
                            const diff = hasDifference(row);
                            return (
                              <tr key={row.property} className={showDiffOnly && diff ? "!bg-primary/5" : ""}>
                                <td className="sticky left-0 bg-card z-10 font-medium">
                                  {row.property} <span className="text-muted-foreground font-normal">({row.unit})</span>
                                </td>
                                {selectedMaterials.map((m) => {
                                  const val = row.getValue(m);
                                  const numericVals = selectedMaterials.map((mat) => {
                                    const v = row.getValue(mat);
                                    return typeof v === "number" ? v : parseFloat(String(v).replace(/,/g, ""));
                                  });
                                  const maxVal = Math.max(...numericVals.filter((n) => !isNaN(n)));
                                  const currentNumeric = typeof val === "number" ? val : parseFloat(String(val).replace(/,/g, ""));
                                  const isBest = !isNaN(currentNumeric) && currentNumeric === maxVal && selectedMaterials.length > 1;

                                  return (
                                    <td key={m.id} className="text-center font-mono text-sm">
                                      <span className={isBest ? "font-bold text-primary" : ""}>
                                        {val}
                                      </span>
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </Fragment>
                      ))}
                      <tr>
                        <td className="sticky left-0 bg-card z-10"></td>
                        {selectedMaterials.map((m) => (
                          <td key={m.id} className="text-center">
                            <Link href={`/material/${m.id}`} className="text-xs text-primary hover:underline">
                              View Datasheet
                            </Link>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {selectedMaterials.length > 0 && !limitReached && (
              <div className="mt-6 text-center">
                <Link href="/catalog" className="btn-outline text-sm">
                  <Plus className="h-4 w-4" /> Add Material to Comparison
                </Link>
              </div>
            )}

            {limitReached && !isLoggedIn && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 card-surface p-6 text-center border-primary/30"
              >
                <Lock className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-3">
                  Guest users can compare up to {maxMaterials} materials. <strong>Sign in</strong> to compare up to 4.
                </p>
                <Link href="/login" className="btn-primary text-sm">Sign In to Unlock</Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comparison;

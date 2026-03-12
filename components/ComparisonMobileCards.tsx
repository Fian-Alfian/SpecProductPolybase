import Link from "next/link";
import { X, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface PropertyRow {
  section: string;
  property: string;
  unit: string;
  getValue: (m: any) => string | number;
}

interface ComparisonMobileCardsProps {
  selectedMaterials: any[];
  groupedRows: Record<string, PropertyRow[]>;
  showDiffOnly: boolean;
  hasDifference: (row: PropertyRow) => boolean;
  removeMaterial: (id: string) => void;
}

const ComparisonMobileCards = ({
  selectedMaterials,
  groupedRows,
  showDiffOnly,
  hasDifference,
  removeMaterial,
}: ComparisonMobileCardsProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Material header pills - horizontally scrollable */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {selectedMaterials.map((m, i) => (
          <div
            key={m.id}
            className="shrink-0 card-surface px-3 py-2 flex items-center gap-2 min-w-0"
          >
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] text-primary font-medium">{m.manufacturer}</span>
              <span className="text-xs font-semibold text-foreground truncate">{m.designation}</span>
            </div>
            <button
              onClick={() => removeMaterial(m.id)}
              className="text-muted-foreground hover:text-destructive shrink-0 p-0.5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Property sections as cards */}
      {Object.entries(groupedRows).map(([section, rows]) => (
        <div key={section} className="card-surface overflow-hidden">
          <div className="bg-muted/50 px-4 py-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {section}
            </h3>
          </div>
          <div className="divide-y divide-border">
            {rows.map((row) => {
              const diff = hasDifference(row);
              return (
                <div
                  key={row.property}
                  className={`px-4 py-3 ${showDiffOnly && diff ? "bg-primary/5" : ""}`}
                >
                  <div className="text-xs font-medium text-foreground mb-2">
                    {row.property}{" "}
                    <span className="text-muted-foreground font-normal">({row.unit})</span>
                  </div>
                  <div className="grid gap-1.5">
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
                        <div
                          key={m.id}
                          className={`flex items-center justify-between rounded-md px-3 py-1.5 ${
                            isBest ? "bg-primary/10" : "bg-muted/30"
                          }`}
                        >
                          <span className="text-[11px] text-muted-foreground truncate mr-2">
                            {m.designation}
                          </span>
                          <span
                            className={`font-mono text-sm tabular-nums ${
                              isBest ? "font-bold text-primary" : "text-foreground"
                            }`}
                          >
                            {val}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Datasheet links */}
      <div className="card-surface divide-y divide-border">
        {selectedMaterials.map((m) => (
          <Link
            key={m.id}
            href={`/material/${m.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
          >
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">{m.manufacturer}</span>
              <span className="text-sm font-medium text-foreground">{m.designation}</span>
            </div>
            <div className="flex items-center gap-1 text-primary text-xs font-medium">
              View Datasheet
              <ChevronRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
};

export default ComparisonMobileCards;

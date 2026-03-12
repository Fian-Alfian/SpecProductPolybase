import { useComparison } from "@/context/ComparisonContext";
import { X, GitCompareArrows } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const ComparisonTray = () => {
  const { selectedMaterials, removeMaterial, clearAll } = useComparison();
  const router = useRouter();

  return (
    <AnimatePresence>
      {selectedMaterials.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-2xl"
        >
          <div className="section-container py-3 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
            <div className="flex items-center justify-between md:contents">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                Selected ({selectedMaterials.length})
              </span>
              <div className="flex items-center gap-2 md:order-last shrink-0">
                <button onClick={clearAll} className="text-xs text-muted-foreground hover:text-foreground">
                  Clear All
                </button>
                <button
                  onClick={() => router.push("/comparison")}
                  className="btn-primary text-sm py-2"
                >
                  <GitCompareArrows className="h-4 w-4" />
                  Compare
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto pb-1 md:pb-0">
              {selectedMaterials.map((m) => (
                <span
                  key={m.id}
                  className="tag-primary flex items-center gap-1.5 whitespace-nowrap"
                >
                  {m.designation}
                  <button onClick={() => removeMaterial(m.id)} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ComparisonTray;

import React, { createContext, useContext, useState, useCallback } from "react";
import { Material } from "@/data/materials";

export interface ComparisonSession {
  id: string;
  materials: Material[];
  createdAt: Date;
  label: string;
}

interface ComparisonHistoryContextType {
  history: ComparisonSession[];
  saveSession: (materials: Material[]) => void;
  deleteSession: (id: string) => void;
}

const ComparisonHistoryContext = createContext<ComparisonHistoryContextType | undefined>(undefined);

export const ComparisonHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<ComparisonSession[]>([]);

  const saveSession = useCallback((materials: Material[]) => {
    if (materials.length < 2) return;
    const label = materials.map((m) => m.designation.split(" ")[0]).join(" vs ");
    const session: ComparisonSession = {
      id: crypto.randomUUID(),
      materials: [...materials],
      createdAt: new Date(),
      label,
    };
    setHistory((prev) => [session, ...prev].slice(0, 20));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setHistory((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return (
    <ComparisonHistoryContext.Provider value={{ history, saveSession, deleteSession }}>
      {children}
    </ComparisonHistoryContext.Provider>
  );
};

export const useComparisonHistory = () => {
  const ctx = useContext(ComparisonHistoryContext);
  if (!ctx) throw new Error("useComparisonHistory must be used within ComparisonHistoryProvider");
  return ctx;
};
